const queue = () => s.works.filter(x => ['Submitted', 'Disputed', 'Revision requested'].includes(x.status)),
    reserveCreator = () => round(queue().reduce((sum, x) => sum + x.pay, 0))

function eligible() {
    if (!s.live || s.muted[0] === 'Restricted' || s.access === 'Invite only' && !s.direct) {
        notify('This campaign is unavailable');
        return false
    }
    return true
}

function submitWork() {
    if (!profileCheck()) return;
    if (app !== 0) return info('Affiliate campaign', 'This app pays for sales only. Use My links to share your creative.');
    if (!eligible()) return
    let options = [1, 6].filter(i => available(i));
    if (!options.length) return info('No content brief', 'Enable video rewards or licensing in the developer campaign.');
    openP('Submit to Rocco', s.config.brief + ' Submission reserves the full reward.');
    let ok = el('label', d);
    ok.innerHTML = '<input style="width:auto" type=checkbox> I own the rights and included the disclosure.'
    options.forEach(i => btn(reward(i), () => {
        if (!ok.querySelector('input').checked) return notify('Confirm rights and disclosure before submitting.');
        let pay = amount(i),
            cost = unit(pay),
            m = structuredClone(s.studio);
        if (cost > free()) return notify('Insufficient available budget');
        if (s.works.filter(w => w.cycle === s.cycle).length >= s.config.spots) return notify('No spots left');
        if (s.works.some(w => w.cycle === s.cycle && w.content.slides.join() == m.slides.join())) return notify('This creative has already been submitted');
        review = 0;
        m.photo = customMedia;
        s.works.unshift({
            type: types[i],
            title: m.slides[0],
            content: m,
            pay,
            cost,
            status: 'Submitted',
            cycle: s.cycle,
            source: s.direct ? 'Direct' : 'Marketplace'
        });
        go(38);
        burst(b, 17);
        notify('Submitted · developer review ready')
    }, 'lime'))
}

function workDetail(i) {
    let w = s.works[i];
    openP(w.title, w.status + ' · ' + cash(w.pay) + '\n' + (w.reason || 'Awaiting review'));
    btn('View creative', () => movie(w.content));
    if (w.status === 'Revision requested') {
        let a = input('Revised opening', w.title);
        btn('Resubmit', () => {
            w.content.slides[0] = w.title = a.value;
            w.status = 'Submitted';
            render()
        });
        btn('Dispute decision', () => {
            w.status = 'Disputed';
            render()
        })
    }
    btn('Switch to developer review', () => {
        review = i;
        go(42)
    }, 'lime')
}

function acceptInvite() {
    s.direct = true;
    s.invites.filter(x => !x.id).forEach(x => x.accepted = true);
    if (!s.joined.includes(0)) s.joined.push(0);
    render();
    notify('Joined as a direct affiliate')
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
    s.alerts.unshift(type + ' · +' + cash(pay) + ' pending');
    s.updates.unshift(type + ' · +' + cash(pay));
    if (s.spent >= s.cap && s.auto) s.live = false;
    return e
}

function approve(i) {
    let w = s.works[i];
    if (!queue().includes(w)) return;
    w.status = 'Approved';
    w.reason = 'Creator credited';
    credit(w.type, w.pay, w.cost, w.source, {
        protected: true
    });
    render();
    burst(b);
    notify('Approved · ' + cash(w.pay) + ' pending')
}

function sale() {
    eventForm(0)
}

function eventForm(i) {
    if (!eligible()) return;
    if (!available(i)) return eventsDemo();
    let l = s.links.find(x => x.name == 'Rocco' && !x.archived);
    if (!l) return info('Create a link', 'An active Rocco link is required.')
    let pay = i == 5 ? round(s.config.monthly * amount(5) / 100) : amount(i),
        cost = unit(pay),
        bonus = available(7) && i == 0 && !s.awarded && s.first + 1 >= s.config.threshold ? amount(7) : 0
    if (round(cost + unit(bonus)) > free()) return info('Funding required', 'Top up the campaign before accepting this event. Reserved rewards are protected.')
    openP('Simulate ' + types[i].toLowerCase(), l.path + ' · ' + (s.direct ? 'Direct' : 'Marketplace') + ' · Demo only');
    row('Creator earns', cash(pay));
    row('AfiliGo fee', cash(cost - pay));
    if (bonus) row('Milestone bonus', cash(bonus));
    row('Developer spends', cash(cost + unit(bonus)))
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
            s.first++
        }
        if (i == 5) s.subscriptions.unshift({
            name: 'Rocco',
            left: s.config.months - 1,
            amount: pay,
            cost,
            active: s.config.months > 1,
            cycle: s.cycle,
            event: e.id
        })
        if (bonus) {
            s.awarded = true;
            credit('Challenge', bonus, unit(bonus), src)
        }
        render();
        openP('Event recorded', s.updates[0]);
        burst(d, 33);
        btn('Creator earnings', () => go(17), 'lime');
        btn('Developer ledger', () => go(28));
        btn('Link insights', () => {
            index = s.links.indexOf(l);
            go(14)
        })
    }, 'lime')
}

function subMenu(i) {
    let x = s.subscriptions[i];
    openP(x.name, cash(x.amount) + ' per eligible payment');
    if (x.active) {
        btn('Simulate renewal', () => renew(i), 'lime');
        btn('Simulate churn', () => {
            x.active = false;
            render()
        })
    }
}

function renew(i) {
    let x = s.subscriptions[i];
    if (!x.active || !x.left) return notify('No remaining payments');
    if (x.name === 'Rocco' && (x.cycle !== s.cycle || x.cost > free())) return info('Renewal on hold', 'Campaign funding or original terms need review.');
    credit(x.name + ' renewal', x.amount, x.cost || 0, 'Renewal', {
        external: x.name !== 'Rocco'
    });
    if (!--x.left) x.active = false;
    render();
    burst(b)
}

function receipt(e) {
    openP(e.type, e.source + ' · ' + e.status);
    row('Reward', cash(e.pay));
    row('Platform fee', cash(Math.max(0, e.cost - e.pay)));
    if (e.status === 'Pending') {
        row('Days until release', Math.max(0, e.due - s.day));
        if (!e.protected && e.type !== 'Challenge') btn('Simulate verified refund', () => refund(e));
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
            s.first = Math.max(0, s.first - 1);
            if (s.awarded && s.first < s.config.threshold) {
                let bonus = s.events.find(v => v.cycle === s.cycle && v.type === 'Challenge' && v.status === 'Pending');
                if (bonus) {
                    s.awarded = false;
                    refund(bonus)
                }
            }
        }
    }
    let l = s.links.find(x => x.path === e.path);
    if (l) {
        l.earned = round(l.earned - e.pay);
        if (e.conversion) l.sales--
    }
    s.subscriptions.filter(x => x.event === e.id).forEach(x => x.active = false);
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
    [0, 2, 3, 4, 5].filter(available).forEach(i => btn((i == 2 ? '1,000 qualified views' : types[i]) + ' · ' + reward(i), () => eventForm(i)));
    btn('Check suspicious referral', fraudTest);
    btn('Review creative queue', () => go(42));
    btn('Advance 30 days & clear eligible rewards', settle, 'lime');
    btn('Recurring subscriptions', () => go(36));
    btn('View history', historyList)
}
