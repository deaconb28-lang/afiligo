function maker(p) {
    let cfg = s.config,
        v = rating(app),
        me = apps[app]
    switch (p) {
        case 32:return rolePicker()
        case 35:return settingsPage()
        case 48:return storefront(true)
        case 33:return partnerships()
        case 6: {
            let ids = [0, 1, 2, 3].filter(i => !filterPlus || filterPlus == 1 && i == 0 || filterPlus == 2 && i == 1 || filterPlus == 3 && approved(i))
            let sort = i => rank == 0 ? (i == 0 ? 10 : (s.interests.includes([0, 1, 4, 3][i]) ? 2 : 1) + rating(i).epc) : !i && s.launched ? -1e5 : rank == 1 ? rating(i).win : rank == 2 ? rating(i).epc : rank == 3 ? -rating(i).speed : rates[i]
            ids.sort((a, b) => sort(b) - sort(a));
            let lead = ids.shift(),
                t = rating(lead || 0)
            return sp(ttl('Discover') + ib('filter', () => choose('Category', ['All', 'Education', 'Fitness', 'Approved'], (_, i) => filterPlus = i), 'Category')) + strip(['For you', 'Beginners', 'Top EPC', 'Fast pay', 'Top pay'].map((z, i) => mini(z, () => {
                    rank = i;
                    render()
                }, rank === i)).join('')) +
                (lead == null ? sub('No matching campaigns. Try All.') : B((lead ? pic(apps[lead], 140, 'floatApp') : pic('bull', 0, 'mascot')) + r(pic(apps[lead], 53) + '<h3>' + apps[lead] + '</h3>') + '<div class=offer>' + (!lead && !s.live ? 'Paused' : offer(lead)) + '</div><b class=sm>' + (t.fresh ? 'New campaign' : cash(t.epc) + ' per click') + '</b>', () => openApp(lead), 'greenbox lead wide', apps[lead])) +
                sp(h(rank == 1 ? 'Beginner picks' : 'More campaigns') + ib('circle-help', () => info('Ranking guide', 'EPC is historical subscriber commission per click. Beginner picks rank by the share of new creators who earned. New campaigns have no historical rank. All numbers are simulated.'), 'About rankings')) +
                '<div>' + ids.map(i => menu(pic(apps[i], 62), apps[i], () => openApp(i), rating(i).fresh ? 'New' : (rank == 3 ? rating(i).speed + ' days to pay' : rating(i).win + '% earned · ' + cash(rating(i).epc) + ' EPC'), '<b>' + (!i && !s.live ? 'Paused' : i ? money(rates[i]) : money(s.config.mode[0] ? s.fee : amount(s.config.mode.findIndex(Boolean)))) + '</b>', 'sep')).join('') + '</div>' + B(ic('megaphone')+'Track your applications'+flex+arrow,33,'row soft shortcut')
        }
        case 7:return details(app)
        case 39:
            return ttl('App reputation') + r(pic(me, 84) + line(me, 'Verified app owner')) + soft(ic('shield-check', 39) + line('Tracking checked', app ? 'Demo purchase matched' : money(free()) + ' available')) + [
                ['Tracked clicks', v.click],
                ['Buyers', v.sold],
                ['Median creator earnings', cash(v.med)],
                ['New creators earning', v.win + '%'],
                ['Refunds', v.refund + '%'],
                ['Typical payout', v.speed + ' days'],
                ['On-time payouts', '99%'],
                ['Disputes', '0.8%']
            ].map(([t, n]) => sp(t + '<b>' + (v.fresh ? '—' : n) + '</b>')).join('') + sub(v.fresh ? 'New campaign · insufficient data' : v.sample + ' creators · illustrative 30-day history') + flex + action('Review campaign', 7)
        case 17:
            return ttl('Earnings') + '<div class=greenbox>' + wave + 'Available balance<div id=balance class=big>' + cash(s.bal) + '</div><br>' + B('Cash out', () => s.bal ? go(19) : notify('No cleared funds'), 'chip black') + '</div>' + B('Pending' + flex + cash(s.pending), eventsDemo, 'row note light') + sp(h('Activity') + mini('History', historyList)) + '<div>' + s.events.slice(0, 3).map(e => menu('coins', e.type, () => receipt(e), e.status, cash(e.pay), 'sep')).join('') + apps.slice(1,Math.max(1,3-s.events.length)).map(n=>menu(pic(n,50),n,13,'Annual subscription','+'+cash(rates[apps.indexOf(n)]),'sep')).join('') + '</div>'
    }
}

function storeEdit() {
    openP('Edit storefront');
    let a = input('Handle', s.handle),
        bio = input('Bio', s.bio);
    btn('Save', () => {
        if (!/^[a-z0-9_-]{2,22}$/i.test(a.value)) return notify('Use 2–22 letters, digits, underscores or dashes');
        s.handle = a.value;
        s.bio = bio.value.slice(0, 120);
        render()
    }, 'lime')
}

function addStore() {
    let ids=apps.map((_,i)=>i).filter(i=>activeLink(i)&&!s.store.includes(i))
    if(!ids.length) return info('No new links','Create a link for an approved campaign to add it here.')
    choose('Add a recommendation',ids.map(i=>apps[i]),(_,j)=>s.store.push(ids[j]))
}
function storeItem(i, j) {
    openP(apps[i]);
    btn('Move to top', () => {
        s.store.splice(j, 1);
        s.store.unshift(i);
        render()
    });
    btn('View campaign', () => openApp(i));
    btn('Remove', () => {
        s.store.splice(j, 1);
        render()
    })
}

function visit(i) {
    let l = s.links.find(x => x.name == apps[i] && !x.archived);
    if (!l || i === 0 && !s.live) return notify('Link unavailable');
    l.clicks++;
    s.storeHits++;
    if (!i) s.newClicks++;
    info('Referral recorded', l.path + ' · Demo destination. This click is credited to Maya.')
}

function portfolio() {
    return '<div class=grid>' + [0, 1].map(i => video(i)).join('') + '</div>'
}

function historyList() {
    openP('Earnings history');
    s.events.forEach(e => btn(e.type + ' · ' + cash(e.pay) + ' · ' + e.status, () => receipt(e)));
    s.transfers.forEach(v => row('Transfer', cash(v)));
    row('Previous cleared earnings', '$525.00');
    row(s.basePaid ? 'Previous released earnings' : 'Previous pending earnings', '$315.00')
}
