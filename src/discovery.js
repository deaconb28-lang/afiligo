function maker(p) {
    let cfg = s.config,
        v = rating(app),
        me = apps[app],
        revenue = earning(),
        jobs = queue(),
        sld = s.studio
    switch (p) {
        case 32:
            return ttl('How will you earn?') + sub('Choose a starting point. You can switch anytime.') + roles.map((t, i) => B('<span class=ico>' + ic(['link', 'video', 'share-2'][i], 35) + '</span>' + line(t, roleText[i]) + ic(s.role === i ? 'circle-check' : 'chevron-right'), () => {
                s.role = i;
                render()
            }, 'row role ' + (s.role === i ? 'soft' : 'light'))).join('') + flex + action('Continue as ' + roles[s.role], () => selectRole(s.role))
        case 6: {
            let ids = [0, 1, 2, 3].filter(i => !filterPlus || filterPlus == 1 && i == 0 || filterPlus == 2 && i == 1 || filterPlus == 3 && i == 0 && available(1))
            let sort = i => rank == 0 ? (i == 0 ? 10 : (s.interests.includes([0, 1, 4, 3][i]) ? 2 : 1) + rating(i).epc) : !i && s.launched ? -1e5 : rank == 1 ? rating(i).win : rank == 2 ? rating(i).epc : rank == 3 ? -rating(i).speed : rates[i]
            ids.sort((a, b) => sort(b) - sort(a));
            let lead = ids.shift(),
                t = rating(lead || 0)
            return sp(ttl('Discover') + ib('filter', () => choose('Category', ['All', 'Education', 'Fitness', 'Paid content'], (_, i) => filterPlus = i), 'Category')) + strip(['For you', 'Beginners', 'Top EPC', 'Fast pay', 'Top pay'].map((z, i) => mini(z, () => {
                    rank = i;
                    render()
                }, rank === i)).join('')) +
                (lead == null ? sub('No matching campaigns. Try All.') : B((lead ? pic(apps[lead], 140, 'floatApp') : pic('bull', 0, 'mascot')) + r(pic(apps[lead], 53) + '<h3>' + apps[lead] + '</h3>') + '<div class=offer>' + (!lead && !s.live ? 'Paused' : offer(lead)) + '</div><b class=sm>' + (t.fresh ? 'New campaign' : cash(t.epc) + ' per click') + '</b>', () => openApp(lead), 'greenbox lead wide', apps[lead])) +
                sp(h(rank == 1 ? 'Beginner picks' : 'More campaigns') + ib('circle-help', () => info('Ranking guide', 'EPC is historical subscriber commission per click. Beginner picks rank by the share of new creators who earned. New campaigns have no historical rank. All numbers are simulated.'), 'About rankings')) +
                '<div>' + ids.map(i => menu(pic(apps[i], 62), apps[i], () => openApp(i), rating(i).fresh ? 'New' : (rank == 3 ? rating(i).speed + ' days to pay' : rating(i).win + '% earned · ' + cash(rating(i).epc) + ' EPC'), '<b>' + (!i && !s.live ? 'Paused' : i ? money(rates[i]) : money(s.config.mode[0] ? s.fee : amount(s.config.mode.findIndex(Boolean)))) + '</b>', 'sep')).join('') + '</div>' + B(ic('sparkles') + roleText[s.role] + arrow, () => go([35, 34, 34][s.role]), 'row soft shortcut')
        }
        case 7:
            return (app ? mid(pic(me, 120)) : pic('banner', 0, 'cover')) + sp(ttl(me) + mini('App trust ↗', 39)) + sub(app ? desc[app] : esc(audience())) + boxy((app ? '<h3>' + offer(app) + '</h3>' : cfg.mode.map((yes, i) => yes ? sp('<span>' + types[i] + '</span><b>' + reward(i) + '</b>') : '').join(''))) + sp(stat(v.fresh ? 'New' : cash(v.epc), 'Per click') + stat(v.fresh ? '—' : v.win + '%', 'Earned') + stat(app ? 'Open' : money(free()), 'Available')) + r(mini('Brand assets', 10) + mini('Make content', 34, true)) + action('Get my link', enroll) + sub((app ? 30 : s.window) + ' day attribution · ' + (app ? 30 : s.days) + ' day hold') + (!app ? soft(esc(cfg.brief)) : '')
        case 33:
            return sp(ttl('Campaigns') + ib('plus', 6, 'Find campaign')) + sp(mini('My links', 13, true) + mini('My work', 38) + mini('Challenges', 40)) + (s.invites.some(x => x.id === 0 && !x.accepted) ? soft(line('Rocco invitation', 'Join the developer’s program') + mini('Accept', acceptInvite, true)) : '') + eyebrow('Active partnerships') + s.joined.map(i => menu(pic(apps[i], 64), apps[i], () => openApp(i), offer(i), arrow, 'sep')).join('') + boxy(sp(h('Your path') + mini('Change', 32)) + sub(roles[s.role] + ' · ' + roleText[s.role])) + menu('globe', 'Your storefront', 35) + menu('badge-check', 'Performance profile', 37)
        case 34:
            return studio()
        case 35:
        case 48: {
            let pub = p === 48
            return (pub ? '' : sp(h('My storefront') + mini('Public view', 48))) + mid(pic('face', 91, 'circle')) + mid(h('@' + esc(s.handle))) + mid(sub(esc(s.bio))) + (!pub ? sp(mini('Edit profile', storeEdit) + mini('Copy link', () => copy('https://afiligo.to/' + s.handle)) + mini('Add app', addStore, true)) : '') + sub('Ad · I earn a commission if you subscribe through my links.') + '<div>' + s.store.map((i, j) => menu(pic(apps[i], 56), apps[i], () => pub ? visit(i) : storeItem(i, j), desc[i], pub ? arrow : ic('ellipsis'), 'sep')).join('') + '</div>' + flex + (pub ? action('Become a creator', 1) : note(line('afiligo.to/' + esc(s.handle), s.storeHits + ' referred clicks') + ib('share-2', () => share('afiligo.to/' + s.handle, 4), 'Share storefront')))
        }
        case 36:
            return ttl('Recurring income') + '<div class=greenbox>' + wave + 'Monthly commission' + big(cash(revenue)) + '<small>Assumes all active plans renew</small></div>' + sp(stat(s.subscriptions.filter(x => x.active).length, 'Active') + stat(s.subscriptions.filter(x => !x.active).length, 'Ended') + stat(cash(revenue * 12), 'Annualized')) + h('Upcoming renewals') + s.subscriptions.map((x, i) => menu(pic(x.name, 56), x.name, () => subMenu(i), x.active ? x.left + ' payments remaining' : 'Ended', cash(x.amount), 'sep')).join('') + flex + action('Simulate renewal', () => {
                let i = s.subscriptions.findIndex(x => x.active);
                if (i >= 0) renew(i);
                else notify('No active subscriptions')
            }) + sub('Demo forecast excludes cancellations and refunds.')
        case 37:
            return ttl('Creator profile') + r(pic('face', 96, 'circle') + line('Maya Chen', s.connected ? '✓ ' + s.social + ' connected' : 'Profile not connected')) + sp(stat(s.links.reduce((a, l) => a + l.sales, 0), 'Sales') + stat(s.joined.length, 'Apps') + stat(s.works.filter(x => x.status === 'Approved').length, 'Approved')) + h('Portfolio') + portfolio() + menu('badge-check', 'Verification', 3, s.connected ? 'Account access confirmed' : 'Connect a channel') + menu('link', 'Channel performance', 14) + menu('globe', 'Public storefront', 48) + sub('Education · Parenting · Wellness')
        case 38:
            return sp(ttl('My work') + ib('plus', 34, 'Create')) + soft(line('Reserved rewards', cash(reserveCreator()) + ' in review. A request for changes keeps your spot.')) + (s.works.length ? s.works.map((w, i) => menu('video', esc(w.title), () => workDetail(i), w.status + ' · ' + w.type, cash(w.pay), 'sep')).join('') : boxy(h('Your first brief') + sub(esc(cfg.brief)) + action('Create a submission', 34))) + menu('file-text', 'Disputes & funding', () => info('Review protection', 'We reserve the reward on submission. You can revise your work or ask for an independent review.')) + menu('layers', 'Available briefs', 6)
        case 39:
            return ttl('App reputation') + r(pic(me, 84) + line(me, 'Verified app owner')) + soft(ic('shield-check', 39) + line('Tracking checked', app ? 'Demo purchase matched' : money(free()) + ' available · ' + cash(reserve()) + ' reserved')) + [
                ['Tracked clicks', v.click],
                ['Buyers', v.sold],
                ['Median creator earnings', cash(v.med)],
                ['New creators earning', v.win + '%'],
                ['Refunds', v.refund + '%'],
                ['Typical payout', v.speed + ' days'],
                ['On-time payouts', '99%'],
                ['Disputes', '0.8%']
            ].map(([t, n]) => sp(t + '<b>' + (v.fresh ? '—' : n) + '</b>')).join('') + sub(v.fresh ? 'New campaign · insufficient data' : v.sample + ' creators · illustrative 30-day history') + flex + action('Review campaign', 7)
        case 40:
            return ttl('Challenges') + (available(7) ? '<div class=greenbox>' + wave + 'Rocco bonus' + big(money(amount(7))) + '<b>' + cfg.threshold + ' new sales</b></div>' + progress(100 * s.first / cfg.threshold) + sub(s.awarded ? 'Bonus earned' : s.first + ' of ' + cfg.threshold + ' qualifying sales') + h('Top creators') + stats().map((n, i) => sp(avatar(i) + '<b>' + n + ' sales</b>')).join('') + action('Create for Rocco', () => {
                app = 0;
                go(34)
            }) : sub('No active challenges. Enable one in the campaign builder.'))
        case 17:
            return ttl('Earnings') + '<div class=greenbox>' + wave + 'Available balance<div id=balance class=big>' + cash(s.bal) + '</div><br>' + B('Cash out', () => s.bal ? go(19) : notify('No cleared funds'), 'chip black') + '</div>' + B('Pending' + flex + cash(s.pending), eventsDemo, 'row note light') + menu('refresh-cw', 'Recurring income', 36, cash(revenue) + ' per month', arrow, 'sep') + sp(h('Activity') + mini('History', historyList)) + '<div>' + s.events.slice(0, 3).map(e => menu('coins', e.type, () => receipt(e), e.status, cash(e.pay), 'sep')).join('') + apps.slice(0, Math.max(1, 3 - s.events.length)).map((n, i) => menu(pic(n, 50), n, i ? 13 : 16, 'Annual subscription', '+' + cash(rates[i]), 'sep')).join('') + '</div>'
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
    choose('Add a recommendation', apps, (n, i) => {
        if (!s.store.includes(i)) s.store.push(i)
    })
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
