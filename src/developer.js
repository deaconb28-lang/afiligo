function desktop(p) {
    return sidebar(p) + '<section class=desk>' + workspace(p) + '</section>'
}

function workspace(p) {
    if ([23, 27, 28].includes(p) || p >= 41) return brandPage(p);
    let newBtn = C(ic('plus') + 'New campaign', () => {
            segment = 0;
            go(23)
        }, 'black'),
        a = s.draft,
        range = chip(ic('calendar') + ['Last 30 days', 'Last 7 days', 'Today'][period] + ic('chevron-down'), () => choose('Reporting period', ['Last 30 days', 'Last 7 days', 'Today'], (_, i) => period = i)),
        count = period ? Math.min(s.sales, period == 1 ? 12 : 2) : s.sales
    switch (p) {
        case 21:
            return sub('Settings') + ttl('Connect your app') + 'Developer onboarding · Step 2 of 3' + sp(badge('✓   App details') + chip('2   Purchase tracking', () => notify('Choose a purchase provider'), true) + badge('3   Verify', 'light')) + twocol(edge(h('Purchase tracking') + sub('Connect your in-app purchase provider to track subscriber revenue.') + chips(['RevenueCat', 'Apphud'], s.provider == 'RevenueCat' ? 0 : 1, i => {
                s.provider = i ? 'Apphud' : 'RevenueCat';
                s.test = s.verified = false
            }) + select('App Store app', ['Rocco · iOS'], 'Rocco · iOS', '') + inp('Bundle ID', s.bundle, 's.bundle=this.value') + '<b>Secure webhook URL</b>' + B('https://api.afiligo.example/webhooks/' + s.provider.toLowerCase() + '/demo' + flex + ic('copy'), () => copy('https://api.afiligo.example/webhooks/' + s.provider.toLowerCase() + '/demo'), 'row note light') + '<b>Authorization</b>' + note(ic('lock-keyhole') + '••••••••••••••••••••••••')), edge(h('Integration check') + sub('We’ll verify your ' + s.provider + ' connection so tracking is set up correctly.') + ['App connected', 'Product matched', s.test ? 'Test received' : 'Waiting for test event'].map((v, i) => '<div class="row rowp">' + ic(i < 2 || s.test ? 'circle-check' : 'clock-3', 40) + line(v, ['Rocco (App Store)', 'Annual subscription', 'Send a simulated purchase to verify tracking.'][i]) + '</div>').join('') + C('Send test event', () => {
                s.test = true;
                render();
                notify('Test received')
            }, 'black')), '1.68fr 1fr') + C('✓ Verify connection', () => {
                if (!s.test) return notify('Send a test event first');
                s.verified = true;
                go(22)
            })
        case 22:
            return ttl('Settings') + sp(['App profile', 'Team', 'Billing', 'Integrations', 'Notifications'].map((v, i) => chip(ic(['user-round', 'users', 'credit-card', 'grid-2x2', 'bell'][i]) + v, [() => info('App profile', 'Rocco · iOS · ' + s.bundle), () => info('Team', 'Deacon · Owner'), () => notify('Billing'), () => choose('Integrations', ['Purchase tracking', 'AI assistants'], (_, i) => go(i ? 29 : 21)), () => info('Budget alerts', 'Alert at ' + s.alert + '%')][i], i === 2)).join('')) + twocol(edge(h('Payment method') + r(badge('VISA') + 'Visa ending in ' + s.card + flex + chip('Update', () => choose('Select demo card', ['4821', '1356'], v => s.card = v))) + '<hr style="width:100%;border:1px solid #eee">' + h('Spending controls') + sp('Monthly cap<div><input id=cap aria-label="Monthly cap" value="' + s.cap + '"></div>') + sp('Alert at' + chip(s.alert + '% ' + ic('chevron-down'), () => choose('Alert at', [50, 75, 80, 90], v => s.alert = v))) + sp(line('Auto-pause at limit', 'Automatically pause new spend at the monthly cap.') + chip(s.auto ? '✓ On' : 'Off', () => {
                s.auto = !s.auto;
                render()
            }, s.auto)) + sp(flex + C('Save changes', () => setCap($('cap').value)))), '<div class="greenbox grow col" style="background:linear-gradient(150deg,#f1ffda,#e3ffa1)!important;padding:40px!important">' + h('Current spend') + big(money(s.spent)) + h(money(free()) + ' available') + flex + wave + '</div>', '1.53fr 1fr') + h('Invoice history') + table(['Invoice #', 'Date', 'Amount', 'Status', 'Invoice'], ['Dec 31', 'Nov 30', 'Oct 31'].map((t, i) => ['INV-' + [10483, 10376, 10261][i], t + ', 2024', '$4,500.00', badge('✓ Paid'), ic('file-down')]), i => download('invoice.txt', 'Demo invoice ' + [10483, 10376, 10261][i] + ' · $4500'))
        case 24:
            return assetPage()
        case 25:
            return head('Overview', r(range + chip('Insights', 47) + newBtn)) + r('Rocco · Annual subscriptions' + badge(s.live ? '● Live' : 'Paused')) + kpis(['Paid subscribers', 'Gross sales', 'Acquisition spend'], [count, money(count * (s.config.price || 59.99)), money(period && s.sales ? count * s.spent / s.sales : s.spent)]) + twocol(edge(h('New subscribers') + chart(count)), '<div class="greenbox grow col">' + h('Cost per subscriber') + big(s.sales ? cash(s.spent / s.sales) : '—') + flex + sp('Creator rewards<b>' + cash(s.comm) + '</b>') + sp('AfiliGo fees<b>' + cash(s.spent - s.comm) + '</b>') + flex + '</div>', '2.2fr 1fr') + sp(h('Top creators') + B('View all creators →', 27)) + table(['Creator', 'Channel', 'Clicks', 'Sales', 'Commission'], summary().map((r, i) => {
                if (period) {
                    let n = stats().slice(0, i + 1).reduce((a, v) => a + v, 0);
                    let k = Math.max(1, s.sales);
                    r[3] = Math.round(count * n / k) - Math.round(count * (n - stats()[i]) / k);
                    r[2] = Math.round(clicks()[i] * count / k);
                    r[4] = money(r[3] * s.fee)
                }
                return r
            }), i => {
                person = i;
                go(27)
            })
        case 26:
            return head('Campaigns', newBtn) + chips([s.live ? 'Live (1)' : 'Paused (1)', 'Drafts (' + (s.draft ? 1 : 0) + ')', 'Ended'], segment, i => segment = i) + (segment ? edge(h(segment == 1 && s.draft ? 'Rocco Annual · ' + money(s.draft.fee) : 'Nothing here yet') + (segment == 1 && s.draft ? C('Continue editing', 23) : '') + C('Back to campaigns', () => {
                segment = 0;
                render()
            }, 'outline')) : sp(r(h('Rocco Annual') + badge(s.live ? '● Live' : 'Paused')) + r(C(ic('pencil') + 'Edit', 23, 'outline') + C(ic(s.live ? 'pause' : 'play') + (s.live ? 'Pause' : 'Resume'), toggle, 'outline', 'Pause or resume'))) + edge(sp('<h3>' + money(s.spent) + ' of ' + money(s.cap) + ' spent</h3>' + sub(money(free()) + ' available')) + progress(100 * s.spent / s.cap)) + edge(kpis(['Clicks', 'Sales', 'Conversion'], [clicks().reduce((a, c) => a + c, 0), s.sales, (100 * s.sales / Math.max(1, clicks().reduce((a, c) => a + c, 0))).toFixed(2) + '%'])) + sp(h('Recent conversions') + r(chip((txn ? ['All', 'Pending', 'Cleared', 'Reversed', 'Disputed'][txn] : 'Filter') + ' ' + ic('filter'), filterTxn) + chip(ic('download') + 'Export', report))) + transactions(false))
        case 29:
            return sp(chip('Agent setup', 45, true) + chip('API sandbox', 45)) + sub('Settings   ›   Integrations') + ttl('Connect your AI assistant') + '<div class=grid>' + ['Claude', 'ChatGPT'].map((v, i) => B('<img style="height:104px;width:110px;object-fit:contain" src="' + art[i ? 'gpt' : 'claude'] + '">' + v, () => {
                s.ai = v;
                render()
            }, 'mid outline', v).replace('type=button', 'style="height:180px;font-size:65px;' + (s.ai == v ? 'border:4px solid var(--green)' : '') + '" type=button')).join('') + '</div>' + edge(h('Connect ' + s.ai) + '<b>Server URL</b>' + B(docURL + flex + ic('copy'), () => copy(docURL), 'note row light') + sub('Sample connector URL · Offline demo') + sp('Workspace' + chip('Rocco', 21)) + ['read', 'write'].map((k, i) => B('<input type=checkbox tabindex=-1 ' + (s[k] ? 'checked' : '') + '>' + (i ? 'Create drafts' : 'Read campaign data'), () => {
                s[k] = !s[k];
                render()
            }, 'row')).join('') + r(ic('lock-keyhole') + 'Launch or change spend' + flex + badge('Requires approval')) + C('Continue to ' + s.ai, () => {
                s.assistant = true;
                go(s.ai == 'Claude' ? 30 : 31)
            }, 'lime', 'Connect'))
    }
}

function chart(n) {
    let pts = [1, 2, 1, 3, 2, 1, 2, 3, 4, 2, 3, 2, 4, 3, 5, 4, 6, 5, 4, 6, 5, 7, 6, 8, 7, 9].map((y, i) => [i * 28, 172 - (n ? y * 17 : 0)]).join(' ');
    let grid = '';
    for (let i = 0; i < 6; i++) grid += '<path d="M0 ' + (172 - i * 32) + 'H700" stroke="#e3e4e8"/><text x="-21" y="' + (177 - i * 32) + '" text-anchor="middle" font-size="16" fill="#676b77">' + i * 2 + '</text>';
    return '<svg viewBox="-36 0 746 185" height="188">' + grid + '<defs><linearGradient id="lg" x2="0" y2="1"><stop stop-color="#bcf841"/><stop offset="1" stop-color="#f6fee9"/></linearGradient></defs><polygon fill="url(#lg)" points="0,174 ' + pts + ' 700,174"/><polyline stroke="black" stroke-width="3" fill="none" pathLength="100" stroke-dasharray="100" points="' + pts + '"/></svg>' + sp((period === 0 ? ['Dec 1', 'Dec 7', 'Dec 13', 'Dec 19', 'Dec 25', 'Dec 31'] : ['Start', 'Today']).map(v => '<small>' + v + '</small>').join(''))
}

function filterTxn() {
    choose('Filter transactions', ['All', 'Pending', 'Cleared', 'Reversed'], (_, i) => txn = i)
}

function assetPage() {
    let ls = ['First money lesson', 'Parent demo', 'Rocco mascot', 'Save or spend', 'Product tour', 'Family money habits']
    return head('Creative library', C(ic('upload') + 'Upload assets', () => $('upload').click(), 'black')) + r('<div style="width:345px">' + search('Search assets') + '</div>' + chips(['All assets', 'Videos', 'Images', 'Scripts'], kindDev, i => kindDev = i)) +
        twocol('<div class=grid style="grid-template-columns:repeat(3,1fr);overflow:auto;max-height:742px;grid-auto-rows:320px">' + media.map((m, i) => !kindDev || kindDev == (m.type.startsWith('video') ? 1 : 2) ? B((m.type.startsWith('image') ? '<img src="' + m.src + '">' : ic('video', 44)) + '<h3>' + esc(m.name) + '</h3>', () => preview(m), 'tile searchable') : '').join('') + ls.map((v, i) => kindDev && kindDev != [1, 1, 2, 2, 1, 3][i] ? '' : B(pic(i == 5 ? 'script' : 'photo' + i, 0, '') + '<h3>' + v + '</h3>', () => {
            active = i;
            if (i == 5) go(12);
            else if ([2, 3].includes(i)) download(v + '.webp', dataBlob(art['photo' + i]));
            else playDemo(false)
        }, 'tile searchable')).join('') + '</div>', edge(h('Add asset') + '<input type=file id=upload hidden accept="image/*,video/*"><button id=drop type=button class="center stack mid" style="border:2px dashed #aeb1bd;height:222px">' + ic('upload', 40) + esc(draftFile?.name || 'Drop files here or click to upload') + '</button>' + inp('Title', assetTitle, 'assetTitle=this.value') + select('Campaign', ['Annual subscriptions'], '', '') + r('<input type=checkbox ' + (rights ? 'checked' : '') + ' onchange="rights=this.checked"> I own the rights to this asset') + C('Publish to creators', () => {
            let f = draftFile;
            if (!f || !rights || !assetTitle || !(/^(image|video)\//.test(f.type))) return notify('Add a file, title and rights confirmation');
            media.unshift({
                name: assetTitle,
                type: f.type,
                src: URL.createObjectURL(f)
            });
            assetTitle = '';
            draftFile = null;
            kindDev = 0;
            render();
            notify('Published in this session')
        })), '2.6fr 1fr')
}
let kindDev = 0

function drop() {
    let zone = $('drop'),
        file = $('upload');

    function pick(f) {
        if (!f) return;
        draftFile = f;
        assetTitle = f.name;
        render()
    }
    zone.onclick = () => file.click();
    file.onchange = () => pick(file.files[0]);
    zone.ondragover = e => e.preventDefault();
    zone.ondrop = e => {
        e.preventDefault();
        pick(e.dataTransfer.files[0])
    }
}
