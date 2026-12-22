active = 1;
let actions = [],
    filter = 0,
    kind = 0,
    arch = 0,
    segment = 0,
    period = 0,
    txn = 0,
    draftFile, assetTitle = '',
    rights = true
const ic = (n, z = 29) => '<svg aria-hidden="true" width="' + z + '" height="' + z + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (icons[n] || icons.check) + '</svg>'
const pic = (k, size = 0, cl = 'appicon') => '<img alt="" class="' + cl + '" ' + (size ? 'width="' + size + '" height="' + size + '"' : '') + ' src="' + art[k] + '">'
const brand = '<span class="brand">AfiliGo</span>',
    flex = '<div class=grow></div>',
    arrow = ic('chevron-right', 24)
const act = fn => ' data-act="' + (actions.push(fn) - 1) + '"',
    B = (txt, fn, c = '', aria = '') => '<button type=button class="' + c + '" ' + (aria ? 'aria-label="' + esc(aria) + '"' : '') + act(fn) + '>' + txt + '</button>',
    C = (txt, fn, c = 'lime', aria = '') => B(txt, fn, 'cta ' + c, aria)

function run(a) {
    let fn = actions[a.dataset.act];
    if (typeof fn === 'number') go(fn);
    else fn?.();
    save()
}
b.onclick = e => {
    let a = e.target.closest('[data-act]');
    if (a) run(a)
}
b.onkeydown = e => {
    if (e.key == 'Enter' && e.target.matches('tr[data-act]')) run(e.target)
}
const line = (txt, sub = '') => '<div class="stack grow"><b>' + txt + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>',
    menu = (i, txt, fn, sub = '', end = arrow, cls = '') => B((i.startsWith('<') ? i : '<span class=ico>' + ic(i) + '</span>') + line(txt, sub) + end, fn, 'menu ' + cls, txt.replace(/<[^>]+>/g, '')),
    ib = (n, fn, t) => B(ic(n), fn, 'ico', t),
    soc = (n, z = 45) => ['insta', 'tik', 'yt'][n] ? pic(['insta', 'tik', 'yt'][n], z) : '<span class=social>' + ic('mail') + '</span>',
    ttl = t => '<h1>' + t + '</h1>',
    h = t => '<h2>' + t + '</h2>',
    sub = t => '<div class=muted>' + t + '</div>',
    mid = t => '<div class=mid>' + t + '</div>',
    r = t => '<div class=row>' + t + '</div>',
    sp = t => '<div class=between>' + t + '</div>',
    chip = (t, fn, sel = false) => B(t, fn, 'chip ' + (sel ? 'on' : '')),
    badge = (t, c = '') => '<span class="badge ' + c + '">' + t + '</span>',
    chips = (ls, sel, fn) => r(ls.map((v, i) => chip(v, () => {
        fn(i);
        render()
    }, sel == i)).join('')),
    note = t => '<div class=note>' + t + '</div>',
    big = t => '<div class=big>' + t + '</div>',
    hero = t => '<h1 class=hero>' + t + '</h1>',
    artwork = n => pic(n, 0, 'heroart')

function resize() {
    if ($('prototype').hidden) return;
    let m = isMob(page),
        a = $('area'),
        w = m ? 480 : 1536,
        h = m ? 1000 : 1024,
        k = Math.min((a.clientWidth - 12) / w, (a.clientHeight - 12) / h);
    a.classList.toggle('zoom', zoom);
    b.style.zoom = zoom ? Math.max(k * 1.3, m ? .98 : .8) : k
}

function render() {
    hydrate();
    if(last) $("splash")?.remove();
    syncRoleURL();
    if ([8,9].includes(page) && (!approved(app) || !s.connected)) page = 7;
    if (page===9 && s.links[index]?.name!==apps[app]) page=8;
    if (page===15) s.unread=0;
    save();
    d.close();
    actions = [];
    $('jump').value = page;
    $('tabs').replaceChildren();
    ['Creator', 'Developer', 'AI'].forEach((t, i) => {
        let a = el('button', $('tabs'), t, page !== 32 && (isMob(page) ? 0 : page <= 28 || page > 40 ? 1 : 2) == i ? 'on' : '');
        a.onclick = () => go([s.connected ? 6 : 1, developerEntry(), 29][i])
    })
    b.dataset.page = page;
    b.className = isMob(page) ? 'mob' : '';
    resize()
    b.innerHTML = isMob(page) ? phone(page) : [30, 31].includes(page) ? assistant(page) : desktop(page)
    if (page === 27) b.querySelectorAll('tbody tr')[person]?.classList.add('active');
    if (page === 24) drop();
    if (page === 23) recalc();

    if (last !== page) {
        let n = page;
        spring(b, [{
            opacity: .6,
            transform: 'translateX(' + (page > last ? 20 : -20) + 'px) scale(.986)'
        }, {
            opacity: 1,
            transform: 'none'
        }], 290)
        if ([5, 9, 20].includes(page)) setTimeout(() => {
            if (page === n) burst(b)
        }, 200)
        if ($('balance') && !quiet.matches) countUp($('balance'), page === 17 ? s.bal : s.paid || 525)
        $('area').scrollTo(0, 0)
    }
    last = page
}
const wave = '<svg viewBox="0 0 260 220" preserveAspectRatio="none" class="wave">' + Array.from({
    length: 27
}, (_, i) => '<path fill="none" stroke="#213b19" stroke-width=".85" d="M' + (i * 10) + ' 240 C 250 ' + (50 + i * 7) + ' 105 ' + (230 - i * 6) + ' ' + (180 + i * 6) + ' -20"/>').join('') + '</svg>'
