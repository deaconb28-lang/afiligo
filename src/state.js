const $ = x => document.getElementById(x),
    b = $('board'),
    d = $('pop'),
    titles = 'Welcome|Interests|Connect a profile|Permissions|Profile connected|Discover|Campaign details|Create link|Share link|Creative library|Asset preview|Caption studio|My links|Link insights|Notifications|Sale details|Earnings|Profile|Cash out|Transfer receipt|Connect app|Billing|New campaign|Upload assets|Overview|Campaigns|Creators|Payouts|Connect assistant|Claude|ChatGPT'.split('|')
const names = ['Maya Chen', 'Jordan Lee', 'Sam Rivera', 'Ava Parker'],
    channels = ['Instagram', 'TikTok', 'YouTube', 'Newsletter'],
    apps = ['Rocco', 'Form', 'Rescued', 'Recall'],
    rates = [15, 20, 12, 18],
    desc = ['Try a money lesson', 'Try a workout plan', 'Try a focus session', 'Try a study session'],
    interests = ['Education', 'Fitness', 'Finance', 'Productivity', 'Wellness', 'Travel']
let page = 32,
    stack = [],
    zoom = false,
    W, app = 0,
    index = 0,
    person = 0,
    timer, docURL = 'https://mcp.afiligo.example/mcp',
    flag = false,
    media = [],
    hold, active = 0
const init = () => ({
    interests: [0, 4],
    social: 'Instagram',
    connected: false,
    method: 'Checking •• 4821',
    bal: 525,
    pending: 315,
    paid: 0,
    fee: 15,
    cap: 4500,
    spent: 1008,
    sales: 56,
    comm: 840,
    bonus: 0,
    live: true,
    launched: false,
    links: apps.map((a, i) => ({
        name: a,
        path: 'afiligo.to/maya/' + a.toLowerCase(),
        label: ['Money lesson reel', 'Workout', 'Sleep', 'Study'][i],
        channel: channels[0],
        clicks: [800, 420, 310, 275][i],
        sales: [20, 10, 8, 6][i],
        earned: [300, 200, 96, 108][i]
    })),
    saved: [],
    channel: 'Instagram',
    label: 'Money lesson reel',
    dest: 'App Store',
    caption: 'What would your kid do with $5? Try this money lesson together in Rocco.',
    format: 'Instagram Reel',
    angle: 'Family money habits',
    provider: 'RevenueCat',
    bundle: 'com.rocco.app',
    test: false,
    verified: false,
    alert: 80,
    auto: true,
    access: 'Open to all',
    window: 30,
    days: 30,
    ai: 'Claude',
    read: true,
    write: true,
    crm: [],
    updates: [],
    muted: [],
    card: '4821',
    draft: null,
    assistant: false
})
let s = init();
try {
    Object.assign(s, JSON.parse(localStorage.getItem('afiligoAffiliate1') || '{}'))
} catch {}

function save() {
    try {
        localStorage.setItem('afiligoAffiliate1', JSON.stringify(s))
    } catch {}
}
const money = n => '$' + Number(n).toLocaleString('en-US', {
        maximumFractionDigits: 2
    }),
    cash = n => '$' + Number(n).toFixed(2),
    esc = x => String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

function notify(t) {
    clearTimeout(timer);
    $('toast').textContent = t;
    timer = setTimeout(() => $('toast').textContent = '', 2900)
}

function el(tag, host, text, cls) {
    let a = document.createElement(tag);
    if (text != null) a.textContent = text;
    a.className = cls || '';
    host.append(a);
    return a
}

function openP(t, sub = '') {
    d.replaceChildren();
    let a = el('button', d, '×', 'close');
    a.onclick = () => d.close();
    el('div', d, '// AfiliGo   ·   DEMO', 'pill');
    el('h2', d, t);
    if (sub) el('p', d, sub);
    if (!d.open) d.showModal();
    d.scrollTop = 0;
    spring(d, [{
        transform: 'translateY(18px) scale(.96)',
        opacity: 0
    }, {
        transform: 'translateY(-2px) scale(1.005)',
        opacity: 1
    }, {
        transform: 'none'
    }], 360)
}

function btn(t, fn, cls = '') {
    let a = el('button', d, t, cls);
    a.onclick = () => {
        d.close();
        fn();
        save()
    };
    return a
}

function row(t, v) {
    let r = el('div', d, null, 'item');
    el('span', r, t);
    el('strong', r, v)
}

function input(t, val = '', type = 'text') {
    let a = el(type == 'area' ? 'textarea' : 'input', el('label', d, t));
    if (type != 'area') a.type = type;
    a.value = val;
    return a
}

function choose(t, list, fn) {
    openP(t);
    list.forEach((v, i) => btn(v, () => {
        fn(v, i);
        if (!d.open) render()
    }))
}

function edit(t, v, fn) {
    openP(t);
    let a = input('Edit', v, 'area');
    btn('Save', () => {
        fn(a.value.trim() || v);
        render()
    }, 'lime')
}

function confirmP(t, sub, cta, fn) {
    openP(t, sub);
    btn(cta, fn, 'lime');
    btn('Cancel', () => {})
}

function copy(t) {
    navigator.clipboard?.writeText(t).then(() => notify('Copied')).catch(() => manual(t)) || manual(t)
}

function manual(t) {
    openP('Copy manually');
    input('Select and copy', t, 'area').select()
}

function download(name, text, type = 'text/plain') {
    let a = document.createElement('a');
    a.href = URL.createObjectURL(text instanceof Blob ? text : new Blob([text], {
        type
    }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}

function go(n) {
    if(!screens.includes(n)) n=32;
    if (page != n) stack.push(page);
    if ((isMob(page)) != (isMob(n))) zoom = false;
    page = n;
    render()
}

function back() {
    if (d.open) return d.close();
    page = stack.pop() || 32;
    render()
}

function resetDemo() {
    confirmP('Reset demo?', 'Clear local changes, including test sales and links.', 'Start again', () => {
        s = init();
        period = txn = segment = filter = arch = kind = 0;
        rank = 0;
        filterPlus = 0;
        clip = 0;
        view = review = 0;
        customMedia = null;
        app = index = person = active = filter = kind = arch = segment = period = txn = kindDev = 0;
        active = 1;
        draftFile = null;
        rights = true;
        last = 0;
        media = [];
        stack = [];
        page = 32;
        zoom = false;
        render()
    })
}
onresize = resize;
document.onkeydown = e => {
    if ($('prototype').hidden || d.open || e.target.matches('input,select,textarea')) return;
    if (e.key == 'ArrowRight') go(nextScreen());
    if (e.key == 'ArrowLeft') back()
}
titles.forEach((t, i) => $('jump').add(new Option(String(i + 1).padStart(2, '0') + '  ' + t, i + 1)))

function rate() {
    return app ? rates[app] : s.fee
}

function profileCheck() {
    if (s.connected) return true;
    confirmP('Connect a profile', 'Verify a social channel before creating your first link.', 'Connect profile', () => go(3));
    return false
}

function info(t, v) {
    openP(t, v);
    btn('Done', () => {}, 'lime')
}

function path() {
    let a = 'afiligo.to/' + s.handle + '/' + apps[app].toLowerCase();
    return a + '-' + (1 + s.links.filter(l => l.name == apps[app]).length)
}

function bank() {
    choose('Demo payout method', ['Checking •• 4821', 'Savings •• 3145'], v => s.method = v)
}

function catalog(i) {
    openP(i == -1 ? 'Saved campaigns' : 'Discover');
    apps.forEach((a, j) => {
        if (i === undefined || i === j || i == -1 && s.saved.includes(j)) btn(a + ' · ' + (!j && !s.live ? 'Paused' : money(j ? rates[j] : s.fee) + ' per sale'), () => openApp(j))
    });
    if (i == -1 && !s.saved.length) el('p', d, 'Bookmark any campaign to find it here.')
}

function openApp(i) {
    app = i;
    go(7)
}

function links(arch) {
    openP(arch ? 'Archived links' : 'Active links');
    let q = input('Search');
    let div = el('div', d);
    q.oninput = () => {
        div.replaceChildren();
        s.links.forEach((l, i) => {
            if (!!l.archived != arch || !(l.name + l.label + l.path).toLowerCase().includes(q.value.toLowerCase())) return;
            let a = el('button', div, l.name + ' · ' + l.label + ' ↗');
            a.onclick = () => {
                index = i;
                linkMenu(l)
            }
        });
        if (!div.childElementCount) el('p', div, 'No matching links')
    };
    q.oninput();
    q.focus()
}

function linkMenu(l) {
    openP(l.label, l.path);
    row('Channel', l.channel);
    row('Earnings', cash(l.earned));
    btn('Copy link', () => copy(l.path));
    btn('View insights', () => go(14));
    btn(l.archived ? 'Restore' : 'Archive', () => {
        l.archived = !l.archived;
        go(13)
    })
}

function dataBlob(u) {
    return new Blob([Uint8Array.from(atob(u.split(',')[1]), c => c.charCodeAt(0))], {
        type: 'image/webp'
    })
}

function preview(m) {
    openP(m.name);
    let a = el(m.type.startsWith('video') ? 'video' : 'img', d);
    a.src = m.src;
    a.controls = true;
    btn('Download', () => {
        let a = document.createElement('a');
        a.href = m.src;
        a.download = m.name;
        a.click()
    })
}




function oldChat(q) {
    if (!q) {
        openP('Ask AfiliGo', 'Local demo · Try sales, creators, budget or launch.');
        let a = input('Prompt');
        btn('Ask', () => chat(a.value), 'lime');
        return
    }
    if (!s.read) return info('Access disabled', 'Enable campaign data in integrations.')
    openP('AfiliGo · Demo', q);
    if (/launch|draft|create/i.test(q)) {
        if (!s.write) return info('Draft access disabled', 'Enable drafts in integrations');
        btn('Review campaign', () => go(23), 'lime')
    } else if (/creator/i.test(q)) {
        row('Top creator', 'Maya Chen');
        btn('View creators', () => go(27), 'lime')
    } else {
        row('Sales', s.sales);
        row('Spent', cash(s.spent));
        row('Available', cash(s.cap - s.spent));
        btn('Review budget', () => go(22), 'lime');
        btn(s.live ? 'Pause campaign' : 'Resume campaign', toggle)
    }
}
