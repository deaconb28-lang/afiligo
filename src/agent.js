function agentPage() {
    let steps = ['Inspect subscription products', 'Prepare SDK integration', 'Run sandbox attribution', 'Import creative assets', 'Build campaign terms', 'Recommend creators', 'Approve launch'];
    return head('AI & API', chip('Connect assistant', 29)) + twocol(edge(h('Launch from your assistant') + steps.map((t, i) => B(ic(i < s.agent ? 'circle-check' : i === s.agent ? 'play' : 'lock-keyhole') + t + flex + arrow, () => step(i), 'row note ' + (s.agent === i ? 'soft' : 'light'))).join('')), edge(h('Developer sandbox') + sub('Local simulation · No credentials needed') + note('POST /v1/events') + C('Simulate purchase event', sale, 'outline') + C('Copy integration example', () => copy(JSON.stringify({
        app: 'Rocco',
        event: 'subscription_started',
        referral: 'maya',
        mode: 'sandbox'
    })), 'outline') + h('Activity log') + s.logs.slice(0, 4).map(v => sub(esc(v))).join('') + r(chip('Claude', 30) + chip('ChatGPT', 31))))
}

function step(i) {
    if (i > s.agent) return notify('Complete the previous step first');
    if (i === 6) {
        if (!s.write) return info('Read only', 'Enable campaign writing in assistant settings.');
        return go(23)
    };
    let result = ['Rocco Annual · $59.99 detected', 'Prepared demo SDK configuration', 'Sandbox purchase matched to Maya', 'Creative library indexed', 'Budget and audience prepared', 'Maya and Jordan shortlisted'][i];
    s.logs.unshift(result);
    s.agent = Math.max(i + 1, s.agent);
    if (i === 2) s.test = s.verified = true;
    render();
    openP('Step ' + (i + 1), result + ' · Simulated only');
    btn(['Inspect products', 'View configuration', 'Review attribution', 'Manage assets', 'Plan campaign', 'Find creators'][i], () => go([21, 21, 21, 24, 41, 43][i]));
    btn('Continue', () => {}, 'lime')
}

function chat(q) {
    if (!q) return oldChat(q);
    if (!s.read) return oldChat(q);
    if (/sdk|integrat|sandbox|setup|inspect/i.test(q)) return go(45);
    if (/recruit|invite|find creator/i.test(q)) return go(43);
    if (/optimi|recommend/i.test(q)) return go(47);
    if (/launch|draft|create/i.test(q) && s.write) {
        let nums = [...q.matchAll(/\$([\d,.]+)/g)].map(x => +x[1].replaceAll(',', '')).filter(Boolean);
        s.draft = {
            ...defaults(),
            fee: nums[1] || 15,
            cap: nums[0] || 500
        };
        s.draft.amount[0] = s.draft.fee;
        go(23);
        return
    }
    oldChat(q)
}


function fraudTest() {
    openP('Attribution checks', 'Choose a test case. These demo rules run locally before crediting an event.');
    ['Repeat transaction ID', 'Self-referral', 'Outside ' + s.window + ' day window', 'Valid referral'].forEach((v, i) => btn(v, () => {
        if (i === 3) return sale();
        s.blocked = (s.blocked || 0) + 1;
        s.logs.unshift('Blocked · ' + v);
        render();
        info('Referral blocked', v + ' · No reward was credited. The campaign budget is unchanged.')
    }))
}
