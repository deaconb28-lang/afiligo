function brandPage(p) {
    let cfg = s.config,
        a = s.draft,
        personName = names[person],
        k = s.setup,
        fee = k.source == 'Direct' ? .05 : .20,
        rec = round(k.cac / (1 + fee)),
        count = Math.floor(k.budget / (+k.cac || 1))
    switch (p) {
        case 41:
            return head('Plan your launch', badge('Guided setup')) + twocol(edge(h('What is a customer worth?') + sub('Set the most you want to spend, including AfiliGo fees.') + inp('Annual subscription ($)', k.price, 's.setup.price=this.value;recommend()', 'number') + inp('Maximum acquisition cost ($)', k.cac, 's.setup.cac=this.value;recommend()', 'number') + inp('Monthly budget ($)', k.budget, 's.setup.budget=this.value;recommend()', 'number') + inp('Ideal audience', k.target, 's.setup.target=this.value') + select('Recruitment', ['Marketplace', 'Direct'], k.source, 's.setup.source=this.value;recommend()')), '<div id=proposal>' + proposal() + '</div>' + C('Use recommendation', () => {
                let rec = round(+k.cac / (k.source == 'Direct' ? 1.05 : 1.2)),
                    count = Math.floor(+k.budget / +k.cac);
                if (!(k.cac > 0 && +k.price > +k.cac && count >= 1 && rec > 0)) return notify('Check price, acquisition cost and budget');
                s.draft = {
                    ...defaults(),
                    amount: [rec, ...defaults().amount.slice(1)],
                    fee: rec,
                    cap: +k.budget,
                    price: +k.price,
                    source: k.source,
                    audience: k.target,
                    mode: types.map((_, i) => i === 0)
                };
                go(23)
            }))
        case 23:
            return builderPlus()
        case 42:
            return reviewPage()
        case 43:
            return recruit()
        case 27:
            return head('Creators', r(chip('Discover talent', 43) + C(ic('plus') + 'Invite creator', () => invite(person), 'black'))) + twocol(search('Search creators') + table(['Creator', 'Sales'], names.map((x, i) => [avatar(i), stats()[i]]), i => {
                person = i;
                render()
            }) + h('Invitations') + (s.invites.length ? s.invites.map(x => sp(esc(x.name) + badge(x.accepted ? 'Accepted' : 'Invited'))).join('') : sub('Invite your own creators at 5% of their commission.')), edge(r(pic('person' + person, 100, 'circle') + line(personName, 'Verified channel · ' + channels[person])) + sp(stat(clicks()[person], 'Clicks') + stat(stats()[person], 'Sales') + stat(summary()[person][4], 'Commission')) + sp(stat([98, 95, 91, 89][person] + '%', 'On time') + stat([12, 8, 6, 4][person], 'Campaigns') + stat([2, 4, 3, 2][person] + '%', 'Refunds')) + h('Portfolio') + portfolio() + C('Message creator', () => edit('Draft for ' + personName, '', t => {
                s.crm.push(t);
                notify('Saved locally')
            })) + B('Manage access · ' + (s.muted[person] || 'Active'), () => choose('Creator access', ['Active', 'Restricted'], v => s.muted[person] = v), 'center')))
        case 44:
            return head('Plans & fees', badge(s.plan + ' plan')) + twocol(edge(eyebrow('Launch') + big('Free') + sub('Start a program, invite creators and track their sales.') + r(ic('check') + '5% on direct creator rewards') + r(ic('check') + '20% on marketplace rewards') + C('Invite partners', 43, 'outline')), '<div class="greenbox form">' + eyebrow('Developer Pro') + big('$49 / mo') + sub('Cohort analytics, campaign suggestions and workflow rules.') + C(s.plan == 'Free' ? 'Try Pro in demo' : 'Return to free', () => {
                s.plan = s.plan == 'Free' ? 'Pro' : 'Free';
                render();
                notify('Demo plan updated')
            }, 'black') + '</div>') + h('Compare costs') + table(['Source', 'Creator reward', 'AfiliGo fee', 'Total cost'], ['Developer invite', 'Marketplace'].map((v, i) => [v, cash(s.fee), cash(s.fee * (i ? .2 : .05)), cash(unit(s.fee, i ? .2 : .05))])) + sp(line('Managed recruitment', 'Request a custom campaign brief for your app.') + C('Request a demo quote', () => edit('Describe your campaign', audience(), v => {
                s.crm.push(v);
                notify('Request saved in demo')
            }), 'outline'))
        case 45:
            return agentPage()
        case 46:
            return head('Funding', C('Add funds', topUp, 'black')) + kpis(['Available', 'Reserved for work', 'Committed'], [free(), reserve(), s.spent].map(money)) + progress((s.spent + reserve()) / s.cap * 100) + sp('Budget limit ' + money(s.cap) + chip('Billing controls', 22)) + twocol(edge(h('Protected rewards') + sub('A submission reserves its reward and fee. Pausing stops new activity while existing commitments stay funded.') + sp('Content awaiting review' + badge(queue().length)) + C('Review submissions', 42, 'outline') + sp('Budget alert' + badge(s.alert + '%')) + sp('Auto-pause' + badge(s.auto ? 'On' : 'Off')) + chip('Test fraud checks', fraudTest) + sub((s.blocked || 0) + ' demo events blocked')), edge(h('Disputes') + sub('Simulate an independent decision on a disputed payment.') + (s.events.filter(e => e.status === 'Disputed').map(e => B(e.type + ' · ' + cash(e.pay), () => resolveEvent(e), 'note light')).join('') || badge('No disputed payments')) + s.works.map((w, i) => w.status === 'Disputed' ? B(esc(w.title), () => {
                review = i;
                go(42)
            }, 'note light') : '').join('')))
        case 47:
            return insights()
        case 28:
            return head('Payouts', r(chip('Funding', 46) + C('Export CSV', report, 'outline'))) + kpis(['Creator commissions', 'AfiliGo fees', 'Total spend'], [s.comm, s.spent - s.comm, s.spent].map(money)) + sp(h('Commission ledger') + chips(['All', 'Pending', 'Cleared', 'Reversed', 'Disputed'], txn, i => txn = i)) + transactions(true) + sp(sub('New activity uses the current campaign’s reward terms.') + chip('Simulate activity', eventsDemo))
    }
}

function proposal() {
    let k = s.setup,
        v = round((+k.cac || 0) / (k.source == 'Direct' ? 1.05 : 1.2)),
        n = Math.floor(k.budget / (+k.cac || 1));
    return '<div class="greenbox form">' + eyebrow('Suggested creator reward') + big(cash(v)) + sp('AfiliGo fee<b>' + cash(k.cac - v) + '</b>') + sp('Maximum sales<b>' + n + '</b>') + sp('Left before store fees<b>' + cash(k.price - k.cac) + '</b>') + '</div>'
}

function recommend() {
    $('proposal').innerHTML = proposal()
}

function builderPlus() {
    let a = s.draft ??= structuredClone({
        ...s.config,
        cap: s.cap,
        fee: s.fee
    });
    a = {
        ...defaults(),
        ...a
    };
    a.amount[0] = +a.fee;
    s.draft = a;
    return head('New campaign', r(mini('Smart setup', 41, true) + mini('Save draft', () => {
            segment = 1;
            go(26);
            notify('Saved locally')
        }))) +
        twocol('<div class="form builder">' + sp(h('Rocco Annual') + badge('Hybrid rewards')) + sub('Combine events or choose a single payout.') + '<div class="rewardgrid">' + types.map((t, i) => '<div class="reward ' + (a.mode[i] ? 'chosen' : '') + '">' + B(ic(a.mode[i] ? 'circle-check' : 'plus', 24) + t, () => {
            a.mode[i] = !a.mode[i];
            render()
        }, 'row') + '<div class=row>' + (i == 5 ? '%' : '$') + '<input type=number min=0 step=.01 aria-label="' + (i === 0 ? 'Commission' : t) + '" value="' + esc(i ? a.amount[i] : a.fee) + '" oninput="s.draft.amount[' + i + ']=+this.value;' + (!i ? 's.draft.fee=+this.value;' : '') + 'recalc();save()"></div></div>').join('') + '</div>' + sp(inp('Campaign budget', a.cap, 's.draft.cap=+this.value;recalc()', 'number') + select('Access', ['Open to all', 'Invite only'], a.access, 's.draft.access=this.value')) + sp(select('Payout hold', [7, 14, 30, 60], a.days, 's.draft.days=+this.value') + select('Attribution days', [7, 14, 30, 60], a.window, 's.draft.window=+this.value')) + '</div>', h('Creator preview') + '<div class="greenbox preview">' + pic('coin', 0, 'mascot') + '<div id=quote></div>' + brand.replace('brand', 'brand mini') + '</div><div id=quoteDetails class=stack></div>' + r(chip('Terms & limits', terms) + chip('Creative assets', 24)) + flex + C(ic('rocket') + 'Launch campaign', () => launch(a), 'black'), '1.17fr 1fr')
}

function recalc() {
    let a = s.draft,
        i = a.mode.findIndex(Boolean),
        v = a.amount[i] || 0,
        rt = a.source == 'Direct' ? .05 : .2,
        base = i === 5 ? v * a.monthly / 100 : v;
    $('quote').textContent = i >= 0 ? reward(i, a) : 'Choose a reward';
    $('quoteDetails').innerHTML = sp('Source' + mini(a.source + ' · ' + Math.round(rt * 100) + '%', () => {
        a.source = a.source == 'Direct' ? 'Marketplace' : 'Direct';
        render()
    })) + sp('Per ' + (types[i] || 'event').toLowerCase() + '<b>' + cash(unit(base, rt)) + '</b>') + sp('Platform fee<b>' + cash(base * rt) + '</b>') + sp('Budget cap<b>' + money(a.cap) + '</b>') + sub('Each enabled event draws from this budget. Unused funds stay available.')
}

function terms() {
    let a = s.draft;
    openP('Campaign terms');
    let fields = ['audience', 'brief', 'spots', 'threshold', 'months', 'monthly'].map((k, i) => [k, input(['Audience', 'Approval criteria', 'Content spots', 'Bonus sales target', 'Recurring months', 'Monthly price ($)'][i], a[k], i > 1 ? 'number' : i ? 'area' : 'text')]);
    btn('Save terms', () => {
        if (fields.slice(2).some(([k, v]) => !(+v.value > 0))) return notify('Set positive limits');
        fields.forEach(([k, v], i) => a[k] = i > 1 ? +v.value : v.value);
        render()
    }, 'lime')
}

function launch(a) {
    a = {
        ...defaults(),
        ...structuredClone(a)
    };
    a.amount[0] = +a.fee;
    let rt = a.source == 'Direct' ? .05 : .2,
        required = a.mode.map((on, i) => on ? unit(i === 5 ? a.amount[i] * a.monthly / 100 : a.amount[i], rt) : 0)
    if (a.mode[7] && !a.mode[0]) return notify('Enable Subscriber to offer a sales challenge')
    if (a.mode[7] && a.cap < unit(a.amount[0], rt) + unit(a.amount[7], rt)) return notify('Fund at least one subscriber and the challenge reward');
    if (!a.mode.includes(true) || a.mode.some((on, i) => on && (!(a.amount[i] > 0) || !Number.isFinite(a.amount[i]))) || !(a.cap >= Math.max(...required)) || a.mode[5] && a.amount[5] > 100) return notify('Check reward amounts and budget')
    if (queue().length) return info('Review open submissions first', 'Resolve reserved work before replacing the campaign.')
    if (s.subscriptions.some(x => x.name === 'Rocco' && x.active)) return info('Active recurring terms', 'Finish the demo renewal schedule before replacing this program.')
    confirmP('Launch Rocco Annual?', a.mode.map((on, i) => on ? reward(i, a) : '').filter(Boolean).join('\n') + '\n' + money(a.cap) + ' cap · ' + a.source + ' fee ' + rt * 100 + '%\nReplaces the current campaign. Existing pending payouts remain payable.', 'Launch demo campaign', () => {
        s.history.push({
            sales: s.sales,
            spent: s.spent
        });
        Object.assign(s, {
            config: a,
            live: true,
            cycle: s.cycle + 1,
            launched: true,
            comm: 0,
            fee: +a.fee,
            spent: 0,
            cap: +a.cap,
            sales: 0,
            first: 0,
            awarded: false,
            days: a.days,
            window: a.window,
            access: a.access,
            direct: a.source == 'Direct',
            draft: null,
            newClicks: 0
        });
        segment = txn = app = 0;
        go(26);
        burst(b);
        notify('Campaign launched')
    })
}

function topUp() {
    openP('Add demo funds', cash(free()) + ' available');
    let a = input('Additional budget', '500', 'number');
    btn('Confirm top-up', () => {
        if (+a.value > 0) setCap(+a.value + s.cap)
    }, 'lime')
}

function setCap(v) {
    v = +v;
    if (!isFinite(v) || v < round(s.spent + reserve()) || v <= 0) return notify('Cover existing commitments first');
    s.cap = round(v);
    render();
    notify('Budget saved')
}

function toggle() {
    if (!s.live && !free()) return notify('Fund your campaign first');
    s.live = !s.live;
    render();
    notify(s.live ? 'Campaign resumed' : 'New activity paused')
}

function resolveEvent(e) {
    openP('Review attribution', e.type + ' · ' + cash(e.pay));
    btn('Uphold creator claim', () => {
        e.status = 'Pending';
        render()
    }, 'lime');
    if (!e.protected && e.type !== 'Challenge') btn('Confirm refund', () => refund(e))
}

function transactions(ledger) {
    let rows = s.events.filter(e => !e.external && e.cycle === s.cycle);
    if (!s.launched) rows = rows.concat(names.map((v, i) => ({
        type: 'Annual subscriber',
        name: v,
        pay: 15,
        cost: 18,
        status: ['Pending', 'Cleared', 'Reversed', 'Cleared'][i],
        source: 'Marketplace',
        example: true
    })));
    rows = rows.filter(e => !txn || e.status === ['All', 'Pending', 'Cleared', 'Reversed', 'Disputed'][txn]);
    return '<div class="ledgerScroll">' + (rows.length ? table(['Creator', 'Event', 'Source', 'Reward', 'Fee', 'Status'], rows.map(e => [e.name || 'Maya Chen', e.type, e.source, cash(e.pay), cash(e.cost - e.pay), badge(e.status, e.status == 'Pending' ? 'pending' : e.status == 'Cleared' ? '' : 'bad')]), i => rows[i].example ? info('Example transaction', rows[i].name + ' · $15 reward · $3 fee') : receipt(rows[i])) : sub('No matching transactions yet.')) + '</div>'
}

function report() {
    download('AfiliGo-events.csv', 'Event,Source,Reward,Total,Status\n' + s.events.filter(e => !e.external).map(e => [e.type, e.source, e.pay, e.cost, e.status].join(',')).join('\n'), 'text/csv')
}

function reviewPage() {
    let w = s.works[review];
    return head('Review work', r(badge(queue().length + ' in review') + chip('Creator studio', 34))) + (!w ? edge(h('Ready for submissions') + sub('Build a sample video in the creator studio. Once you submit, its reward is reserved here.') + C('Make sample content', () => {
        app = 0;
        go(34)
    })) : twocol('<div class="col scroll">' + s.works.map((v, i) => B(line(esc(v.title), v.type + ' · ' + v.status) + cash(v.pay), () => {
        review = i;
        render()
    }, 'row note ' + (i == review ? 'soft' : 'light'))).join('') + '</div>', edge(sp(avatar(0) + badge(w.status)) + h(esc(w.title)) + sub(esc(w.content.slides.slice(1).join(' '))) + C(ic('play') + 'Preview submission', () => movie(w.content), 'outline') + sub(esc(s.config.brief)) + sp('Reserved cost<b>' + cash(queue().includes(w) ? w.cost : 0) + '</b>') + (queue().includes(w) ? C(w.status === 'Disputed' ? 'Resolve & credit' : 'Approve & pay ' + cash(w.pay), () => approve(review)) + C('Request changes', () => edit('Explain required changes', w.reason || 'Add a clearer demonstration.', v => {
        w.status = 'Revision requested';
        w.reason = v;
        notify('Sent to My work')
    }), 'outline') : C('View payouts', 28)))))
}

function invite(i) {
    openP('Invite a partner', 'Direct referrals cost 5% of the creator reward. No message leaves this demo.');
    let a = input('Creator or email', names[i] || '');
    btn('Create invitation', () => {
        if (!a.value.trim()) return;
        s.invites.unshift({
            id: names.indexOf(a.value.trim()),
            name: a.value.trim()
        });
        render();
        notify('Invite ready · check Creator → Campaigns')
    }, 'lime')
}

function recruit() {
    return head('Find creators', C('Invite your own', () => invite(-1), 'black')) + sub('Suggested for ' + esc(audience()) + ' · Sample audience matches') + search('Search creators') + '<div class="grid recruit">' + names.map((n, i) => '<div class="edge form searchable">' + sp(avatar(i) + badge([98, 92, 88, 79][i] + '% match')) + sub(['Parenting · Education', 'Family · Finance', 'Tech · Education', 'Family newsletter'][i]) + sp(stat(stats()[i], 'Sales') + stat([2, 4, 3, 2][i] + '%', 'Refunds') + stat([12, 8, 6, 4][i], 'Campaigns')) + sp(chip('Portfolio', () => {
        person = i;
        go(27)
    }) + chip(s.invites.some(x => x.id == i) ? 'Invited' : 'Invite', () => invite(i), true)) + '</div>').join('') + '</div>' + sp(sub('Prefer a managed shortlist?') + chip('Request recruitment', 44))
}

function insights() {
    let cost = s.sales ? s.spent / s.sales : 0;
    return head('Performance', chip('Manage plan', 44)) + kpis(['Sales', 'Blended CAC', 'Reversals'], [s.sales, s.sales ? cash(cost) : '—', s.events.filter(e => e.status === 'Reversed').length]) + twocol(edge(h('Creator activation') + sub('Illustrative 30-day cohort · 100 creators') + ['Published within 48 hours', 'Earned within seven days', 'Returned next month', 'Promoted multiple apps'].map((v, i) => sp(v + '<b>' + [40, 25, 60, 30][i] + '%</b>') + progress([40, 25, 60, 30][i])).join('')), edge(h('Program health') + sp('First earnings' + badge('62h median')) + sp('Developer first sale' + badge('50%')) + sp('Repeat funding' + badge('50%')) + sub('Sample targets for pilot planning.') + h('Next action') + sub(free() < 100 ? 'Review campaign funding.' : 'Compare your top creators before increasing spending.') + C('Review recommendations', 43))) + sp(s.plan === 'Pro' ? chip('Configure budget alerts', 22) : chip('Explore Pro', 44)) + chip('Export events', report)
}
