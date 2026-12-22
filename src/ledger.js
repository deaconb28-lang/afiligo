function eligible() {
    if (!s.live || s.muted[0] === 'Restricted' || s.access === 'Invite only' && !s.direct) {
        notify('This campaign is unavailable');
        return false
    }
    return true
}

function acceptInvite() {
    s.direct = true;
    s.invites.filter(x => !x.id).forEach(x => x.accepted = true);
    
    render();
    notify('Invitation accepted · Apply for approval')
}

function credit(type, pay, cost, source, meta = {}) {
    let e = {
        id: s.events.length + 1,
        type,
        pay,
        cost,
        source,
        cycle: s.cycle,
        status: 'Pending',
        due: s.day + s.days,
        ...meta
    }
    s.events.unshift(e);
    s.pending = round(s.pending + pay);
    s.bonus = round(s.bonus + pay);
    if (!e.external) {
        s.spent = round(s.spent + cost);
        s.comm = round(s.comm + pay)
    }
    s.updates.unshift(type + ' · +' + cash(pay));
    if (s.spent >= s.cap && s.auto) s.live = false;
    return e
}

function sale() {
    eventForm(0)
}

function eventForm(i, path) {
    if (!approved(0)||!activeLink(0)||!s.connected) {
        openP('Rocco link required','Apply to Rocco, get approved and create your affiliate link to simulate a sale.')
        btn('View Rocco',()=>openApp(0),'lime');return
    }
    if (!eligible()) return;
    if (!available(i)) return eventsDemo();
    const links=s.links.filter(x=>x.name==='Rocco' && !x.archived)
    if (!path && links.length>1) return choose('Which post converted?',links.map(l=>l.label+' · '+l.path),(_,n)=>eventForm(i,links[n].path))
    const l=path?links.find(x=>x.path===path):links[0]
    if (!l) return info('Create a link', 'An active Rocco link is required.')
    let pay=amount(0),cost=unit(pay)
    if (round(cost) > free()) return info('Funding required', 'Top up the campaign before accepting this event.')
    openP('Simulate ' + types[i].toLowerCase(), l.path + ' · ' + (s.direct ? 'Direct' : 'Marketplace') + ' · Demo only');
    row('Creator earns', cash(pay));
    row('AfiliGo fee', cash(cost - pay));
    row('Developer spends', cash(cost))
    btn(i ? 'Confirm event' : 'Confirm test sale', () => {
        let src = s.direct ? 'Direct' : 'Marketplace';
        let e = credit(i ? types[i] : 'Annual subscriber', pay, cost, src, {
            path: l.path,
            conversion: i == 0 || i == 5
        });
        l.clicks++;
        l.earned = round(l.earned + pay);
        if (e.conversion) {
            l.sales++;
            s.sales++;
        }
        recordNotice('Ch-ching! +'+cash(pay),'Rocco · Commission pending',0,e.id)
        render();
        openP('Ch-ching! +'+cash(pay),'Rocco · Pending commission');if(s.sound) chime();
        burst(d, 33);
        btn('Creator earnings', () => go(17), 'lime');
        btn('Developer ledger', () => go(28));
        btn('Link insights', () => {
            index = s.links.indexOf(l);
            go(14)
        })
    }, 'lime')
}

function receipt(e) {
    openP(e.type, e.source + ' · ' + e.status);
    row('Reward', cash(e.pay));
    row('Platform fee', cash(Math.max(0, e.cost - e.pay)));
    if (e.status === 'Pending') {
        row('Days until release', Math.max(0, e.due - s.day));
        if (!e.protected) btn('Simulate verified refund', () => refund(e));
        btn('Report attribution issue', () => {
            e.status = 'Disputed';
            render();
            notify('Sent to Funding for review')
        })
    }
    btn('Download receipt', () => download('AfiliGo-event.txt', JSON.stringify(e, null, 2)))
}

function refund(e) {
    if (!['Pending', 'Disputed'].includes(e.status) || e.protected) return;
    e.status = 'Reversed';
    s.pending = round(s.pending - e.pay);
    s.bonus = round(s.bonus - e.pay);
    if (!e.external && e.cycle === s.cycle) {
        s.spent = round(s.spent - e.cost);
        s.comm = round(s.comm - e.pay);
        if (e.conversion) {
            s.sales--;
        }
    }
    let l = s.links.find(x => x.path === e.path);
    if (l) {
        l.earned = round(l.earned - e.pay);
        if (e.conversion) l.sales--
    }
    render();
    notify('Reward reversed')
}

function settle() {
    s.day += 30;
    let paid = 0;
    for (let e of s.events)
        if (e.status === 'Pending' && e.due <= s.day) {
            paid += e.pay;
            e.status = 'Cleared'
        } if (!s.basePaid) {
        paid += 315;
        s.basePaid = true
    }
    s.pending = round(s.pending - paid);
    s.bal = round(s.bal + paid);
    render();
    notify(cash(paid) + ' cleared');
    if (paid) burst(b)
}

function eventsDemo() {
    openP('Simulate activity', 'Local demo · Day ' + s.day + ' · ' + cash(free()) + ' available in Rocco');
    btn('Show notifications · Ch-ching!',showCha);
    btn('Simulate Rocco sale',sale);
    btn('Check suspicious referral', fraudTest);
    btn('Review applications', () => go(42));
    btn('Advance 30 days & clear eligible rewards', settle, 'lime');

    btn('View history', historyList)
}
