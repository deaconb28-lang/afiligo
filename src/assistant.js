function assistant(p) {
    let claude = p === 30,
        sample = !s.launched && s.sales === 56 && s.cap === 4500,
        cap = sample ? 500 : s.cap,
        spent = sample ? 432 : s.spent,
        n = sample ? 24 : s.sales,
        fee = sample ? 15 : s.fee,
        lo = Math.floor((cap - spent) / (fee * 1.2)),
        ai = claude ? 'Claude' : 'ChatGPT'
    return '<aside class=rail style="background:#faf9f6">' + B(pic(claude ? 'claude' : 'gpt', 53, '') + h(ai), 29, 'row') + B(ic('square-pen') + 'New chat', () => chat(), 'row') + B(ic('search') + 'Search', () => choose('Conversations', ['Claude', 'ChatGPT'], (_, i) => go(i + 30)), 'row') + B(ic('folder') + 'Projects', 25, 'row') + '<br>Recents' + B('Rocco ' + (claude ? 'launch' : 'campaign'), 26, 'row light') + '</aside><section class="chat ' + (claude ? 'serif' : '') + '" style="background:' + (claude ? '#fcf9f5' : 'white') + '">' + sp('<b>Rocco ' + (claude ? 'launch' : 'campaign') + '</b>' + ib('settings', 29, 'Connection')) + '<div class=prompt>' + (claude ? 'Launch Rocco with a $500 cap. Pay $15 per annual subscriber.' : 'How is Rocco doing? Should I raise the cap?') + '</div>' + (claude ? 'I drafted the campaign. Your budget covers 27 subscriptions.' : s.read ? 'You have room for ' + lo + ' more subscribers. I’d check refunds before raising the cap.' : 'Campaign access is disabled.') + edge(sp(brand.replace('brand', 'brand mini') + badge(claude ? 'Draft' : s.live ? '● Live' : 'Paused')) + r(pic('Rocco', 79) + h('Rocco Annual')) + (claude ? ['Creator commission', 'AfiliGo fee', 'Cost per subscriber', 'Spend cap'].map((v, i) => sp(v + '<b>' + ['$15', '$3', '$18', '$500'][i] + '</b>')).join('') + soft('27 × $18 = $486 · $14 unspent') + r(C('Edit draft', () => {
        s.draft = {
            fee: 15,
            cap: 500,
            window: 30,
            days: 30,
            access: 'Open to all'
        };
        go(23)
    }, 'black grow') + C('Approve & launch', () => s.write ? launch({
        fee: 15,
        cap: 500
    }) : notify('Enable draft access'), 'lime grow')) : s.read ? sp([n, money(spent), money(fee * 1.2)].map((v, i) => '<div>' + h(v) + sub(['sales', 'spent', 'per sale'][i]) + '</div>').join('')) + progress(100 * spent / cap) + sub(money(cap - spent) + ' left of ' + money(cap)) + table(['Creator', 'Sales', 'Commission'], sample ? [
        [names[0], 12, '$180'],
        [names[1], 8, '$120'],
        [names[3], 4, '$60']
    ] : summary().map((v, i) => [names[i], v[3], v[4]])) + r(C(s.live ? 'Pause campaign' : 'Resume campaign', toggle, 'outline grow') + C('Review budget', 22, 'lime grow')) : C('Settings', 29))) + flex + '<form class="edge row" onsubmit="event.preventDefault();chat(this.elements.q.value)"><input name=q aria-label="Ask AfiliGo" placeholder="Ask about sales, creators or budget…"><button aria-label=Send class="ico black">' + ic('arrow-up') + '</button></form></section>'
}
