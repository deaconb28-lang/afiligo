// Local browser fixture only. No network calls to providers or stored balances.
import {ledger} from './ledger.js';
import {server} from './server.js';
const env={ORIGIN:'http://127.0.0.1:8791',SUPABASE_URL:'https://fixture.example',SUPABASE_KEY:'sb_publishable_local'};
const book=ledger(':memory:','owner');
const auth=async(_,options)=>{
  const id=options.headers.Authorization.slice(7);
  return Response.json({id,email:id+'@example.com',email_confirmed_at:'fixture'});
};
const checkout=async post=>{
  const session=book.click(post);
  book.bind(session,session);
  book.credit({session,charge:session,sub:session,email:'buyer@example.com',paidAt:Date.now()});
  return env.ORIGIN+'/thanks';
};
server(env,book,{checkout},auth).listen(8791,'127.0.0.1');
