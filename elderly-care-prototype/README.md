# Digital Elderly Care Coordination Layer — clickable prototype

Screens S-01 to S-11 from **PRD v3.0**, built to the wireframes in `All_Wireframes_S01–S11`.
Screens only, hard-coded data, scripted time. Not a production system.

Open `index.html` in a browser. No build step, no server, no dependencies.

## What is wired, and what is not

Build tiers follow PRD §11 exactly:

| Tier | Screens | In this build |
|---|---|---|
| **Core** | S-01 Family home · S-02 Alert detail · S-03 Evidence · S-04 Notification | Fully clickable |
| **Full** | S-05 Shared care record · S-06 Task list · S-07 Check-in · S-08 Care update | Fully clickable (mobile frames) |
| **Static** | S-09 Console · S-10 Consent & access · S-11 Plan & billing | Rendered, marked *static wireframe*, deliberately not wired |

## The interactive part that carries the argument

The prototype does not just replay the scripted morning — it lets a tester break it.

1. **S-07 → tick “Simulate GPS unavailable” → Check in.** Verification fails.
2. Every downstream screen changes with it, and none of them lies:
   - S-03 shows Location **Fail**, token **Missing**, and rewrites *what this proves*
   - S-02 turns step 4 into **Presence not verified** and ambers the resolution strip
   - S-01 relabels the 08:30 row, S-05 relabels the check-in entry
   - S-04 tells the family the arrival could **not** be verified
3. The dose outcome stays **USER-REPORTED** in both branches. Presence and care are never merged.

Other live behaviour: the four S-01 hero states (exception / all well / stale / empty), record
tab filtering and the 14-day confirmation strip, observation chips, “could not complete”
(the exception stays open — §8 two-party closure), offline mode on S-06, and **raise a dispute**
on S-03, which appends to the amendment history and marks the entry DISPUTED without
overwriting the original (§9, §15).

Non-functional controls — Reassign, Escalate to doctor, Call the family, the top nav — say so
when clicked. They belong to roles this prototype does not simulate.

## Files

```
index.html                 prototype chrome + screen stage
assets/css/style.css       palette and components taken from the wireframes
assets/js/data.js          prototype_seed_data.json v1.0, verbatim
assets/js/app.js           screen renderers, state, and the scripted scenario
```

All content — names, times, IDs, prices — comes from `data.js` so the prototype and the
document cannot drift. Timings are fixed by PRD §10; thresholds by §13.

## Running the test script (PRD §18)

S-01 all-well → S-01 exception → S-02 → S-03 → S-04, then S-06/S-07/S-08 on a phone,
then S-10 and S-11. The measure unique to this product is provenance comprehension: on S-03
and S-04, can the tester say in their own words which parts are proven and which are reported?
