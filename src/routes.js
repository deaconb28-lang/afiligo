// The homepage and prototype share a document so a single file also works offline.
const appRoutes = new Set(['pro', 'demo', 'creator', 'developer', 'alerts', 'draft', 'assistant'])
const calculator = {
    reward: $('reward'),
    source: $('source'),
    update() {
        const value = Number(this.reward.value)
        const rate = Number(this.source.value)
        $('amt').textContent = money(value)
        $('total').textContent = cash(unit(value, rate))
        $('earn').textContent = cash(value)
        $('fee').textContent = cash(value * rate)
    }
}
calculator.reward.oninput = calculator.source.onchange = () => calculator.update()
calculator.update()

function syncRoleURL() {
    if ($('prototype').hidden) return
    const role = page === 32 ? 'demo' : isMob(page) ? 'creator'
        : [29,30,31].includes(page) ? 'assistant' : 'developer'
    // Changing roles should not insert every individual screen into browser history.
    if (location.hash !== '#' + role) history.replaceState(null, '', '#' + role)
}

function useCalculator() {
    const fee = Number(calculator.reward.value)
    const source = calculator.source.value === '.05' ? 'Direct' : 'Marketplace'
    const apply = () => {
        s.draft = {...defaults(), ...s.draft, fee, amount:[fee], source}
        go(23)
    }
    if (s.draft && (s.draft.fee !== fee || s.draft.source !== source)) {
        go(23)
        confirmP('Update your draft?', 'Use ' + money(fee) + ' per subscriber with ' + source.toLowerCase() + ' fees. The live campaign stays unchanged.', 'Update draft', apply)
    } else apply()
}

function developerEntry() {
    if (pendingApps().length) return 42
    return s.verified || s.launched ? 25 : 21
}

function route() {
    const name = location.hash.slice(1)
    const inApp = appRoutes.has(name)
    $('siteStyle').media = inApp ? 'not all' : 'all'
    $('appStyle').media = inApp ? 'all' : 'not all'
    $('homepage').hidden = inApp
    $('prototype').hidden = !inApp
    d.close()
    document.title = inApp ? 'AfiliGo • Marketplace demo' : 'AfiliGo — Share apps. Get paid.'
    if (!inApp) {
        if (['fees','faq','creators','developers'].includes(name)) $(name).scrollIntoView()
        else window.scrollTo(0,0)
        return
    }
    hydrate()
    stack = []
    zoom = false
    app = index = 0
    page = 32
    window.scrollTo(0,0)
    if (name === 'demo') {
        render()
        setTimeout(() => $('splash')?.remove(), 1650)
    } else {
        $('splash')?.remove()
        if (name === 'pro') go(44)
        if (name === 'creator') go(s.connected ? 6 : 1)
        if (name === 'developer') go(developerEntry())
        if (name === 'assistant') go(29)
        if (name === 'alerts') { go(15); showCha() }
        if (name === 'draft') useCalculator()
    }
    requestAnimationFrame(resize)
}
window.addEventListener('hashchange',route)
