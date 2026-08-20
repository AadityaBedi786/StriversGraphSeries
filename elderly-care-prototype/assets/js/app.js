/* Digital Elderly Care Coordination Layer — clickable prototype.
   PRD v3.0. Core screens (S-01..S-04) and the caregiver flow (S-06..S-08) are wired.
   S-09..S-11 are rendered as static wireframes, exactly as the build tiers in §11 ask. */

(function () {
  'use strict';

  var D = window.SEED;

  /* ---------------------------------------------------------------- state */

  var initial = {
    screen: 'S-01',
    hero: 'alert',          // alert | all_well | stale | empty
    recordTab: 'medication',
    stripDay: null,
    checkin: {
      started: false,
      gpsAvailable: true,   // flip to demonstrate "fail loudly"
      result: null          // 'VERIFIED' | 'UNVERIFIED'
    },
    update: {
      done: false,
      couldNotComplete: null,
      observations: []
    },
    dispute: null,          // {raisedBy, text, at}
    offline: false
  };
  var S = clone(initial);

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ------------------------------------------------------------- plumbing */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function badge(prov, override) {
    var p = D.provenance[prov];
    var label = override || (p ? p.label : prov);
    return '<span class="badge badge--' + prov + '">' + esc(label) + '</span>';
  }
  function person(id) {
    for (var i = 0; i < D.people.length; i++) if (D.people[i].id === id) return D.people[i];
    return null;
  }
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.hidden = true; }, 3200);
  }

  /* ------------------------------------------------- derived scenario facts */

  // The evidence screen and everything downstream reads from one place, so a
  // failed check-in propagates instead of being contradicted two screens later.
  function checkinResult() {
    if (!S.checkin.started) return D.evidence.result;      // scripted default: VERIFIED
    return S.checkin.result || D.evidence.result;
  }
  function isDisputed() { return !!S.dispute; }
  function eventProvenance() {
    if (isDisputed()) return 'DISPUTED';
    return checkinResult() === 'UNVERIFIED' ? 'UNVERIFIED' : 'VERIFIED';
  }

  /* ------------------------------------------------------------- screens */

  var SCREENS = {};

  /* ============================== S-01 ============================== */
  SCREENS['S-01'] = {
    title: 'Family home',
    question: '“Does my parent need me?”',
    tier: 'Core · clickable',
    role: 'Family — Rohan, Toronto',
    url: 'care.example.in / family',
    nav: 'Home',
    device: 'desktop',
    guardrail: '<b>Guardrail</b> Never shows “all good” while a high-priority exception is open. No live parent activity, no parent location, no video.',
    render: function () {
      return heroBlock() + '<div class="grid2" style="margin-top:16px">' + todayCard() + '<div class="stack">' + timelineCard() + teamCard() + '</div></div>' +
        '<div class="note note--teal" style="margin-top:16px">' + heroFootnote() + '</div>';
    }
  };

  function heroBlock() {
    var st = S.hero;
    if (st === 'all_well') {
      var u = D.ui_strings.hero_all_well;
      return '<div class="hero hero--ok"><div class="hero__icon">✓</div><div>' +
        '<h2>' + esc(u.headline) + '</h2><p>' + esc(u.subline) + '</p><div class="meta">' + esc(u.meta) + '</div></div>' +
        '<div class="hero__cta"><button class="btn btn--sm btn--out" style="width:auto" data-go="S-05">Open the record</button></div></div>';
    }
    if (st === 'stale') {
      var s = D.ui_strings.hero_stale;
      return '<div class="hero hero--stale"><div class="hero__icon">?</div><div>' +
        '<h2>' + esc(s.headline) + '</h2><p>' + esc(s.subline) + '</p><div class="meta">' + esc(s.meta) + '</div></div></div>';
    }
    if (st === 'empty') {
      var e = D.ui_strings.hero_empty;
      return '<div class="hero hero--empty"><div class="hero__icon">○</div><div>' +
        '<h2>' + esc(e.headline) + '</h2><p>' + esc(e.subline) + '</p><div class="meta">' + esc(e.meta) + '</div></div></div>';
    }
    var a = D.ui_strings.hero_alert;
    var resolved = S.update.done;
    return '<div class="hero hero--alert"><div class="hero__icon">!</div><div>' +
      '<h2>' + esc(a.headline) + '</h2><p>' + esc(a.subline) + '</p>' +
      '<div class="meta">' + (resolved ? 'Raised 08:20 · resolved 08:55 · family notified' : esc(a.meta)) + '</div></div>' +
      '<div class="hero__cta"><button class="btn btn--amber" data-go="S-02">View</button></div></div>';
  }

  function heroFootnote() {
    if (S.hero === 'stale') return 'The stale state matters more than it looks: it stops the product lying by silence. Silence is never treated as success (PRD §3.4).';
    if (S.hero === 'all_well') return 'Yesterday and every day before it, this panel was green. It only speaks up when something is unresolved — exception-based visibility (PRD §3.7).';
    if (S.hero === 'empty') return 'Sarala was enrolled on 1 March. Nothing is claimed about a day the system has not observed.';
    return 'The family is the <strong>last</strong> step in the escalation path, never the first. By the time this card appears, a care manager and a caregiver are already on it.';
  }

  function todayCard() {
    var rows = D.today_care.map(function (r) {
      var status = r.status, prov = r.provenance;
      if (S.update.done && r.time === '08:00') { status = 'Confirmed — reported by Lakshmi'; prov = 'USER_REPORTED'; }
      if (r.time === '08:30' && checkinResult() === 'UNVERIFIED') { status = 'Check-in not verified — location unavailable'; prov = 'UNVERIFIED'; }
      var clickable = (r.time === '08:15' || r.time === '08:30' || r.time === '08:50' || r.time === '08:00');
      return '<div class="row' + (clickable ? ' row--click' : '') + '"' +
        (clickable ? ' data-go="S-02"' : '') + '>' +
        '<div class="row__t">' + esc(r.time) + '</div>' +
        '<div class="row__m"><strong>' + esc(r.task) + '</strong><small>' + esc(status) + '</small></div>' +
        badge(prov) + '</div>';
    }).join('');
    return '<div class="card"><div class="card__h">Today’s care · 31 March</div><div class="card__b card__b--flush"><div class="rows">' + rows + '</div></div></div>';
  }

  function timelineCard() {
    var items = D.record_entries.slice(0, 4).map(function (e) {
      return '<div class="row row--click" data-go="S-05">' +
        '<div class="row__m"><small>' + esc(e.display) + '</small><strong>' + esc(e.author) + '</strong>' +
        '<small>' + esc(e.text.slice(0, 62)) + (e.text.length > 62 ? '…' : '') + '</small></div>' +
        badge(e.provenance) + '</div>';
    }).join('');
    return '<div class="card"><div class="card__h">Care timeline</div><div class="card__b card__b--flush"><div class="rows">' + items + '</div>' +
      '<div style="padding:10px 16px 4px"><button class="linkish" data-go="S-05">Open the shared care record</button></div></div></div>';
  }

  function teamCard() {
    var a = person('USR-410'), l = person('USR-310');
    return '<div class="card"><div class="card__h">Care team on duty</div><div class="card__b" style="display:flex;flex-direction:column;gap:10px">' +
      '<div class="person"><div class="avatar">AM</div><div class="person__m"><strong>' + esc(a.name) + '</strong><small>Care manager · made the 08:15 call</small></div></div>' +
      '<div class="person"><div class="avatar">LD</div><div class="person__m"><strong>' + esc(l.name) + '</strong><small>Caregiver · ' + (S.update.done ? 'visit complete 08:50' : 'arrived 08:30') + '</small></div></div>' +
      '</div></div>';
  }

  /* ============================== S-02 ============================== */
  SCREENS['S-02'] = {
    title: 'Alert detail & coordination',
    question: '“Why is this here, and who is handling it?”',
    tier: 'Core · clickable',
    role: 'Family — Rohan, Toronto',
    url: 'care.example.in / alerts / A-2291',
    nav: 'Home',
    device: 'desktop',
    guardrail: '<b>Guardrail</b> The same six steps for every exception type. No diagnosis, no clinical recommendation. The family is the last step, never the first.',
    render: function () {
      var A = D.alert;
      var header = '<div style="background:var(--teal);color:#fff;border-radius:10px;padding:13px 18px;font-size:13px;letter-spacing:.08em;font-weight:600;margin-bottom:16px">' +
        esc(A.id) + ' · ' + esc(A.title.toUpperCase()) + ' · ' + esc(D.parent.name.toUpperCase()) + '</div>';

      var failed = checkinResult() === 'UNVERIFIED';
      var steps = '<div class="stepper">' + A.steps.map(function (s) {
        var cls = s.state === 'current' ? 'step step--current' : 'step';
        var mark = s.state === 'current' ? '●' : '✓';
        var name = s.name;
        if (failed && s.n === 4) { cls = 'step step--current'; mark = '!'; name = 'Presence not verified'; }
        return '<div class="' + cls + '"><div class="step__dot">' + mark + '</div>' +
          '<span class="step__n">' + esc(name) + '</span><span class="step__t">' + esc(s.time) + '</span></div>';
      }).join('') + '</div>';

      var log = A.log.map(function (l) {
        var prov = l.provenance, text = l.text;
        if (failed && l.time === '08:30') {
          prov = 'UNVERIFIED';
          text = 'Check-in recorded — not verified, location unavailable';
        }
        var clickable = (l.time === '08:30');
        return '<div class="row' + (clickable ? ' row--click' : '') + '"' + (clickable ? ' data-go="S-03"' : '') + '>' +
          '<div class="row__t">' + esc(l.time) + '</div>' +
          '<div class="row__m"><strong style="font-weight:500">' + esc(text) + '</strong><small>' + esc(l.actor) + '</small></div>' +
          badge(prov) + '</div>';
      }).join('');

      var elapsed = '<div class="note" style="margin-top:12px">Exception open for <strong>35 minutes</strong> · raised 08:20, resolved 08:55. Target for on-site resolution is 60 minutes (PRD §13).</div>';

      var l = person('USR-310');
      var side =
        '<div class="card"><div class="card__h">Assigned to</div><div class="card__b">' +
        '<div class="person"><div class="avatar">LD</div><div class="person__m"><strong>' + esc(l.name) + '</strong><small>Caregiver · accepted 08:27 · arrived 08:30</small></div></div>' +
        '<div class="btnrow" style="margin-top:12px">' +
        '<button class="btn btn--out" data-inert="Reassign">Reassign</button>' +
        '<button class="btn btn--out" data-inert="Escalate to doctor">Escalate to doctor</button>' +
        '<button class="btn btn--out" data-inert="Call the family">Call the family</button>' +
        '</div><p class="rail__note" style="color:var(--muted);margin-top:10px">Visible, non-functional — actions belong to the care manager, not the family.</p>' +
        '</div></div>' +
        '<div class="note ' + (failed ? 'note--amber' : 'note--green') + '" style="margin-top:16px">' +
        (failed
          ? '<strong>Resolved · family notified 08:55 · visit not verified.</strong><br>Presence could not be verified — the reason is on the record and Anjali sees it. The care outcome is still only a report.'
          : '<strong>Resolved · family notified 08:55.</strong><br>Presence verified. Care outcome reported. Two different claims on the same event.') +
        '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">' +
        '<button class="btn btn--sm btn--out" style="width:auto" data-go="S-03">View evidence</button>' +
        '<button class="btn btn--sm btn--out" style="width:auto" data-go="S-04">See the message the family got</button>' +
        '</div></div>';

      return header + steps +
        '<div class="grid2" style="margin-top:16px">' +
        '<div><div class="card"><div class="card__h">What happened</div><div class="card__b card__b--flush"><div class="rows">' + log + '</div></div></div>' + elapsed + '</div>' +
        '<div>' + side + '</div></div>';
    }
  };

  /* ============================== S-03 ============================== */
  SCREENS['S-03'] = {
    title: 'Evidence / audit detail',
    question: '“Why does the system believe this happened?”',
    tier: 'Core · the screen that answers “how do you know it’s true?”',
    role: 'Family — Rohan, Toronto',
    url: 'care.example.in / evidence / EVT-10482',
    nav: 'Records',
    device: 'desktop',
    guardrail: '<b>Guardrail</b> Read-only for ordinary users. A dispute creates a new event; it never edits or deletes the original. Nothing here is ever overwritten.',
    render: function () {
      var E = D.evidence, failed = checkinResult() === 'UNVERIFIED';

      var signals = E.signals.map(function (s) {
        var result = s.result, value = s.value;
        if (failed && s.signal === 'Location') { result = 'fail'; value = 'Unavailable — GPS accuracy worse than the 100 m floor'; }
        if (failed && s.signal === 'In-home token') { result = 'missing'; value = 'Not scanned'; }
        var label = { pass: 'Pass', missing: 'Missing', fail: 'Fail' }[result];
        return '<tr><td>' + esc(s.signal) + '</td><td class="num">' + esc(value) + '</td>' +
          '<td style="text-align:right"><span class="badge badge--' + result + '">' + label + '</span></td></tr>';
      }).join('');

      var head =
        '<div class="card"><div class="card__h">Event ' + esc(E.event_id) + ' · ' + esc(E.type) + '</div>' +
        '<div class="card__b" style="padding-bottom:6px;font-size:12.5px;color:var(--muted)">' +
        'Parent ' + esc(D.parent.name) + ' · Actor ' + esc(person(E.actor_id).name) + ' (authenticated, OTP) · Task ' + esc(E.task_id) +
        ' · Result ' + badge(eventProvenance(), failed ? 'Not verified' : (isDisputed() ? 'Disputed' : 'Verified presence')) + '</div>' +
        '<div class="card__b card__b--flush"><table class="tbl"><thead><tr><th>Signal</th><th>Value</th><th style="text-align:right">Result</th></tr></thead>' +
        '<tbody>' + signals + '</tbody></table></div></div>';

      var proves = '<div class="proves" style="margin-top:16px"><h4>What this proves</h4>' +
        (failed
          ? 'The check-in could not be verified — location was unavailable. The visit still happened as far as the record knows, but it is stored as <strong>not verified</strong>, with the reason, and the care manager sees it. We do not call it a verified visit because the verification did not succeed.'
          : '<strong>Lakshmi’s phone was inside the home at 08:30.</strong> That is evidence of <strong>presence</strong>. The dose being given is <strong>her report</strong>, not a measurement. No product can prove ingestion — not even a dispenser, which proves only that a compartment opened.') +
        '</div>';

      var corr = D.evidence.corroboration;
      var side =
        '<div class="card"><div class="card__h">Independent corroboration</div><div class="card__b">' +
        '<div style="display:flex;gap:12px;align-items:flex-start"><div style="flex:1;font-size:12.5px"><strong>' + esc(corr.source) + '</strong><br>' + esc(corr.text) + '</div>' +
        '<span class="badge badge--pass">Checked 30 Mar</span></div>' +
        '<p class="rail__note" style="color:var(--muted)">' + esc(corr.detail) + '</p>' +
        '<p class="rail__note" style="color:var(--muted)"><strong>The one signal Lakshmi’s phone did not generate.</strong> Everything above comes from a single device in a single pocket; this does not.</p>' +
        '</div></div>' +

        '<div class="card" style="margin-top:16px"><div class="card__h">Amendment history</div><div class="card__b card__b--flush"><div class="rows">' +
        amendmentRows() + '</div>' +
        '<p class="rail__note" style="color:var(--muted);padding:8px 16px 4px"><strong>No edits.</strong> Records are append-only; corrections appear as amendments.</p></div></div>' +

        '<div class="card" style="margin-top:16px"><div class="card__h">If you disagree</div><div class="card__b"><div class="btnrow">' +
        '<button class="btn btn--out" id="disputeBtn"' + (isDisputed() ? ' disabled' : '') + '>' + (isDisputed() ? 'Dispute raised · under review' : 'Raise a dispute') + '</button>' +
        '<button class="btn btn--out" data-inert="Request review">Request review</button>' +
        '</div><p class="rail__note" style="color:var(--muted)">A dispute never deletes the original. Both versions stay, marked Disputed, reviewed within 24 hours.</p></div></div>';

      return '<div class="grid2">' + '<div>' + head + proves + '</div>' + '<div>' + side + '</div></div>';
    }
  };

  function amendmentRows() {
    var rows = D.evidence.amendments.map(function (a) {
      return '<div class="row"><div class="row__t">' + esc(a.time) + '</div><div class="row__m"><strong style="font-weight:500">' + esc(a.text) + '</strong></div>' +
        badge(a.type === 'system' ? 'SYSTEM_GENERATED' : 'USER_REPORTED') + '</div>';
    });
    if (S.dispute) {
      rows.push('<div class="row"><div class="row__t">' + esc(S.dispute.at) + '</div><div class="row__m"><strong style="font-weight:500">Dispute raised by ' +
        esc(S.dispute.raisedBy) + ' — “' + esc(S.dispute.text) + '”</strong><small>Original record preserved · review due within 24 hours</small></div>' +
        badge('DISPUTED') + '</div>');
    }
    return rows.join('');
  }

  /* ============================== S-04 ============================== */
  SCREENS['S-04'] = {
    title: 'Family notification',
    question: '“What changed?”',
    tier: 'Core · clickable',
    role: 'Family — Rohan, Toronto',
    url: 'care.example.in / updates',
    nav: 'Home',
    device: 'desktop',
    guardrail: '<b>Guardrail</b> The notification must never overstate certainty, and never arrives while the problem is still open.',
    render: function () {
      var N = D.notification, failed = checkinResult() === 'UNVERIFIED';
      var body = failed
        ? 'Lakshmi visited at 08:50, gave the dose, and reports Sarala is well. <strong>Her arrival could not be verified</strong> — location was unavailable — and the dose itself is her report. Anjali is reviewing the visit.'
        : 'Lakshmi visited at 08:50, gave the dose, and reports Sarala is well. Her arrival was <strong>verified</strong>; the dose itself is <strong>her report</strong>.';

      var card =
        '<div class="card" style="max-width:640px;margin:0 auto"><div class="card__b" style="padding:24px 26px">' +
        '<div style="font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);font-weight:600">Update · 08:55</div>' +
        '<h2 style="font-family:\'Source Serif 4\',Georgia,serif;font-size:23px;color:var(--green);margin-top:6px">' + esc(N.headline) + '</h2>' +
        '<p style="font-size:14px;margin:10px 0 0;line-height:1.6">' + body + '</p>' +
        '<p style="font-weight:600;margin:14px 0 0">' + esc(N.action_line) + '</p>' +
        '<div style="display:flex;gap:8px;margin-top:16px"><button class="btn btn--teal" style="width:auto" data-go="S-03">View evidence</button>' +
        '<button class="btn btn--out" style="width:auto" data-go="S-01">Back to home</button></div>' +
        '</div></div>';

      var didnt = ['Call the parent, get no answer, call again', 'Call the caregiver and wait for a reply', 'Call the sibling in Pune to go and check']
        .map(function (t) { return '<div>' + esc(t) + '</div>'; }).join('') +
        '<div style="background:var(--green-bg);font-weight:600;color:#255141">Five calls became one message.</div>';

      return card +
        '<div class="note" style="max-width:640px;margin:14px auto 0">Even the payoff message separates the two claims. This is where a tester either starts trusting the product or does not.</div>' +
        '<div class="card" style="max-width:640px;margin:16px auto 0"><div class="card__h">What the family did not have to do</div><div class="card__b"><div class="list">' + didnt + '</div></div></div>';
    }
  };

  /* ============================== S-05 ============================== */
  SCREENS['S-05'] = {
    title: 'Shared care record',
    question: '“What has actually been happening?”',
    tier: 'Full · clickable',
    role: 'Family — Rohan, Toronto',
    url: 'care.example.in / record',
    nav: 'Records',
    device: 'desktop',
    guardrail: 'The knee-pain entry is the only one nobody was looking for. It is what a persistent record buys you — and it is mixed authorship: caregiver, doctor, pharmacy, parent.',
    render: function () {
      var tabs = [
        ['medication', 'Medication'], ['visits', 'Visits'], ['doctor', 'Doctor notes'],
        ['observations', 'Observations'], ['all', 'Everything']
      ].map(function (t) {
        return '<button class="tab" data-tab="' + t[0] + '" aria-selected="' + (S.recordTab === t[0]) + '">' + t[1] + '</button>';
      }).join('');

      var map = {
        medication: ['medication', 'care_outcome', 'prescription'],
        visits: ['visit', 'check_in'],
        doctor: ['consult', 'report'],
        observations: ['observation', 'readback'],
        all: null
      };
      var want = map[S.recordTab];
      var entries = D.record_entries.filter(function (e) { return !want || want.indexOf(e.type) > -1; });

      var list = entries.length ? entries.map(function (e) {
        var prov = e.provenance;
        if (e.id === 'EVT-10481' && checkinResult() === 'UNVERIFIED') prov = 'UNVERIFIED';
        if (S.dispute && e.id === 'EVT-10482') prov = 'DISPUTED';
        return '<div class="row"><div class="row__t" style="width:64px">' + esc(e.display.replace(' ', '<br>')) + '</div>' +
          '<div class="row__m"><strong>' + esc(e.author) + '</strong><small>' + esc(e.text) + '</small>' +
          (e.flagged ? '<small style="color:var(--amber);font-weight:600">Flagged for the doctor · second time this month</small>' : '') +
          (S.dispute && e.id === 'EVT-10482' ? '<small style="color:var(--red)">Disputed — both records preserved, review within 24 hours</small>' : '') +
          '</div>' + badge(prov) + '</div>';
      }).join('') : '<div class="row"><div class="row__m"><small>No entries of this type in the last 14 days.</small></div></div>';

      var strip = D.confirmation_history_14_days.map(function (d, i) {
        return '<button class="strip__d" data-status="' + d.status + '" data-day="' + i + '" aria-pressed="' + (S.stripDay === i) + '" title="' + esc(d.date) + '"></button>';
      }).join('');
      var sel = S.stripDay != null ? D.confirmation_history_14_days[S.stripDay] : null;

      var access = D.access_table.map(function (a) {
        return '<tr><td>' + esc(a.party) + '</td><td>' + esc(a.sees) + '</td><td style="text-align:right">' +
          '<span class="badge badge--' + (a.status === 'granted' ? 'pass' : 'fail') + '">' + (a.status === 'granted' ? 'Granted' : 'Revoked') + '</span></td></tr>';
      }).join('');

      return '<div class="tabs">' + tabs + '</div><div class="grid2">' +
        '<div class="stack">' +
        '<div class="card"><div class="card__h">Confirmation history · last 14 days</div><div class="card__b">' +
        '<div class="strip">' + strip + '</div>' +
        '<p style="font-size:12.5px;margin:12px 0 0">' + esc(D.confirmation_summary) + '</p>' +
        (sel ? '<div class="note" style="margin-top:10px"><strong>' + esc(sel.date) + '</strong> · ' +
          (sel.status === 'confirmed' ? 'Confirmed on the check-in call' : 'Needed a caregiver visit') +
          (sel.note ? ' — ' + esc(sel.note) : '') + '</div>' : '<p class="rail__note" style="color:var(--muted)">Click a day.</p>') +
        '</div></div>' +
        '<div class="card"><div class="card__h">Entries</div><div class="card__b card__b--flush"><div class="rows">' + list + '</div></div></div>' +
        '</div>' +
        '<div class="stack">' +
        '<div class="card"><div class="card__h">Who can see this</div><div class="card__b card__b--flush"><table class="tbl"><tbody>' + access + '</tbody></table></div></div>' +
        '<div class="card"><div class="card__h" style="color:var(--amber)">Sarala’s control</div><div class="card__b" style="font-size:12.5px;color:var(--muted)">' +
        'She hears a readback of this record once a week and can dispute any entry, change the call time, or revoke any party’s access — by speaking to Anjali, not through an app.' +
        '<div style="margin-top:10px"><button class="linkish" data-go="S-10">See consent & access</button></div></div></div>' +
        '</div></div>';
    }
  };

  /* ============================== S-06 ============================== */
  SCREENS['S-06'] = {
    title: 'Caregiver task list',
    question: '“Where do I need to be, and what is urgent?”',
    tier: 'Full · clickable · mobile',
    role: 'Caregiver — Lakshmi, Kochi',
    url: 'care.example.in / tasks',
    nav: null,
    device: 'phone',
    guardrail: 'The caregiver’s happy path is one tap. Nothing requires typing (PRD §3.6).',
    render: function () {
      var tasks = D.caregiver_tasks_today.map(function (t) {
        if (t.urgent) {
          var done = S.update.done;
          return '<div class="card" style="border-color:var(--amber-line);background:var(--amber-bg)"><div class="card__b">' +
            '<div style="font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--amber);font-weight:700">' +
            (done ? 'Completed · 08:50' : 'Urgent · unconfirmed dose') + '</div>' +
            '<strong style="display:block;font-size:15px;margin-top:5px">' + esc(t.parent) + '</strong>' +
            '<div style="font-size:12px;color:#7A4E12">' + esc(t.area) + ' · ' + esc(t.distance) + '</div>' +
            '<div style="font-size:12px;color:#7A4E12">' + esc(t.reason) + '</div>' +
            '<button class="btn btn--amber" style="width:100%;margin-top:12px" data-go="' + (done ? 'S-08' : 'S-07') + '">' +
            (done ? 'View what you recorded' : 'Start check-in') + '</button>' +
            '</div></div>';
        }
        return '<div class="card"><div class="card__b">' +
          '<strong style="display:block;font-size:14px">' + esc(t.parent) + '</strong>' +
          '<div style="font-size:12px;color:var(--muted)">' + esc(t.area) + ' · ' + esc(t.window) + '</div>' +
          '<span class="badge badge--plain" style="margin-top:8px;display:inline-block">Scheduled</span>' +
          '</div></div>';
      }).join('');

      var offline = S.offline
        ? '<div class="note note--amber">Offline — saved on your phone, will sync. Both your device time and the server time are recorded, and any divergence over 5 minutes is flagged.</div>'
        : '<div class="note">Offline? Visits save on the phone and sync later. Both device time and server time are recorded.</div>';

      return phone('Today · 3 homes',
        tasks + offline +
        '<button class="linkish" style="align-self:flex-start" id="offlineToggle">' + (S.offline ? 'Back online' : 'Simulate going offline') + '</button>',
        '<h3>What the caregiver sees</h3>' +
        '<p>Three homes today. The urgent task is pinned, reachable without scrolling, one tap to open. States: pending · urgent · all done · offline.</p>' +
        '<p>Lakshmi is assigned this task at 08:25 — within 5 minutes of the exception — and accepts at 08:27, inside the 10-minute acceptance SLA.</p>' +
        '<p><strong>Try it:</strong> tap <em>Start check-in</em> to run the verification, then record the outcome. What you do here changes what the family sees on S-01, S-03 and S-04.</p>');
    }
  };

  /* ============================== S-07 ============================== */
  SCREENS['S-07'] = {
    title: 'Verified check-in',
    question: '“Can the system tell I am actually here?”',
    tier: 'Full · clickable · mobile',
    role: 'Caregiver — Lakshmi, Kochi',
    url: 'care.example.in / tasks / TASK-3301',
    nav: null,
    device: 'phone',
    guardrail: '<b>Whose location this is</b> The caregiver’s, at check-in and check-out only. Never continuous, never between visits, never the parent’s.',
    render: function () {
      var task = D.caregiver_tasks_today[0];
      var head = '<div class="card"><div class="card__b">' +
        '<div style="font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-weight:700">' + esc(task.id) + '</div>' +
        '<strong style="display:block;font-size:15px;margin-top:4px">Unconfirmed morning dose</strong>' +
        '<div style="font-size:12px;color:var(--muted)">Registered address · window ' + esc(task.window) + '</div></div></div>';

      var body;
      if (!S.checkin.started) {
        body = '<div class="card"><div class="card__b">' +
          '<div class="card__h" style="padding:0 0 8px">Before you check in</div>' +
          '<p style="font-size:12.5px;color:var(--muted);margin:0">' + esc(D.ui_strings.privacy_line_caregiver) + '</p>' +
          '<label style="display:flex;gap:8px;align-items:flex-start;margin-top:12px;font-size:12px;color:var(--muted)">' +
          '<input type="checkbox" id="gpsToggle"' + (S.checkin.gpsAvailable ? '' : ' checked') + ' style="margin-top:2px">' +
          '<span>Simulate <strong>GPS unavailable</strong> — to see what the product does when verification fails</span></label>' +
          '</div></div>' +
          '<button class="btn btn--teal" id="doCheckin" style="padding:15px">Check in</button>';
      } else {
        var ok = S.checkin.result === 'VERIFIED';
        var sig = [
          ['Location', ok ? '34 m from address' : 'Unavailable', ok ? 'pass' : 'fail'],
          ['Task & time window', 'TASK-3301 · 08:25–09:25', 'pass'],
          ['Device / server time', '08:30:14 · divergence 2s', 'pass'],
          ['In-home QR token', ok ? 'Scanned 08:30:22' : 'Not scanned', ok ? 'pass' : 'missing'],
          ['Parent acknowledgement', 'Not obtained', 'optional']
        ].map(function (r) {
          return '<div class="row"><div class="row__m"><strong style="font-weight:500">' + r[0] + '</strong><small>' + r[1] + '</small></div>' +
            '<span class="badge badge--' + r[2] + '">' + ({ pass: 'Pass', fail: 'Fail', missing: 'Missing', optional: 'Optional' })[r[2]] + '</span></div>';
        }).join('');

        body = '<div class="card"><div class="card__h">Verification</div><div class="card__b card__b--flush"><div class="rows">' + sig + '</div></div></div>' +
          (ok
            ? '<div class="note note--green"><strong>' + esc(D.ui_strings.checkin_verified) + '</strong><br>This is evidence of presence. It says nothing about the care itself.</div>'
            : '<div class="note note--amber"><strong>Not verified — location unavailable.</strong><br>' + esc(D.ui_strings.checkin_failed) + '</div>') +
          '<button class="btn btn--teal" data-go="S-08" style="padding:14px">' + (ok ? 'Start visit' : 'Cannot verify — record anyway') + '</button>' +
          '<button class="linkish" style="align-self:flex-start" id="redoCheckin">Run the check-in again</button>';
      }

      return phone('Check in · Sarala Menon', head + body,
        '<h3>The forgery we accept, and admit</h3>' +
        '<p>A printed QR sticker can be photographed and scanned from outside the gate. The token raises the effort required; it does not make fraud impossible. That is precisely why the pharmacy refill check on S-03 exists.</p>' +
        '<h3 style="margin-top:18px">Fail loudly</h3>' +
        '<p>Tick the GPS box and run it again. The visit still proceeds — but the record says <em>not verified</em>, with the reason, and it stays that way on the family’s evidence screen and in their notification. Silence is never treated as success.</p>');
    }
  };

  /* ============================== S-08 ============================== */
  SCREENS['S-08'] = {
    title: 'Care update',
    question: '“How do I report what happened, without typing?”',
    tier: 'Full · clickable · mobile',
    role: 'Caregiver — Lakshmi, Kochi',
    url: 'care.example.in / tasks / TASK-3301 / update',
    nav: null,
    device: 'phone',
    guardrail: 'Saved as <b>reported by Lakshmi</b>, never as verified. Task completion is not care verification.',
    render: function () {
      var F = D.care_update_form;
      var head = '<div class="card"><div class="card__b">' +
        '<div class="card__h" style="padding:0 0 4px">The task</div>' +
        '<strong style="font-size:14px">Morning dose · unconfirmed since 08:20</strong></div></div>';

      var chips = F.observation_chips.map(function (c) {
        return '<button class="chip" data-chip="' + esc(c) + '" aria-pressed="' + (S.update.observations.indexOf(c) > -1) + '">' + esc(c) + '</button>';
      }).join('');

      var form = '<button class="btn btn--green" id="confirmDose">' + esc(F.primary_action) + '</button>' +
        '<button class="btn btn--out" id="cannotComplete" style="padding:13px">' + esc(F.secondary_action) + '</button>' +
        '<div class="card"><div class="card__h">Add an observation (optional)</div><div class="card__b">' +
        '<div class="chips">' + chips + '</div>' +
        '<button class="btn btn--out" style="margin-top:10px" data-inert="Voice note">● Record a voice note</button>' +
        '<p class="rail__note" style="color:var(--muted)">Nothing here requires typing.</p></div></div>';

      var done = '<div class="note note--green"><strong>' + esc(F.confirmation_text) + '</strong><br>08:55 · you do not need to message them separately.' +
        (S.update.observations.length ? '<br>Observations recorded: ' + esc(S.update.observations.join(', ')) : '') +
        '</div>' +
        '<div class="card"><div class="card__b" style="font-size:12.5px;color:var(--muted)">Saved as <strong>reported by Lakshmi</strong> · USER-REPORTED. ' +
        'Your check-in was ' + (checkinResult() === 'VERIFIED' ? 'verified presence' : 'recorded but <strong>not verified</strong>') + '. Two claims, two badges.</div></div>' +
        '<button class="btn btn--out" data-go="S-04">See what the family received</button>' +
        '<button class="linkish" style="align-self:flex-start" id="undoUpdate">Record it again</button>';

      var cnc = S.update.couldNotComplete
        ? '<div class="note note--amber"><strong>Recorded: could not complete — ' + esc(S.update.couldNotComplete) + '</strong><br>' +
          'The task stays open. The exception is not closed, and the care manager sees it. An exception cannot be raised and closed by the same person.</div>' +
          '<button class="linkish" style="align-self:flex-start" id="undoUpdate">Start over</button>'
        : '';

      return phone('Care update · 08:50',
        head + (S.update.done ? done : (S.update.couldNotComplete ? cnc : form)),
        '<h3>One tap, then done</h3>' +
        '<p>One large primary button. Reasons behind the secondary. Observations by quick-pick chip or voice note — voice is easiest for Lakshmi, who visits four homes a day.</p>' +
        '<p><strong>What the tap is worth:</strong> it is a report, always. The system verified that a phone was in the home. It did not watch anyone swallow anything, and the record never pretends otherwise.</p>' +
        '<p>Try “Could not complete” too — the exception stays open rather than being quietly closed.</p>');
    }
  };

  /* ============================== S-09 ============================== */
  SCREENS['S-09'] = {
    title: 'Care manager console',
    question: '“What needs a person, right now?”',
    tier: 'Static · wireframe only',
    role: 'Care manager — Anjali',
    url: 'care.example.in / console',
    nav: 'Home',
    device: 'desktop',
    isStatic: true,
    guardrail: 'Caseload is the number the whole margin depends on — below about 42 families per care manager, contribution turns negative.',
    render: function () {
      var C = D.console;
      var metrics = [
        [C.open_exceptions, 'Open exceptions'], [C.unverified_visits, 'Unverified visits'],
        [C.disputes_in_review, 'Disputes in review'], [C.caseload, 'Families in caseload (target ' + C.caseload_target + ')']
      ].map(function (m) { return '<div class="metric"><b>' + m[0] + '</b><span>' + m[1] + '</span></div>'; }).join('');

      var queue = C.exception_queue.map(function (q) {
        return '<tr><td><strong>' + esc(q.id) + '</strong></td><td>' + esc(q.parent) + '</td><td class="num">' + esc(q.raised) + '</td>' +
          '<td>' + esc(q.assigned) + '</td><td style="text-align:right">' + badge(q.state, q.status) + '</td></tr>';
      }).join('');

      var audits = C.spot_audit_queue.map(function (a) {
        return '<div class="row"><div class="row__m"><strong style="font-weight:500">' + esc(a.parent) + '</strong><small>' + esc(a.check) + '</small></div>' +
          '<span class="badge badge--plain" data-wired="no">Call</span></div>';
      }).join('');

      var flags = C.anomaly_flags.map(function (f) {
        return '<div class="row"><div class="row__m"><strong style="font-weight:500">' + esc(f.flag) + '</strong><small>' + esc(f.caregiver === '—' ? 'Pattern check' : f.caregiver) + ' · ' + esc(f.date) + '</small></div>' +
          '<span class="badge badge--' + (f.severity === 'review' ? 'UNVERIFIED' : 'plain') + '">' + (f.severity === 'review' ? 'Review' : 'Watch') + '</span></div>';
      }).join('');

      return staticMark() + '<div class="metrics">' + metrics + '</div>' +
        '<div class="card" style="margin-top:16px"><div class="card__h">Exception queue</div><div class="card__b card__b--flush">' +
        '<table class="tbl"><thead><tr><th>Alert</th><th>Parent</th><th>Raised</th><th>Assigned</th><th style="text-align:right">Status</th></tr></thead><tbody>' + queue + '</tbody></table></div></div>' +
        '<div class="grid2 grid2--even" style="margin-top:16px">' +
        '<div class="card"><div class="card__h">Spot audit queue · 5% of logged visits</div><div class="card__b card__b--flush"><div class="rows">' + audits + '</div></div></div>' +
        '<div class="card"><div class="card__h">Anomaly flags</div><div class="card__b card__b--flush"><div class="rows">' + flags + '</div></div></div>' +
        '</div>';
    }
  };

  /* ============================== S-10 ============================== */
  SCREENS['S-10'] = {
    title: 'Consent & access',
    question: '“Would your mother agree to this?”',
    tier: 'Static · wireframe only',
    role: 'Family — Rohan, Toronto',
    url: 'care.example.in / consent',
    nav: 'Care team',
    device: 'desktop',
    isStatic: true,
    guardrail: 'Read access is audited as well as writes — who <b>looked</b> at the record is as sensitive as who wrote it.',
    render: function () {
      var never = D.consent.never_recorded.map(function (t) {
        return '<div style="background:#fff;border:1px solid var(--amber-line);border-radius:7px;padding:10px 13px;font-size:12.5px">✕ &nbsp;' + esc(t) + '</div>';
      }).join('');
      var rec = D.consent.recorded.map(function (t) { return '<div>' + esc(t) + '</div>'; }).join('');
      var access = D.access_table.map(function (a) {
        return '<tr><td>' + esc(a.party) + '</td><td>' + esc(a.sees) + '</td><td style="text-align:right">' +
          '<span class="badge badge--' + (a.status === 'granted' ? 'pass' : 'fail') + '">' + (a.status === 'granted' ? 'Granted' : 'Revoked') + '</span></td></tr>';
      }).join('');
      var lc = D.consent.last_change;

      return staticMark() + '<div class="grid2 grid2--even">' +
        '<div class="stack">' +
        '<div class="card" style="border-color:var(--amber-line);background:var(--amber-bg)"><div class="card__h" style="color:var(--amber)">What is never recorded</div>' +
        '<div class="card__b"><div style="display:flex;flex-direction:column;gap:7px">' + never + '</div></div></div>' +
        '<div class="card"><div class="card__h">What is recorded</div><div class="card__b"><div class="list">' + rec + '</div></div></div>' +
        '</div>' +
        '<div class="stack">' +
        '<div class="card"><div class="card__h">Access</div><div class="card__b card__b--flush">' +
        '<table class="tbl"><thead><tr><th>Party</th><th>Sees</th><th style="text-align:right">Status</th></tr></thead><tbody>' + access + '</tbody></table></div></div>' +
        '<div class="card"><div class="card__h" style="color:var(--amber)">Who controls this</div><div class="card__b">' +
        '<strong style="font-size:15px">Sarala.</strong>' +
        '<p style="font-size:12.5px;color:var(--muted);margin:6px 0 0">' + esc(D.consent.parent_controls.join(' · ')) + '. Changes are made by speaking to Anjali — not through an app, because she does not have one.</p>' +
        '<p class="rail__note" style="color:var(--muted)">Last change: ' + esc(lc.date) + ', by ' + esc(lc.by) + ', via care manager Anjali — ' + esc(lc.change) + '.</p>' +
        '</div></div>' +
        '</div></div>';
    }
  };

  /* ============================== S-11 ============================== */
  SCREENS['S-11'] = {
    title: 'Plan & billing',
    question: '“Would you pay ₹1,499 a month for this?”',
    tier: 'Static · wireframe only',
    role: 'Family — Rohan, Toronto',
    url: 'care.example.in / plan',
    nav: 'Home',
    device: 'desktop',
    isStatic: true,
    guardrail: 'Built so the willingness-to-pay question can be asked against a real number instead of a hypothetical.',
    render: function () {
      var P = D.plan;
      var inc = P.included.map(function (t) { return '<div>' + esc(t) + '</div>'; }).join('');
      var nin = P.not_included.map(function (t) { return '<div>' + esc(t) + '</div>'; }).join('');
      var cmp = P.market_comparison.map(function (m) {
        var mine = m.provider === 'This plan';
        return '<tr><td' + (mine ? ' style="font-weight:600"' : '') + '>' + esc(m.provider) + '</td>' +
          '<td style="text-align:right' + (mine ? ';font-weight:600' : '') + '">' + esc(m.range) + '</td></tr>';
      }).join('');

      return staticMark() + '<div class="grid2 grid2--even">' +
        '<div class="card" style="border-color:#E0A458;border-width:2px"><div class="card__h" style="color:var(--amber)">' + esc(P.name) + '</div><div class="card__b">' +
        '<div class="price">₹' + P.price_monthly_inr.toLocaleString('en-IN') + '<small> / month</small></div>' +
        '<p style="font-size:12px;color:var(--muted);margin:4px 0 14px">per parent · ' + esc(P.billing.toLowerCase()) + '</p>' +
        '<div class="list">' + inc + '</div>' +
        '<button class="btn btn--amber" style="width:100%;margin-top:14px" data-wired="no" data-inert="Start free trial">Start free for ' + P.trial_days + ' days</button>' +
        '</div></div>' +
        '<div class="stack">' +
        '<div class="card"><div class="card__h">What is not included</div><div class="card__b"><div class="list">' + nin + '</div>' +
        '<p class="rail__note" style="color:var(--muted)">We coordinate care. We do not sell it.</p></div></div>' +
        '<div class="card"><div class="card__h">How this compares</div><div class="card__b card__b--flush"><table class="tbl"><tbody>' + cmp + '</tbody></table>' +
        '<p class="rail__note" style="color:var(--muted);padding:4px 16px 8px">Published plans, mid-market positioning.</p></div></div>' +
        '</div></div>';
    }
  };

  /* --------------------------------------------------------- frame helpers */

  function staticMark() {
    return '<div class="staticmark"><i></i> Static wireframe — presented, not wired (PRD §11)</div>';
  }

  function phone(barTitle, body, aside) {
    return '<div class="phonewrap"><div class="phone"><div class="phone__screen">' +
      '<div class="phone__status"><span>9:41</span><span>▂▄▆ ▮</span></div>' +
      '<div class="phone__bar">' + esc(barTitle).toUpperCase() + '</div>' +
      '<div class="phone__body">' + body + '</div>' +
      '</div></div><div class="phoneside">' + aside + '</div></div>';
  }

  function desktopFrame(meta, inner) {
    var navItems = ['Home', 'Timeline', 'Care team', 'Records'].map(function (n) {
      return '<button data-nav="' + n + '" aria-current="' + (meta.nav === n) + '">' + n + '</button>';
    }).join('');
    return '<div class="browser">' +
      '<div class="browser__bar"><div class="browser__dots"><i></i><i></i><i></i></div><div class="browser__url">' + esc(meta.url) + '</div></div>' +
      '<div class="appbar"><span class="appbar__logo">CARE COORDINATION</span><nav class="appbar__nav">' + navItems + '</nav>' +
      '<span class="appbar__me">' + (meta.role.indexOf('Anjali') > -1 ? 'AM' : 'RM') + '</span></div>' +
      '<div class="screen">' + inner + '</div></div>';
  }

  /* -------------------------------------------------------------- render */

  var ORDER = [
    ['Core — build these first', ['S-01', 'S-02', 'S-03', 'S-04']],
    ['Full — the caregiver flow', ['S-05', 'S-06', 'S-07', 'S-08']],
    ['Static wireframes', ['S-09', 'S-10', 'S-11']]
  ];

  function buildNav() {
    var html = ORDER.map(function (g) {
      return '<div class="rail__group">' + g[0] + '</div>' + g[1].map(function (id) {
        var m = SCREENS[id];
        return '<button class="navitem' + (m.isStatic ? ' is-static' : '') + '" data-go="' + id + '" aria-current="' + (S.screen === id) + '">' +
          '<b>' + id + '</b><span>' + esc(m.title) + '</span><span class="dot"></span></button>';
      }).join('');
    }).join('');
    $('#screenNav').innerHTML = html;
  }

  function render() {
    var m = SCREENS[S.screen];
    buildNav();
    $('#screenId').textContent = S.screen + ' · ' + m.title.toUpperCase() + ' · ' + m.tier.split(' · ')[0].toUpperCase();
    $('#screenQ').textContent = m.question;
    $('#tierChip').textContent = m.tier + ' · ' + m.role;
    $('#guardrail').innerHTML = m.guardrail;
    $('#stateBlock').hidden = S.screen !== 'S-01';
    $('#heroNote').textContent = {
      alert: 'Amber hero. The one state the whole product exists for.',
      all_well: 'Green hero. Quiet by default.',
      stale: 'Grey hero. No update since yesterday — we are checking.',
      empty: 'Before the first check-in call.'
    }[S.hero];
    $$('#heroSeg button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.state === S.hero); });
    $('#clock').textContent = clockFor(S.screen);

    var inner = m.render();
    $('#stageBody').innerHTML = m.device === 'phone' ? inner : desktopFrame(m, inner);
    $('#stageBody').className = 'stage__body' + (m.isStatic ? ' is-static' : '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function clockFor(id) {
    return { 'S-01': S.hero === 'alert' ? '08:20' : '09:24', 'S-02': '08:55', 'S-03': '08:30', 'S-04': '08:55', 'S-05': '09:24', 'S-06': '08:25', 'S-07': '08:30', 'S-08': '08:50' }[id] || '09:24';
  }

  /* -------------------------------------------------------------- events */

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-go],[data-inert],[data-tab],[data-chip],[data-day],[data-nav],[data-close]');

    if (ev.target.closest('#legendBtn')) { openLegend(); return; }
    if (ev.target.closest('#resetBtn')) { S = clone(initial); render(); toast('Prototype reset to 08:20, exception open.'); return; }
    if (ev.target.closest('#disputeBtn')) { openDispute(); return; }
    if (ev.target.closest('#doCheckin')) { runCheckin(); return; }
    if (ev.target.closest('#redoCheckin')) { S.checkin.started = false; S.checkin.result = null; render(); return; }
    if (ev.target.closest('#confirmDose')) {
      S.update.done = true; S.update.couldNotComplete = null; render();
      toast('Recorded as USER-REPORTED. The family has been told.'); return;
    }
    if (ev.target.closest('#cannotComplete')) { openReasons(); return; }
    if (ev.target.closest('#undoUpdate')) { S.update = clone(initial.update); render(); return; }
    if (ev.target.closest('#offlineToggle')) { S.offline = !S.offline; render(); return; }
    if (ev.target.closest('#gpsToggle')) { S.checkin.gpsAvailable = !ev.target.checked; return; }
    if (ev.target.closest('.sheet') && !ev.target.closest('.sheet__panel')) { closeSheets(); return; }

    if (!t) return;

    if (t.dataset.close !== undefined) { closeSheets(); return; }
    if (t.dataset.go) { S.screen = t.dataset.go; render(); return; }
    if (t.dataset.tab) { S.recordTab = t.dataset.tab; render(); return; }
    if (t.dataset.day) { S.stripDay = (S.stripDay === +t.dataset.day) ? null : +t.dataset.day; render(); return; }
    if (t.dataset.chip) {
      var i = S.update.observations.indexOf(t.dataset.chip);
      if (i > -1) S.update.observations.splice(i, 1); else S.update.observations.push(t.dataset.chip);
      render(); return;
    }
    if (t.dataset.nav) { toast('Nav is shown for context. This prototype wires the screens in the left index.'); return; }
    if (t.dataset.inert) { toast('“' + t.dataset.inert + '” is visible but non-functional — it belongs to a role this prototype does not simulate.'); return; }
  });

  $('#heroSeg').addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-state]');
    if (!b) return;
    S.hero = b.dataset.state;
    render();
  });

  document.addEventListener('change', function (ev) {
    if (ev.target.id === 'gpsToggle') S.checkin.gpsAvailable = !ev.target.checked;
  });

  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeSheets(); });

  /* --------------------------------------------------------------- sheets */

  function closeSheets() { $('#legendSheet').hidden = true; $('#modal').hidden = true; }

  function openLegend() {
    var rows = Object.keys(D.provenance).map(function (k) {
      var meaning = {
        VERIFIED: ['The defined verification mechanism succeeded', 'Caregiver check-in inside the geofence, correct task, timestamp'],
        USER_REPORTED: ['Someone said so; nothing independent', 'Lakshmi records “dose given”'],
        PROVIDER_RECORDED: ['Entered by an authenticated provider', 'Dr Rao’s consultation note'],
        SYSTEM_GENERATED: ['Deterministic system logic', '“Dose unconfirmed at 08:20” — with the rule that fired'],
        UNVERIFIED: ['Expected evidence missing or failed', 'GPS unavailable at check-in'],
        DISPUTED: ['Two parties disagree', 'Caregiver says given, parent says not']
      }[k];
      return '<div class="legendrow">' + badge(k) + '<p><b>' + meaning[0] + '</b><br>' + meaning[1] + '</p></div>';
    }).join('');
    $('#legendRows').innerHTML = rows;
    $('#legendSheet').hidden = false;
  }

  function openDispute() {
    $('#modalPanel').innerHTML =
      '<button class="sheet__x" data-close>×</button>' +
      '<h2>Raise a dispute</h2>' +
      '<p class="sheet__lede">Nothing is deleted or overwritten. A dispute is a new event attached to EVT-10482. Both versions stay visible, marked Disputed, and a care manager reviews within 24 hours.</p>' +
      '<div class="chips" id="disputeReasons">' +
      ['Nobody came that morning', 'The dose was not given', 'The time is wrong', 'Something else']
        .map(function (r) { return '<button class="chip" data-reason="' + esc(r) + '">' + esc(r) + '</button>'; }).join('') +
      '</div>' +
      '<p class="rail__note" style="color:var(--muted)">Raised as: Rohan Menon (son). Sarala can raise the same dispute by voice, on the weekly readback call.</p>';
    $('#modal').hidden = false;
    $('#disputeReasons').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-reason]');
      if (!b) return;
      S.dispute = { raisedBy: 'Rohan Menon (son)', text: b.dataset.reason, at: '09:24' };
      closeSheets(); render();
      toast('Dispute recorded. The original entry is preserved; review due within 24 hours.');
    });
  }

  function openReasons() {
    $('#modalPanel').innerHTML =
      '<button class="sheet__x" data-close>×</button>' +
      '<h2>Could not complete</h2>' +
      '<p class="sheet__lede">Pick a reason. The task stays open and the exception is not closed — an exception cannot be raised and closed by the same person.</p>' +
      '<div class="chips" id="reasonChips">' +
      D.care_update_form.could_not_complete_reasons.map(function (r) {
        return '<button class="chip" data-reason="' + esc(r) + '">' + esc(r) + '</button>';
      }).join('') + '</div>';
    $('#modal').hidden = false;
    $('#reasonChips').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-reason]');
      if (!b) return;
      S.update.couldNotComplete = b.dataset.reason;
      S.update.done = false;
      closeSheets(); render();
      toast('Task stays open. Anjali sees it in the console.');
    });
  }

  function runCheckin() {
    S.checkin.started = true;
    S.checkin.result = S.checkin.gpsAvailable ? 'VERIFIED' : 'UNVERIFIED';
    render();
    toast(S.checkin.result === 'VERIFIED'
      ? 'Check-in verified at 08:30 — presence only.'
      : 'Not verified — location unavailable. The visit can still proceed.');
  }

  /* ---------------------------------------------------------------- boot */
  render();
})();
