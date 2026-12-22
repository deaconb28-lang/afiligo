const quiet = matchMedia('(prefers-reduced-motion: reduce)')
let last = 0,
    startTouch

function spring(node, frames, duration = 420) {
    if (!quiet.matches) node.animate(frames, {
        duration,
        easing: 'cubic-bezier(.19,.78,.22,1)'
    })
}

function burst(target, count = 26) {
    if (quiet.matches) return
    let r = target.getBoundingClientRect()
    for (let i = 0; i < count; i++) {
        let p = el('i', d.open ? d : document.body),
            a = Math.PI * 2 * i / count,
            dist = (65 + Math.random() * 125),
            x = Math.sin(a) * dist,
            y = Math.cos(a) * dist
        p.style.cssText = 'pointer-events:none;position:fixed;z-index:40;width:8px;height:13px;border-radius:3px;background:' + ['#aff928', '#ffca18', '#8551ff', '#0cd6aa', '#161616'][i % 5] + ';left:' + (r.left + r.width * .5) + 'px;top:' + (r.top + r.height * .36) + 'px'
        p.animate([{
            transform: 'scale(.1)'
        }, {
            offset: .36,
            transform: 'translate(' + x + 'px,' + (y - 48) + 'px) rotate(230deg)',
            opacity: 1
        }, {
            transform: 'translate(' + x * 1.2 + 'px,' + (y + 110) + 'px) rotate(580deg)',
            opacity: 0
        }], {
            duration: 900 + Math.random() * 450,
            easing: 'ease-out'
        }).onfinish = () => p.remove()
    }
}

function countUp(a, v) {
    let start = performance.now();

    function tick(now) {
        let f = Math.min(1, (now - start) / 610);
        a.textContent = cash(v * (1 - (1 - f) ** 4));
        if (f < 1 && a.isConnected) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
}
document.addEventListener('pointerdown', e => {
    let a = e.target.closest('button');
    if (!a) return;
    spring(a, [{
        transform: 'scale(.95)',
        background: '#b8f94066'
    }, {
        transform: 'scale(1.02)'
    }, {
        transform: 'scale(1)'
    }], 325)
})
b.addEventListener('touchstart', e => {
    startTouch = e.target.closest('.strip,textarea,input') ? null : e.touches[0]
}, {
    passive: true
})
b.addEventListener('touchend', e => {
    if (zoom || !startTouch) return;
    let t = e.changedTouches[0],
        dx = t.clientX - startTouch.clientX;
    if (Math.abs(dx) > 84 && Math.abs(t.clientY - startTouch.clientY) < 50) dx > 0 ? back() : go(page % titles.length + 1)
}, {
    passive: true
})
