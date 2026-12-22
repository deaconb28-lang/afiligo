const templates = ['The $5 experiment', 'What schools forgot', 'Can your kid answer?', 'First impressions', 'Two different futures'],
    formats = ['Slideshow', 'Demo', 'Talking head', 'Faceless'],
    colors = ['#c1fb47', '#96ead6', '#dac5ff']

function generate(i, variant = 0) {
    let m = s.studio;
    m.angle = i;
    m.app = app;
    m.variant = variant;
    let title = app ? 'I tried ' + apps[app] : ['Spend $5 or save it?', 'One lesson missing from school', 'Can your kid answer this?', 'My first lesson in Rocco', 'Two ways to spend $5'][i]
    m.slides = [variant ? 'What happens when you try ' + apps[app] + '?' : title, app ? desc[app] : ['Ask your kid where the money goes.', 'Who taught you how to save?', 'A toy costs $8. You have $5.', 'Start with one money decision.', 'A treat today or a game next week?'][i], app ? 'Explore ' + apps[app] + ' with my link.' : 'Try a money lesson in Rocco.'];
    clip = 0
}

function studio() {
    let m = s.studio;
    if (m.app !== app) generate(m.angle)
    return sp(h('Create') + mini(apps[app] + ' ▾', () => choose('Choose an app', apps, (_, i) => {
        app = i;
        generate(m.angle)
    }))) + strip(formats.map((t, i) => mini(t, () => {
        m.type = i;
        render()
    }, m.type === i)).join('')) + sp(mini(templates[m.angle] + ' ▾', () => choose('Creative templates', templates, (_, i) => generate(i))) + ib('refresh-cw', () => {
        generate(m.angle, !m.variant);
        render()
    }, 'Regenerate script')) + '<div class="row studio"><canvas width="720" height="1280" id="story"></canvas><div class="stack grow">' + eyebrow('Scene ' + (clip + 1) + ' / 3') + '<textarea maxlength=92 id=script aria-label="Scene text" oninput="s.studio.slides[clip]=this.value;save();paint()">' + esc(m.slides[clip]) + '</textarea>' + sp(colors.map((v, i) => B(m.color === i ? '✓' : '', () => {
        m.color = i;
        render()
    }, 'swatch', 'Style ' + i).replace('type=button', 'style="background:' + v + '" type=button')).join('')) + sp(ib('arrow-left', () => {
        clip = (clip + 2) % 3;
        render()
    }, 'Previous slide') + ib('arrow-right', () => {
        clip = (clip + 1) % 3;
        render()
    }, 'Next slide')) + '</div></div>' + sp(mini('Captions', () => {
        s.caption = m.slides.join(' ');
        go(12)
    }) + mini('Add media', attach) + mini('Assets', 10)) + sub('Ad disclosure · Template demo') + C(ic('download') + 'Preview & export', exportMenu, 'outline') + action('Submit for review', submitWork)
}

function attach() {
    let file = document.createElement('input');
    file.type = 'file';
    file.accept = 'image/*';
    file.onchange = () => {
        let f = file.files[0];
        if (!f) return;
        customMedia = URL.createObjectURL(f);
        paint();
        notify('Image added to this session')
    };
    file.click()
}

function drawFrame(cv, i, m, img, f = 1) {
    let g = cv.getContext('2d'),
        w = 720;
    g.fillStyle = colors[m.color];
    g.fillRect(0, 0, 720, 1280);
    g.fillStyle = '#101111';
    g.textAlign = 'center';
    g.font = '800 43px Tight';
    g.fillText(apps[m.app] + '   /   ' + (i + 1), 360, 95);
    let top = m.type == 1 ? 140 : 415,
        height = m.type == 1 ? 650 : 531;
    g.save();
    g.beginPath();
    g.roundRect(42, top, 636, height, 46);
    g.clip();
    let sc = Math.max(636 / img.width, height / img.height);
    g.drawImage(img, 360 - img.width * sc / 2, top + height / 2 - img.height * sc / 2, img.width * sc, img.height * sc);
    g.restore();
    g.globalAlpha = f;
    let lines = [],
        str = '';
    g.font = '850 58px Tight';
    for (let a of m.slides[i].split(' ')) {
        if (str && g.measureText(str + ' ' + a).width > 635) {
            lines.push(str);
            str = ''
        }
        str += (str ? ' ' : '') + a
    }
    lines.push(str);
    lines.slice(0, 4).forEach((l, j) => g.fillText(l, 360, (m.type === 1 ? 884 : 185) + j * 65 + (1 - f) * 20, 640));
    g.globalAlpha = 1;
    g.fillStyle = '#121212';
    g.fillRect(0, 1110, 720, 170);
    g.fillStyle = 'white';
    g.font = '650 32px Tight';
    g.fillText('Ad · I earn a commission if you', 360, 1181);
    g.fillText('subscribe through my link.', 360, 1224)
}

function loadFrame(m, i) {
    return new Promise(resolve => {
        let img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => {
            img.src = art[apps[m.app]]
        };
        img.src = m.photo || (m === s.studio && customMedia) || art[m.app ? apps[m.app] : m.type === 2 ? 'photo1' : m.type === 3 ? 'photo3' : ['photo2', 'photo0', 'photo4'][i]]
    })
}
async function paint() {
    let cv = $('story'),
        m = s.studio,
        i = clip;
    drawFrame(cv, i, m, await loadFrame(m, i))
}

function exportMenu() {
    openP('Export vertical creative', '720 × 1280 · 3 scenes · 9 seconds');
    btn('Preview video', () => movie(s.studio));
    btn('Download video', () => movie(s.studio, true), 'lime');
    btn('Download this slide', () => $('story').toBlob(v => download('AfiliGo-slide.png', v)));
    btn('Copy script and disclosure', () => copy(disclosure + ' ' + s.studio.slides.join(' ')))
}
async function movie(m, dl = false) {
    openP(dl ? 'Rendering video' : 'Video preview', 'Keep this window open for 9 seconds.');
    let cv = el('canvas', d);
    cv.width = 720;
    cv.height = 1280;
    cv.style.cssText = 'display:block;width:55%;margin:auto;border-radius:16px';
    let frames = await Promise.all([0, 1, 2].map(i => loadFrame(m, i)));
    let rec, chunks = []
    if (dl) {
        if (!window.MediaRecorder || !cv.captureStream) return info('Export unavailable', 'Use Chrome or download individual slides.');
        rec = new MediaRecorder(cv.captureStream(24));
        rec.ondataavailable = e => chunks.push(e.data);
        rec.onstop = () => {
            if (cv.isConnected && d.open) download('AfiliGo.' + (rec.mimeType.includes('mp4') ? 'mp4' : 'webm'), new Blob(chunks, {
                type: rec.mimeType
            }))
        };
        rec.start()
    }
    let start = performance.now();

    function tick() {
        let t = (performance.now() - start) / 1000,
            i = Math.min(2, Math.floor(t / 3));
        drawFrame(cv, i, m, frames[i], quiet.matches ? 1 : Math.min(1, t % 3 * 4));
        if (t < 9 && cv.isConnected && d.open) requestAnimationFrame(tick);
        else {
            rec?.stop();
            if (cv.isConnected && d.open) btn('Done', () => {}, 'lime')
        }
    }
    tick()
}
