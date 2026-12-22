function phone(p) {
    let nav = [6, 10, 13, 14, 17, 18, 33, 34, 35, 36, 37, 38, 40].includes(p),
        sel = p === 10 ? 6 : p === 14 ? 13 : p
    let top = [1, 3, 5, 6, 10, 13, 14, 18].includes(p) ? brand : p === 17 || p === 20 || p === 9 ? '' : ib('arrow-left', back, 'Back')
    if ([2, 4].includes(p)) top += '<div class="row steps"><i class=done></i><i class="' + (p == 4 ? 'done' : '') + '"></i><i></i></div>' + B('', back, 'ico', 'Go back')
    if (p === 8) top = r(top + brand)
    if (nav && p != 17) top += r(ib('globe', 35, 'Storefront') + ib('bell', 15, 'Notifications'))
    if ([7, 11, 16].includes(p)) {
        let saved = p == 7 ? s.saved.includes(app) : s['saved' + p];
        top += B(ic('bookmark'), () => {
            if (p === 7) s.saved = saved ? s.saved.filter(x => x !== app) : [...s.saved, app];
            else s['saved' + p] = !saved;
            render();
            notify(saved ? 'Removed' : 'Saved')
        }, 'ico ' + (saved ? 'on' : ''), 'Bookmark')
    }
    let tab = nav ? bottom(p) : "";
    return '<div class="status between">9:41' + r(ic('signal', 20) + ic('wifi', 21) + ic('battery-full', 26)) + '</div><div class=screen>' + (top ? '<div class=apphead>' + top + '</div>' : '') + mobile(p) + '</div>' + tab + '<div class=homebar></div>'
}
const soft = t => '<div class="note soft">' + t + '</div>'

function mobile(p) {
    if ([6, 7, 17].includes(p) || p > 31) return maker(p);
    let l = s.links[index] || s.links[0],
        name = apps[app],
        price = money(rate()),
        icon = pic(name, 76),
        url = l.path,
        deck = ['Family demo', 'First money lesson', 'Meet Rocco', 'Saving coins', 'Parent demo', 'Lesson complete']
    switch (p) {
        case 1:
            return artwork('welcome') + hero('Get paid to<br>share apps<br>you love.') + C('<svg width="30" height="34" viewBox="0 0 24 26" fill="white"><path d="M18 13q0-3 3-5-3-4-8-2-1 1-3 0C0 3-1 17 6 24q1 1 4 0 2-1 4 0 4 2 8-6-4-1-4-5M12 5q0-5 5-5 0 5-5 5"/></svg>Continue with Apple', 2, 'black') + B('Sign in', () => {
                s.connected = true;
                go(6);
                notify('Signed in to Maya’s demo account')
            }, 'center wide')
        case 2:
            return '<h1 style="font-size:46px!important">What are you into?</h1>' + sub('Select all that apply.') + '<div class="grid grow">' + interests.map((t, i) => {
                let yes = s.interests.includes(i);
                return B(pic('interest' + i, 0, '') + t + (yes ? '<span class=tick>' + ic('check') + '</span>' : ''), () => {
                    s.interests = yes ? s.interests.filter(n => n !== i) : s.interests.concat(i);
                    render()
                }, 'interest ' + (yes ? 'chosen' : ''), t).replace('type=button', 'style="background:' + ['#d9faee', '#ffead5', '#e7f8d9', '#ede6ff', '#fbecfa', '#daf1ff'][i] + '" type=button')
            }).join('') + '</div>' + C('Continue', () => s.interests.length ? go(3) : notify('Select an interest'))
        case 3:
            return artwork('shield') + ttl('Connect a<br>profile') + sub('Link one account to show creators and brands it’s yours.') + channels.slice(0, 3).map((t, i) => menu(soc(i), t, () => {
                s.social = t;
                go(4)
            }, '', arrow, 'note light')).join('') + B('<u>Request manual review</u>', () => {
                openP('Manual review', 'Use a demo profile URL. No information is sent.');
                let a = input('Public profile', 'example.com/maya');
                btn('Simulate approval', () => {
                    if (!a.value.trim()) return notify('Add a profile');
                    s.social = 'Manual review';
                    s.connected = true;
                    go(5)
                }, 'lime')
            }, 'center')
        case 4:
            return mid(soc(Math.max(channels.indexOf(s.social), 0), 160)) + hero('Connect<br>' + s.social) + flex + ['Check your public profile', 'Confirm your username'].map(v => '<div class="row sep"><span class="ico on">' + ic('check') + '</span><b>' + v + '</b></div>').join('') + soft(ic('lock-keyhole', 44) + '<b>We won’t post or read your messages.</b>') + flex + mid(sub('You’ll sign in on ' + s.social + '.')) + C('Continue to ' + s.social, () => confirmP('Connect ' + s.social + '?', 'Use @mayachen for this demo. No password or real account access is needed.', 'Allow demo connection', () => {
                s.connected = true;
                go(5)
            })) + B('Choose another profile', 3, 'center')
        case 5:
            return artwork('pass') + ttl('Profile connected') + note(pic('face', 110) + line('Maya Chen', s.social + ' · @mayachen') + ic('badge-check', 39)) + mid(sub('You can now create affiliate links.')) + flex + C('Explore campaigns', 32)
        case 8:
            return ttl('Create link') + (app ? '' : pic('banner', 0, 'cover')) + r(icon + line(name, offer(app))) + select('Channel', channels, s.channel, 's.channel=this.value') + inp('Link name', s.label, 's.label=this.value') + select('Destination', ['App Store', 'Landing page'], s.dest, 's.dest=this.value') + '<b>Link preview</b>' + note(ic('link') + '<b>' + path() + '</b>') + flex + C('Create link', () => {
                if (!profileCheck()) return;
                if (s.access == 'Invite only' && !app && !s.direct) return notify('Invitation required');
                if (!s.label.trim()) return notify('Name your link');
                if (!app && s.muted[0] == 'Restricted') return notify('Access restricted');
                if (!app && !s.live) return notify('Campaign paused');
                s.links.unshift({
                    source: s.direct ? "Direct" : "Marketplace",
                    path: path(),
                    name,
                    channel: s.channel,
                    label: s.label,
                    dest: s.dest,
                    clicks: 0,
                    sales: 0,
                    earned: 0
                });
                index = arch = 0;
                go(9)
            })
        case 9:
            return artwork('link') + hero('Your link<br>is ready') + B(ic('link') + esc(url) + flex + ic('copy'), () => copy(url), 'row note light') + C('Copy link', () => copy(url), 'black') + h('Share link') + sp([0, 1, 2, 3, 4].map(i => B(i === 4 ? ic('ellipsis') : soc(i, 64), () => share(url, i), 'ico', channels[i] || 'Share')).join('')) + soft(line('Disclosure', 'I earn a commission if you subscribe through my link.') + ib('copy', () => copy(disclosure), 'Copy disclosure')) + flex + C('View my links', 13)
        case 10:
            return sp(h('Creative library') + chip('Create', 34, true)) + r(icon + line(name, 'Creator tools')) + chips(['Videos', 'Images', 'Scripts'], kind, i => kind = i) + '<div class="grid grow" style="overflow:auto;grid-auto-rows:149px">' + media.filter(m => m.type.startsWith(kind ? 'image' : 'video') && kind !== 2).map(m => B(esc(m.name), () => preview(m), 'light center')).join('') + deck.map((t, i) => kind == 0 ? video(i) : kind == 1 ? B(pic(i == 5 ? 'banner' : 'photo' + i, 0, 'cover'), () => download('creative.webp', dataBlob(art[i == 5 ? 'banner' : 'photo' + i])), 'video', 'Download image ' + i) : B(t + ' ↗', () => {
                active = i;
                go(12)
            }, 'note light')).join('') + '</div>'
        case 11:
            return ttl('Asset preview') + '<div class="grow col">' + B(pic(active == 1 ? 'product' : 'photo' + active % 5, 0, '') + (active == 1 ? '' : '<span class=play>' + ic('play') + '</span>'), () => playDemo(false), 'video grow', 'Play preview') + h(deck[active]) + sub('1080 × 1920 · ' + [21, 24, 15, 18, 27, 20][active] + ' sec') + '</div>' + sp(B('Caption studio', 12) + ib('pencil', 12, 'Write caption')) + C(ic('download') + 'Download video', () => playDemo(true))
        case 12:
            return ttl('Caption studio') + select('Format', ['Instagram Reel', 'TikTok', 'YouTube Short'], s.format, 's.format=this.value') + select('Angle', ['Family money habits', 'First impressions', 'Quick demo'], s.angle, 's.angle=this.value') + sub('Draft') + '<div class="edge stack grow">' + note(disclosure) + '<textarea aria-label="Caption" style="border:0;font-weight:700;flex:1;resize:none" oninput="s.caption=this.value;save()">' + esc(s.caption) + '</textarea></div>' + C(ic('refresh-cw') + 'Regenerate', () => {
                s.caption = s.caption.startsWith('Here') ? 'Try ' + name + ' with me. What would you try first?' : 'Here’s a quick look at ' + name + '. ' + s.angle + ' in under a minute.';
                render()
            }, '') + C(ic('copy') + 'Copy caption', () => copy(disclosure + '\n' + s.caption))
        case 13:
            return sp(ttl('My links') + B(ic('plus', 36), 6, 'ico on', 'New link')) + chips(['Active', 'Archived'], arch, i => arch = i) + search('Search links') + '<div class=grow style="overflow:auto">' + s.links.map((x, i) => !!x.archived === !!arch ? '<div class="row sep searchable">' + B(pic(x.name, 71) + line(x.name, esc(x.path) + '<br>' + x.clicks + ' clicks · ' + x.sales + ' sales'), () => {
                index = i;
                go(14)
            }, 'row grow') + ib('copy', () => copy(x.path), 'Copy ' + x.name) + '</div>' : '').join('') + (!s.links.some(x => !!x.archived === !!arch) ? sub('No links here yet.') : '') + '</div>'
        case 14:
            return ttl('Link insights') + r(pic(l.name, 96) + line(l.name, esc(l.label) + '<br>' + l.channel + ' · 30 days') + ib('ellipsis', () => linkMenu(l), 'Link options')) + '<div class=greenbox>' + wave + '<b>Total earned</b>' + big(money(l.earned)) + '</div><div class=bars>' + [22, 43, 56, 74, 100].map(n => '<i style="height:' + (l.earned ? n : 1) + '%"></i>').join('') + '</div>' + sp('<small>Nov 4</small><small>Nov 11</small><small>Nov 18</small><small>Nov 25</small><small>Dec 2</small>') + '<div>' + ['Clicks', 'Sales', 'Conversion rate'].map((v, i) => menu(['arrow-up-right', 'wallet', 'chart-no-axes-column'][i], v, () => linkMenu(l), '', '<b>' + [l.clicks, l.sales, (l.clicks ? 100 * l.sales / l.clicks : 0).toFixed(1) + '%'][i] + '</b>', 'sep')).join('') + '</div>'
        case 15:
            return ttl('Notifications') + s.alerts.slice(0, 3).map(v => menu('bell', esc(v), 38, '', arrow, 'sep')).join('') + h('Today') + menu(pic('Rocco', 62), s.updates[0] || 'Rocco +$15 pending', 16, 'Annual subscription · Dec 3', arrow, 'soft note') + menu(pic('Form', 62), '$20 cleared from Form', 17, 'Your sale is now available', arrow, 'sep') + h('Yesterday') + menu(pic('Recall', 62), 'New creative available', 10, 'Rocco money lesson – reel', arrow, 'sep') + menu('link', 'Link milestone: 800 clicks', 14, 'Your Rocco link hit 800 clicks!', arrow, 'sep') + menu('landmark', 'Payout delivered', 20, '$315.00 sent to your bank')
        case 16:
            return ttl('Sale details') + pic('banner', 0, 'cover') + sp(line('Rocco', 'Annual subscription') + '<div>' + h('+' + cash(s.fee)) + badge('Pending', 'pending') + '</div>') + '<div class=trail>' + ['Link clicked', 'Annual plan purchased', 'Available'].map((v, i) => r('<span class="ico ' + (i == 2 ? 'light' : 'on') + '">' + ic(i == 2 ? 'clock-3' : 'check') + '</span>' + line(v, ['Dec 1', 'Dec 3', s.days == 30 ? 'Jan 2' : s.days + ' day hold'][i]))).join('') + '</div>' + menu('link', 'Source', 14, '', 'Instagram ' + arrow) + flex + C('Report a problem', () => edit('Report an issue', '', v => {
                s.crm.push(v);
                notify('Saved locally')
            }))
        case 18:
            return ttl('Profile') + sp(chip('My reputation', 37) + chip('My storefront', 35)) + '<div class="greenbox row">' + pic('face', 100) + line('Maya Chen', '@mayachen<br>' + badge(s.connected ? 'Profile connected' : 'Connect profile')) + pic('Rocco', 69) + '</div><div>' + ['Connected channels', 'Saved apps', 'Payout method', 'Identity & tax', 'Notifications', 'Help center', 'Sign out'].map((v, i) => menu(['link', 'bookmark', 'credit-card', 'file-text', 'bell', 'circle-help', 'log-out'][i], v, [3, () => catalog(-1), bank, () => info('Identity & tax', 'Demo profile · Maya Chen. No sensitive data is collected.'), 15, () => info('Help', 'Connect a profile, create a link and use + Sale to test a subscription.'), () => {
                s.connected = false;
                go(1)
            }][i])).join('') + '</div>'
        case 19:
            return ttl('Cash out') + '<div class="greenbox row">' + wave + pic('Rocco', 76) + '<div>Available' + big(cash(s.bal)) + '</div></div>' + menu('landmark', s.method, bank, 'Transfer to', arrow, 'note light') + menu('clock-3', 'Standard', () => info('Transfer speed', '2–3 business days · Free'), '2–3 business days', arrow, 'note light') + sp('Fee<b>$0.00</b>') + soft('You’ll receive' + flex + '<b>' + cash(s.bal) + '</b>') + flex + C('Confirm transfer', () => {
                if (!s.bal) return notify('Already transferred');
                s.paid = s.bal;
                s.bal = 0;
                s.transfers.push(s.paid);
                go(20)
            })
        case 20:
            return artwork('plane') + ttl('Transfer started') + '<div class=big id=balance>' + cash(s.paid || 525) + '</div>' + note(ic('landmark') + s.method) + note(ic('calendar') + '2–3 business days') + flex + C(ic('file-text') + 'View receipt', () => download('AfiliGo-receipt.txt', 'Demo transfer · ' + cash(s.paid || 525) + ' · ' + s.method), 'outline') + C('Done', 17)
    }
}
const disclosure = 'Ad · I earn a commission if you subscribe through my link.'

function share(url, i) {
    openP('Share via ' + (channels[i] || 'link'), 'Copy the link and disclosure for your post.');
    input('Post', disclosure + ' ' + url, 'area');
    btn('Copy post', () => copy(disclosure + ' ' + url), 'lime')
}

function video(i) {
    return B(pic('video' + i, 0, ''), () => {
        active = i;
        go(11)
    }, 'video', 'Preview ' + (i + 1))
}

function playDemo(dl) {
    openP('Campaign sample', 'Animated storyboard · Demo media');
    let v = el('canvas', d);
    v.width = 432;
    v.height = 480;
    v.style.width = '100%';
    let ctx = v.getContext('2d'),
        im = new Image();
    im.onload = () => {
        let parts = [],
            rec;
        if (dl && v.captureStream && window.MediaRecorder) {
            rec = new MediaRecorder(v.captureStream(18));
            rec.ondataavailable = e => parts.push(e.data);
            rec.onstop = () => download('AfiliGo-sample.webm', new Blob(parts, {
                type: rec.mimeType
            }));
            rec.start()
        }
        let start = performance.now();

        function draw() {
            let t = (performance.now() - start) / 1000;
            ctx.fillStyle = '#111';
            ctx.fillRect(0, 0, 432, 480);
            ctx.drawImage(im, 0, 0, 432, 345);
            ctx.fillStyle = '#c1fa45';
            ctx.font = 'bold 34px Arial';
            ctx.fillText(['Learn together', 'Try a lesson', 'Meet Rocco', 'Save for a goal', 'Play together', 'Lesson complete'][Math.floor(t / 2) % 6], 24, 413);
            ctx.fillRect(0, 470, t * 36, 10);
            if (t < 12 && d.open && v.isConnected) requestAnimationFrame(draw);
            else rec?.stop()
        }
        draw()
    };
    im.src = art['photo' + active % 5];
    btn('Caption studio', () => go(12))
}

function inp(n, v, code, type = 'text') {
    return '<label>' + n + '<input aria-label="' + n + '" type="' + type + '" value="' + esc(v) + '" oninput="' + code + ';save()"></label>'
}

function select(n, opts, v, code) {
    return '<label>' + n + '<select aria-label="' + n + '" onchange="' + code + ';save()">' + opts.map(t => '<option ' + (v == t ? 'selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></label>'
}
const search = t => '<input aria-label="' + t + '" placeholder="' + t + '" type=search oninput="b.querySelectorAll(\'.searchable\').forEach(x=>x.style.display=x.textContent.toLowerCase().includes(this.value.toLowerCase())?\'\':\'none\')">'
const edge = t => '<div class="edge col">' + t + '</div>',
    twocol = (a, c, w = '1fr 1fr') => '<div class="grid grow" style="gap:28px;grid-template-columns:' + w + '"><div class=form>' + a + '</div><div class=form>' + c + '</div></div>',
    head = (t, btn = '') => sp(ttl(t) + btn),
    kpis = (ls, vs) => '<div class=kpis>' + ls.map((t, i) => '<div>' + t + '<strong>' + vs[i] + '</strong></div>').join('') + '</div>',
    progress = n => '<div class=progress><i style="width:' + Math.min(100, n) + '%"></i></div>'

function table(cols, rows, f) {
    return '<table><thead><tr>' + cols.map(x => '<th>' + x + '</th>').join('') + '</tr></thead><tbody>' + rows.map((a, i) => '<tr class=searchable ' + (f ? 'tabindex=0 ' + act(() => f(i)) : '') + '>' + a.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</tbody></table>'
}

function avatar(i) {
    return r(pic('person' + i, 49, 'circle') + '<b>' + names[i] + '</b>')
}

const stats = () => s.launched ? [s.sales, 0, 0, 0] : [s.sales - 36, 16, 12, 8],
    clicks = () => s.launched ? [s.sales + s.newClicks, 0, 0, 0] : [s.sales + 744 + s.newClicks, 650, 520, 430],
    summary = () => stats().map((n, i) => [avatar(i), r(soc(i, 32) + channels[i]), clicks()[i], n, money(i === 0 ? (s.launched ? s.comm : s.comm - 540) : (s.launched ? 0 : [0, 240, 180, 120][i]))])
