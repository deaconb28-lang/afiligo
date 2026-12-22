const extraTitles = ['Choose your path', 'Campaign hub', 'Create studio', 'Storefront', 'Recurring income', 'Creator reputation', 'My work', 'App reputation', 'Challenges', 'Smart setup', 'Review submissions', 'Recruit creators', 'Plans & fees', 'Agent & API', 'Funding & disputes', 'Performance', 'Public storefront']
extraTitles.forEach(t => {
    titles.push(t);
    $('jump').add(new Option(titles.length + '  ' + t, titles.length))
})

function isMob(n) {
    return n <= 20 || n >= 32 && n <= 40 || n == 48
}
let rank = 0,
    filterPlus = 0,
    clip = 0,
    view = 0,
    review = 0,
    customMedia = null
const types = ['Subscriber', 'Original video', 'Qualified views', 'Activation', 'Free trial', 'Recurring', 'Creative license', 'Challenge']
const defaults = () => ({
    mode: [true, true, false, false, false, false, true, true],
    amount: [15, 10, 2, 1, 3, 20, 50, 100],
    spots: 50,
    threshold: 20,
    months: 12,
    monthly: 10,
    cap: 4500,
    fee: 15,
    days: 30,
    window: 30,
    access: 'Open to all',
    source: 'Marketplace',
    audience: 'US parents of children 6–12',
    brief: 'Show one money lesson in your own words. Include a clear ad disclosure. No private information or unsupported claims.'
})
const roles = ['Affiliate', 'Creator', 'Distributor'],
    roleText = ['Recommend apps to your audience', 'Sell original work without an audience', 'Build a channel with ready-to-use assets']
const seedStats = [
    [2400, 56, 45, 58, 3, 2, 380],
    [1750, 35, 32, 37, 6, 4, 220],
    [3400, 136, 59, 68, 2, 1, 510],
    [1100, 19, 18, 29, 4, 3, 160]
]
const newState = () => ({
    role: 0,
    joined: [0],
    handle: 'maya',
    bio: 'Money, wellness and tools for busy families.',
    store: [0, 2, 1],
    storeHits: 86,
    config: defaults(),
    plan: 'Free',
    invites: [],
    direct: false,
    alerts: [],
    works: [],
    events: [],
    transfers: [],
    cycle: 1,
    day: 0,
    subscriptions: [{
        name: 'Rescued',
        amount: 2,
        left: 8,
        active: true
    }, {
        name: 'Form',
        amount: 4,
        left: 10,
        active: true
    }],
    setup: {
        price: 59.99,
        cac: 20,
        budget: 2000,
        target: 'US parents of children 6–12',
        source: 'Marketplace'
    },
    studio: {
        type: 0,
        angle: 0,
        slides: [],
        color: 0,
        layout: 0
    },
    agent: 0,
    logs: [],
    wallet: [],
    stars: [0],
    awarded: false,
    first: 0,
    history: [],
    newClicks: 0
})

function hydrate() {
    if (!s.config) Object.assign(s, newState());
    if (!s.studio.slides.length) generate(0)
}
const round = n => Math.round((Number(n) + 1e-9) * 100) / 100,
    plusRate = () => s.direct ? .05 : .20,
    unit = (v, rt = plusRate()) => round(v + round(v * rt)),
    reserve = () => round(s.works.filter(w => ['Submitted', 'Disputed', 'Revision requested'].includes(w.status)).reduce((a, w) => a + w.cost, 0)),
    free = () => round(s.cap - s.spent - reserve()),
    amount = i => s.config.amount[i],
    available = i => s.config.mode[i],
    audience = () => s.config.audience,
    earning = () => round(s.subscriptions.filter(x => x.active && x.left).reduce((a, x) => a + x.amount, 0)),
    stat = (v, t) => '<div class="stat"><strong>' + v + '</strong><small>' + t + '</small></div>',
    eyebrow = t => '<div class=kicker>' + t + '</div>',
    strip = t => '<div class=strip>' + t + '</div>',
    boxy = t => '<div class="edge stack pluscard">' + t + '</div>',
    mini = (t, fn, yes = false) => B(t, fn, 'chip smchip ' + (yes ? 'on' : '')),
    action = (t, fn) => C(t, fn, 'lime wide'),
    iconButton = (i, t, fn) => mini(ic(i, 21) + t, fn)

function bottom(p) {
    return '<div class="nav five">' + [6, 33, 34, 17, 18].map((n, i) => B('<span>' + ic(['house', 'megaphone', 'plus', 'chart-no-axes-column', 'user-round'][i], 28) + '</span>' + ['Discover', 'Campaigns', 'Create', 'Earnings', 'Profile'][i], n, (n === p || n == 33 && [13, 14, 38, 40].includes(p) || n == 17 && p == 36 || n == 18 && [35, 37].includes(p) ? 'sel ' : '') + (i === 2 ? 'createTab' : ''))).join('') + '</div>'
}

function sidebar(p) {
    let nav = [25, 26, 27, 24, 42, 28, 46, 47, 44, 45, 22];
    return '<aside class="rail extended">' + brand + B(pic('Rocco', 44) + 'Rocco' + flex + ic('chevron-down'), 21, 'row workspace') + nav.map((n, i) => B(ic(['house', 'megaphone', 'users', 'image', 'circle-check', 'coins', 'shield-check', 'chart-no-axes-column', 'layers', 'sparkles', 'settings'][i], 26) + ['Overview', 'Campaigns', 'Creators', 'Creative library', 'Review work', 'Payouts', 'Funding', 'Insights', 'Plans & fees', 'AI & API', 'Settings'][i] + (i == 4 && queue().length ? badge(queue().length) : ''), n, 'row ' + (p == n || n == 26 && [23, 41].includes(p) || n == 27 && p == 43 || n == 45 && p == 29 ? 'on' : ''))).join('') + flex + B(pic('owner', 44, 'circle') + 'Deacon' + flex + ic('chevron-down'), () => info('Rocco', 'Workspace owner · ' + s.plan + ' plan'), 'row') + '</aside>'
}

function reward(i, c = s.config) {
    return i == 5 ? c.amount[i] + '% for ' + c.months + ' months' : money(c.amount[i]) + [' per subscriber', ' per approved video', ' / 1k qualified views', ' per activation', ' per qualified trial', '', ' per license', ' after ' + c.threshold + ' sales'][i]
}

function offer(i) {
    return i ? money(rates[i]) + ' per subscriber' : reward(s.config.mode.findIndex(Boolean))
}

function rating(i) {
    let [click, sold, med, win, refund, speed, sample] = seedStats[i];
    if (!i && s.launched) return {
        click: clicks()[0],
        sold: s.sales,
        med: 0,
        win: 0,
        refund: 0,
        speed: 0,
        sample: 1,
        epc: 0,
        fresh: true
    }
    return {
        click,
        sold,
        med,
        win,
        refund,
        speed,
        sample,
        epc: rates[i] * sold / click
    }
}

function selectRole(i) {
    s.role = i;
    app = 0;
    if (i === 2) s.studio.type = 3;
    go([6, 34, 10][i])
}

function enroll() {
    if (!profileCheck()) return;
    if (!app && (!s.live || s.muted[0] == 'Restricted' || s.access == 'Invite only' && !s.direct)) return notify('Unavailable. Check invitations in Campaigns.');
    if (!s.joined.includes(app)) s.joined.push(app);
    s.label = app ? apps[app] + ' demo' : 'Money lesson reel';
    go(8)
}
