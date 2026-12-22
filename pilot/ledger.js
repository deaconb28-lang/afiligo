import { membership } from './pro.js';
import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';

export function check(ok, message='Unavailable', status=400) {
  if (!ok) throw Object.assign(new Error(message), {status});
}
export function ledger(file, owner, now=Date.now) {
  const db=new DatabaseSync(file);
  db.exec(`
    PRAGMA foreign_keys=ON;
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS creators(id TEXT PRIMARY KEY, email TEXT UNIQUE, handle TEXT UNIQUE COLLATE NOCASE,
      status TEXT DEFAULT 'pending', account TEXT UNIQUE);
    CREATE TABLE IF NOT EXISTS posts(id TEXT PRIMARY KEY, creator TEXT REFERENCES creators, label TEXT, active INTEGER DEFAULT 1);
    CREATE TABLE IF NOT EXISTS clicks(id TEXT PRIMARY KEY, post TEXT REFERENCES posts, time INTEGER, session TEXT UNIQUE);
    CREATE TABLE IF NOT EXISTS sales(charge TEXT PRIMARY KEY, click TEXT UNIQUE REFERENCES clicks, sub TEXT UNIQUE,
      amount INTEGER, due INTEGER, state TEXT, transfer TEXT UNIQUE, started INTEGER);
    CREATE TABLE IF NOT EXISTS reviews(charge TEXT PRIMARY KEY, reason TEXT, paid INTEGER);
    CREATE TABLE IF NOT EXISTS blocked(charge TEXT PRIMARY KEY);
  `);
  const get=(sql,...args)=>db.prepare(sql).get(...args);
  const run=(sql,...args)=>db.prepare(sql).run(...args);
  const all=(sql,...args)=>db.prepare(sql).all(...args);
  const creator=id=>get('SELECT * FROM creators WHERE id=?',id);
  function approved(id) {
    const row=creator(id);
    check(row?.status==='approved','Developer approval required',403);
    return row;
  }
  const post=id=>get("SELECT posts.* FROM posts JOIN creators c ON c.id=creator WHERE posts.id=? AND active=1 AND c.status='approved'",id);
  function snapshot(id) {
    const dev=id===owner;
    const profile=creator(id);
    const posts=all(`SELECT p.id,label,active,handle,(SELECT COUNT(*) FROM clicks WHERE post=p.id) clicks
      FROM posts p JOIN creators c ON c.id=p.creator WHERE ? OR creator=? ORDER BY p.rowid DESC`,+dev,id);
    const sales=all(`SELECT s.charge,post,s.amount,s.due,s.state,s.transfer FROM sales s JOIN clicks k ON k.id=s.click
      JOIN posts p ON p.id=k.post WHERE ? OR p.creator=? ORDER BY s.rowid DESC`,+dev,id);
    return {developer:dev,status:profile?.status,handle:profile?.handle,connected:!!profile?.account,
      reviews:dev?all('SELECT * FROM reviews ORDER BY paid DESC'):[],
      applicants:dev?all('SELECT id,handle,status FROM creators'):[],posts,sales,now:now()};
  }
  return {
    pro:membership(db,owner,check),isOwner:id=>id===owner,close:()=>db.close(),snapshot,approved,post,
    apply({id,email},handle) {
      check(id!==owner && !creator(id),'Already registered',403);
      check(typeof handle==='string' && /^@[a-zA-Z0-9_.]{2,30}$/.test(handle),'Enter your @handle');
      check(run('INSERT OR IGNORE INTO creators(id,email,handle) VALUES(?,?,?)',id,email.toLowerCase(),handle).changes,'Handle or email already registered');
    },
    decide(id,target,status) {
      check(id===owner,'Developer only',403);
      check(['approved','declined'].includes(status) && creator(target),'Choose an applicant');
      run('UPDATE creators SET status=? WHERE id=?',status,target);
      if(status==='declined') run('UPDATE posts SET active=0 WHERE creator=?',target);
    },
    create(id,label) {
      approved(id);
      check(typeof label==='string' && label.trim() && label.length<=80,'Name the post');
      const key=randomUUID();
      run('INSERT INTO posts(id,creator,label) VALUES(?,?,?)',key,id,label.trim());
      return key;
    },
    disable(id,key) {
      check(post(key)?.creator===id || id===owner,'Access denied',403);
      run('UPDATE posts SET active=0 WHERE id=?',key);
    },
    click(id) {
      check(post(id),'Inactive link',404);
      const key=randomUUID();
      run('INSERT INTO clicks(id,post,time) VALUES(?,?,?)',key,id,now());
      return key;
    },
    bind(key,session) {
      check(run('UPDATE clicks SET session=? WHERE id=? AND session IS NULL',session,key).changes,'Invalid click');
    },
    credit({session,charge,sub,email,paidAt}) {
      const k=get('SELECT * FROM clicks WHERE session=?',session);
      if(get('SELECT 1 FROM sales WHERE charge=? OR sub=?',charge,sub) || get('SELECT 1 FROM reviews WHERE charge=?',charge)) return false;
      function review(reason) {
        run('INSERT OR IGNORE INTO reviews VALUES(?,?,?)',charge,reason,paidAt);
        return false;
      }
      if(!k) return review('Missing checkout reference');
      if(!post(k.post)) return review('Inactive post or revoked approval');
      if(!email) return review('Missing buyer email');
      if(paidAt<k.time-1000 || paidAt>k.time+86400000) return review('Outside checkout window');
      if(creator(post(k.post).creator).email===email.toLowerCase()) return review('Matching creator email');
      if(get('SELECT 1 FROM blocked WHERE charge=?',charge)) return review('Refund or dispute');
      return !!run("INSERT OR IGNORE INTO sales VALUES(?,?,?,?,?,'pending',NULL,NULL)",charge,k.id,sub,1500,paidAt+30*86400000).changes;
    },
    block(charge) {
      run('INSERT OR IGNORE INTO blocked VALUES(?)',charge);
      run("UPDATE sales SET state=CASE WHEN transfer IS NULL THEN 'reversed' ELSE 'reversal_due' END WHERE charge=? AND state!='reversed'",charge);
      return get("SELECT transfer FROM sales WHERE charge=? AND state='reversal_due'",charge)?.transfer;
    },
    reversed(charge) { run("UPDATE sales SET state='reversed' WHERE charge=? AND state='reversal_due'",charge); },
    connect(id,account) { approved(id);run('UPDATE creators SET account=? WHERE id=? AND account IS NULL',account,id); },
    reserve(id,charge) {
      const {account}=approved(id);
      const s=snapshot(id).sales.find(x=>x.charge===charge);
      check(account && s && s.due<=now() && ['pending','sending'].includes(s.state),'Commission unavailable');
      check(!get('SELECT 1 FROM blocked WHERE charge=?',charge),'Under review');
      run("UPDATE sales SET state='sending',started=COALESCE(started,?) WHERE charge=?",now(),charge);
      check(now()-get('SELECT started FROM sales WHERE charge=?',charge).started<23*3600000,'Verify the original transfer before retrying',409);
      return {account,amount:s.amount};
    },
    sent(charge,transfer) {
      run("UPDATE sales SET transfer=?,state=CASE WHEN EXISTS(SELECT 1 FROM blocked WHERE charge=?) THEN 'reversal_due' ELSE 'transferred' END WHERE charge=? AND transfer IS NULL",transfer,charge,charge);
      return get('SELECT state FROM sales WHERE charge=?',charge).state;
    }
  };
}
