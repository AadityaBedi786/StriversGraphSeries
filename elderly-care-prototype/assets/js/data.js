/* Prototype seed data — PRD v3.0 (§19). Fictional, hard-coded, scripted time.
   Mirrors prototype_seed_data.json v1.0 so the prototype and the document never diverge. */
window.SEED = {
  "_meta": {
    "name": "Elderly Care Coordination Layer — prototype seed data",
    "version": "1.0",
    "matches": "PRD v3.0",
    "today": "2026-03-31",
    "timezone": "Asia/Kolkata",
    "note": "All data is fictional and hard-coded for a clickable prototype. Times are the parent's local time. Provenance values must be one of: VERIFIED, USER_REPORTED, PROVIDER_RECORDED, SYSTEM_GENERATED, UNVERIFIED, DISPUTED."
  },
  "provenance": {
    "VERIFIED": {
      "label": "Verified",
      "colour": "#3F7D5C",
      "bg": "#E4EFE9"
    },
    "USER_REPORTED": {
      "label": "Reported",
      "colour": "#1F4E5F",
      "bg": "#EAF0F2"
    },
    "PROVIDER_RECORDED": {
      "label": "Provider",
      "colour": "#1F4E5F",
      "bg": "#EAF0F2"
    },
    "SYSTEM_GENERATED": {
      "label": "System",
      "colour": "#5C4A78",
      "bg": "#EFEAF4"
    },
    "UNVERIFIED": {
      "label": "Not verified",
      "colour": "#8A5A1E",
      "bg": "#FBF0DF"
    },
    "DISPUTED": {
      "label": "Disputed",
      "colour": "#B04A32",
      "bg": "#F7E7E2"
    }
  },
  "parent": {
    "id": "PAR-0117",
    "name": "Sarala Menon",
    "initials": "SM",
    "age": 71,
    "city": "Kochi, Kerala",
    "address_label": "Panampilly Nagar, Kochi",
    "lives": "Alone since 2020",
    "background": "Retired schoolteacher. Cooks for herself, walks to the market. Uses a feature phone. No smartphone, no app, no device in the home.",
    "enrolled_on": "2026-03-01",
    "plan": "Coordinated Care",
    "timezone": "Asia/Kolkata"
  },
  "people": [
    {
      "id": "USR-201",
      "name": "Rohan Menon",
      "initials": "RM",
      "role": "family",
      "relation": "Son",
      "age": 34,
      "location": "Toronto, Canada",
      "is_payer": true,
      "access": "Full timeline",
      "device": "Desktop web"
    },
    {
      "id": "USR-202",
      "name": "Priya Sharma",
      "initials": "PS",
      "role": "family",
      "relation": "Daughter",
      "age": 38,
      "location": "Pune, Maharashtra",
      "is_payer": false,
      "access": "Full timeline",
      "device": "Mobile web"
    },
    {
      "id": "USR-310",
      "name": "Lakshmi Devi",
      "initials": "LD",
      "role": "caregiver",
      "age": 42,
      "location": "Kochi",
      "homes_per_day": 3,
      "access": "Tasks + notes",
      "device": "Android, mobile web"
    },
    {
      "id": "USR-311",
      "name": "Suresh Nair",
      "initials": "SN",
      "role": "caregiver",
      "age": 37,
      "location": "Kochi",
      "homes_per_day": 4,
      "access": "Tasks + notes",
      "device": "Android, mobile web"
    },
    {
      "id": "USR-410",
      "name": "Anjali Menon",
      "initials": "AM",
      "role": "care_manager",
      "caseload": 78,
      "caseload_target": 80,
      "access": "Assigned caseload"
    },
    {
      "id": "USR-510",
      "name": "Dr Anand Rao",
      "initials": "AR",
      "role": "doctor",
      "speciality": "Geriatric medicine",
      "location": "Bengaluru",
      "access": "Clinical history"
    },
    {
      "id": "USR-610",
      "name": "Sunrise Pharmacy",
      "initials": "SP",
      "role": "pharmacy",
      "location": "Panampilly Nagar",
      "access": "Prescriptions only",
      "access_status": "revoked"
    }
  ],
  "care_plan": {
    "id": "CP-0117-v3",
    "version": 3,
    "written_by": "USR-410",
    "written_with": "USR-201",
    "created": "2026-03-01",
    "last_review": "2026-03-24",
    "next_review": "2026-06-24",
    "medication_schedule": [
      {
        "id": "MED-1",
        "name": "Morning tablets",
        "time": "08:00",
        "items": "BP tablet, calcium"
      },
      {
        "id": "MED-2",
        "name": "Afternoon tablet",
        "time": "13:00",
        "items": "Metformin"
      }
    ],
    "check_in_call": {
      "time": "08:15",
      "made_by": "USR-410",
      "channel": "Voice call to feature phone"
    },
    "visit_frequency": "Twice a week, plus on any unresolved exception",
    "escalation_order": [
      "USR-310",
      "USR-410",
      "USR-510",
      "USR-202",
      "USR-201"
    ],
    "doctor_of_record": "USR-510",
    "standing_instructions": "Sarala prefers morning visits. Do not discuss test results with her directly; route through Dr Rao and the family."
  },
  "thresholds": {
    "check_in_call_after_min": 15,
    "exception_raised_after_min": 20,
    "assignment_target_min": 5,
    "acceptance_sla_min": 10,
    "onsite_resolution_target_min": 60,
    "family_notify_within_min": 5,
    "geofence_radius_m": 100,
    "gps_accuracy_floor_m": 100,
    "clock_divergence_flag_min": 5,
    "spot_audit_rate_pct": 5,
    "dispute_review_sla_hours": 24
  },
  "today_care": [
    {
      "time": "08:00",
      "task": "Morning medication",
      "status": "Unconfirmed",
      "provenance": "UNVERIFIED"
    },
    {
      "time": "08:15",
      "task": "Check-in call — no answer",
      "status": "Logged",
      "provenance": "SYSTEM_GENERATED"
    },
    {
      "time": "08:30",
      "task": "Caregiver visit (unscheduled, from alert)",
      "status": "Verified presence",
      "provenance": "VERIFIED"
    },
    {
      "time": "08:50",
      "task": "Morning dose given",
      "status": "Reported by Lakshmi",
      "provenance": "USER_REPORTED"
    },
    {
      "time": "13:00",
      "task": "Afternoon medication",
      "status": "Due",
      "provenance": "SYSTEM_GENERATED"
    },
    {
      "time": "16:30",
      "task": "Physiotherapy call",
      "status": "Scheduled",
      "provenance": "SYSTEM_GENERATED"
    }
  ],
  "alert": {
    "id": "A-2291",
    "type": "MORNING_DOSE_UNCONFIRMED",
    "title": "Morning dose unconfirmed",
    "parent_id": "PAR-0117",
    "severity": "high",
    "raised_at": "2026-03-31T08:20:00+05:30",
    "resolved_at": "2026-03-31T08:55:00+05:30",
    "assigned_to": "USR-310",
    "status": "resolved",
    "steps": [
      {
        "n": 1,
        "name": "Call unanswered",
        "time": "08:15",
        "state": "done",
        "provenance": "SYSTEM_GENERATED"
      },
      {
        "n": 2,
        "name": "Exception raised",
        "time": "08:20",
        "state": "done",
        "provenance": "SYSTEM_GENERATED"
      },
      {
        "n": 3,
        "name": "Caregiver assigned",
        "time": "08:25",
        "state": "done",
        "provenance": "SYSTEM_GENERATED"
      },
      {
        "n": 4,
        "name": "Presence verified",
        "time": "08:30",
        "state": "done",
        "provenance": "VERIFIED"
      },
      {
        "n": 5,
        "name": "Outcome reported",
        "time": "08:50",
        "state": "done",
        "provenance": "USER_REPORTED"
      },
      {
        "n": 6,
        "name": "Family notified",
        "time": "08:55",
        "state": "current",
        "provenance": "SYSTEM_GENERATED"
      }
    ],
    "log": [
      {
        "time": "08:00",
        "text": "Morning dose due",
        "actor": "System",
        "provenance": "SYSTEM_GENERATED"
      },
      {
        "time": "08:15",
        "text": "Check-in call to Sarala — not answered (rang 45 seconds)",
        "actor": "Anjali Menon",
        "provenance": "SYSTEM_GENERATED"
      },
      {
        "time": "08:20",
        "text": "Rule fired: dose unconfirmed 20 minutes after schedule",
        "actor": "System",
        "provenance": "SYSTEM_GENERATED"
      },
      {
        "time": "08:25",
        "text": "Task TASK-3301 assigned to Lakshmi Devi",
        "actor": "System",
        "provenance": "SYSTEM_GENERATED"
      },
      {
        "time": "08:27",
        "text": "Task accepted, 12 minutes away",
        "actor": "Lakshmi Devi",
        "provenance": "USER_REPORTED"
      },
      {
        "time": "08:30",
        "text": "Check-in inside geofence, in-home token scanned",
        "actor": "Lakshmi Devi",
        "provenance": "VERIFIED"
      },
      {
        "time": "08:50",
        "text": "Dose given. Sarala alert and well. Had not heard the phone ring.",
        "actor": "Lakshmi Devi",
        "provenance": "USER_REPORTED"
      },
      {
        "time": "08:55",
        "text": "Family notified",
        "actor": "System",
        "provenance": "SYSTEM_GENERATED"
      }
    ]
  },
  "evidence": {
    "event_id": "EVT-10482",
    "type": "Caregiver check-in",
    "parent_id": "PAR-0117",
    "actor_id": "USR-310",
    "task_id": "TASK-3301",
    "result": "VERIFIED",
    "result_scope": "Presence only",
    "signals": [
      {
        "signal": "Authenticated account",
        "value": "Lakshmi Devi (OTP, own registered device)",
        "result": "pass"
      },
      {
        "signal": "Task match",
        "value": "TASK-3301, window 08:25–09:25",
        "result": "pass"
      },
      {
        "signal": "Device time",
        "value": "08:30:14",
        "result": "pass"
      },
      {
        "signal": "Server time",
        "value": "08:30:16 · divergence 2s (limit 5 min)",
        "result": "pass"
      },
      {
        "signal": "Location",
        "value": "34 m from registered address (limit 100 m)",
        "result": "pass"
      },
      {
        "signal": "In-home token",
        "value": "QR scanned at 08:30:22",
        "result": "pass"
      },
      {
        "signal": "Parent acknowledgement",
        "value": "Not obtained — Sarala was in the kitchen",
        "result": "missing"
      }
    ],
    "plain_language": "Lakshmi's phone was inside the home at 08:30. That is evidence of presence. The dose being given is her report, not a measurement.",
    "corroboration": {
      "source": "Pharmacy refill cadence",
      "text": "Consistent with reported adherence",
      "last_checked": "2026-03-30",
      "detail": "60 tablets dispensed 1 Feb and 2 Mar; expected consumption 58–62 in the period."
    },
    "amendments": [
      {
        "time": "08:50",
        "text": "Outcome recorded by Lakshmi Devi",
        "type": "create"
      },
      {
        "time": "08:55",
        "text": "Family notified",
        "type": "system"
      }
    ]
  },
  "notification": {
    "id": "NTF-8841",
    "sent_at": "2026-03-31T08:55:00+05:30",
    "headline": "Morning dose confirmed.",
    "body": "Lakshmi visited at 08:50, gave the dose, and reports Sarala is well. Her arrival was verified; the dose itself is her report.",
    "action_line": "No action needed from you.",
    "links": [
      "View evidence",
      "Back to home"
    ]
  },
  "confirmation_history_14_days": [
    {
      "day": 1,
      "date": "2026-03-18",
      "status": "confirmed",
      "source": "check_in_call"
    },
    {
      "day": 2,
      "date": "2026-03-19",
      "status": "confirmed",
      "source": "check_in_call"
    },
    {
      "day": 3,
      "date": "2026-03-20",
      "status": "confirmed",
      "source": "check_in_call"
    },
    {
      "day": 4,
      "date": "2026-03-21",
      "status": "confirmed",
      "source": "check_in_call"
    },
    {
      "day": 5,
      "date": "2026-03-22",
      "status": "needed_visit",
      "source": "caregiver_visit",
      "note": "Call unanswered; Lakshmi confirmed at 09:05"
    },
    {
      "day": 6,
      "date": "2026-03-23",
      "status": "confirmed",
      "source": "check_in_call"
    },
    {
      "day": 7,
      "date": "2026-03-24",
      "status": "confirmed",
      "source": "check_in_call"
    },
    {
      "day": 8,
      "date": "2026-03-25",
      "status": "confirmed",
      "source": "check_in_call"
    },
    {
      "day": 9,
      "date": "2026-03-26",
      "status": "confirmed",
      "source": "family",
      "note": "Priya called and confirmed"
    },
    {
      "day": 10,
      "date": "2026-03-27",
      "status": "needed_visit",
      "source": "caregiver_visit",
      "note": "Phone off the hook; Lakshmi confirmed at 08:48"
    },
    {
      "day": 11,
      "date": "2026-03-28",
      "status": "confirmed",
      "source": "check_in_call"
    },
    {
      "day": 12,
      "date": "2026-03-29",
      "status": "confirmed",
      "source": "check_in_call"
    },
    {
      "day": 13,
      "date": "2026-03-30",
      "status": "confirmed",
      "source": "check_in_call"
    },
    {
      "day": 14,
      "date": "2026-03-31",
      "status": "needed_visit",
      "source": "caregiver_visit",
      "note": "Today — alert A-2291"
    }
  ],
  "confirmation_summary": "12 of 14 days confirmed on the check-in call · 2 days needed a caregiver visit, both resolved the same morning",
  "record_entries": [
    {
      "id": "EVT-10482",
      "datetime": "2026-03-31T08:50:00+05:30",
      "display": "Today 08:50",
      "author_id": "USR-310",
      "author": "Lakshmi Devi",
      "type": "care_outcome",
      "text": "Dose given after alert. Sarala alert and well; had not heard the phone.",
      "provenance": "USER_REPORTED"
    },
    {
      "id": "EVT-10481",
      "datetime": "2026-03-31T08:30:00+05:30",
      "display": "Today 08:30",
      "author_id": "USR-310",
      "author": "Lakshmi Devi",
      "type": "check_in",
      "text": "Check-in at registered address. Token scanned.",
      "provenance": "VERIFIED"
    },
    {
      "id": "EVT-10470",
      "datetime": "2026-03-30T08:15:00+05:30",
      "display": "Yesterday 08:15",
      "author_id": "PAR-0117",
      "author": "Sarala Menon",
      "type": "medication",
      "text": "Confirmed morning dose taken on check-in call.",
      "provenance": "USER_REPORTED"
    },
    {
      "id": "EVT-10466",
      "datetime": "2026-03-30T09:10:00+05:30",
      "display": "Yesterday 09:10",
      "author_id": "USR-310",
      "author": "Lakshmi Devi",
      "type": "visit",
      "text": "Scheduled visit. Blood pressure 138/84. Ate breakfast normally.",
      "provenance": "USER_REPORTED"
    },
    {
      "id": "EVT-10452",
      "datetime": "2026-03-28T11:00:00+05:30",
      "display": "Sat 11:00",
      "author_id": "USR-510",
      "author": "Dr Anand Rao",
      "type": "consult",
      "text": "Teleconsult. BP medication dose reduced from 10 mg to 5 mg. Review in 4 weeks.",
      "provenance": "PROVIDER_RECORDED"
    },
    {
      "id": "EVT-10448",
      "datetime": "2026-03-27T08:48:00+05:30",
      "display": "Fri 08:48",
      "author_id": "USR-310",
      "author": "Lakshmi Devi",
      "type": "medication",
      "text": "Dose confirmed after unanswered call. Phone was off the hook.",
      "provenance": "USER_REPORTED"
    },
    {
      "id": "EVT-10441",
      "datetime": "2026-03-26T09:15:00+05:30",
      "display": "Thu 09:15",
      "author_id": "USR-310",
      "author": "Lakshmi Devi",
      "type": "observation",
      "text": "Complained of knee pain climbing stairs. Second time this month.",
      "provenance": "USER_REPORTED",
      "flagged": true
    },
    {
      "id": "EVT-10430",
      "datetime": "2026-03-24T16:00:00+05:30",
      "display": "Tue 16:00",
      "author_id": "USR-610",
      "author": "Sunrise Pharmacy",
      "type": "prescription",
      "text": "Monthly refill dispensed — 60 tablets.",
      "provenance": "PROVIDER_RECORDED"
    },
    {
      "id": "EVT-10418",
      "datetime": "2026-03-21T10:30:00+05:30",
      "display": "Sat 10:30",
      "author_id": "USR-510",
      "author": "Dr Anand Rao",
      "type": "report",
      "text": "Blood test uploaded. HbA1c stable. No change advised.",
      "provenance": "PROVIDER_RECORDED"
    },
    {
      "id": "EVT-10402",
      "datetime": "2026-03-18T09:00:00+05:30",
      "display": "Wed 09:00",
      "author_id": "USR-410",
      "author": "Anjali Menon",
      "type": "readback",
      "text": "Weekly readback with Sarala. She raised no disputes. Asked to keep the call at 08:15.",
      "provenance": "USER_REPORTED"
    }
  ],
  "pharmacy_refills": [
    {
      "date": "2026-01-02",
      "item": "BP tablet",
      "quantity": 60,
      "days_supply": 60
    },
    {
      "date": "2026-02-01",
      "item": "BP tablet",
      "quantity": 60,
      "days_supply": 60
    },
    {
      "date": "2026-03-02",
      "item": "BP tablet",
      "quantity": 60,
      "days_supply": 60
    },
    {
      "date": "2026-03-24",
      "item": "Metformin",
      "quantity": 60,
      "days_supply": 60
    }
  ],
  "corroboration_note": "Refill gaps of 30 and 29 days against a 30-day supply. Consistent with reported adherence. This is the one signal the caregiver's phone does not generate.",
  "caregiver_tasks_today": [
    {
      "id": "TASK-3301",
      "parent": "Sarala Menon",
      "area": "Panampilly Nagar",
      "reason": "Morning dose unconfirmed at 08:20",
      "window": "08:25–09:25",
      "urgent": true,
      "distance": "12 min away",
      "status": "completed"
    },
    {
      "id": "TASK-3302",
      "parent": "Ravi Kumar",
      "area": "Kadavanthra",
      "reason": "Scheduled visit",
      "window": "11:00–13:00",
      "urgent": false,
      "status": "scheduled"
    },
    {
      "id": "TASK-3303",
      "parent": "Mary Joseph",
      "area": "Vyttila",
      "reason": "Scheduled visit",
      "window": "15:00–17:00",
      "urgent": false,
      "status": "scheduled"
    }
  ],
  "care_update_form": {
    "primary_action": "Confirm dose given",
    "secondary_action": "Could not complete",
    "could_not_complete_reasons": [
      "Parent refused",
      "Not at home",
      "Medicine unavailable",
      "Other"
    ],
    "observation_chips": [
      "Seemed tired",
      "Knee pain",
      "Cheerful",
      "Poor appetite",
      "Slept badly",
      "Confused"
    ],
    "input_modes": [
      "Quick-pick chips",
      "Voice note",
      "Free text"
    ],
    "confirmation_text": "Recorded. The family has been told.",
    "saved_as": "USER_REPORTED"
  },
  "console": {
    "caseload": 78,
    "caseload_target": 80,
    "open_exceptions": 4,
    "unverified_visits": 2,
    "disputes_in_review": 1,
    "exception_queue": [
      {
        "id": "A-2291",
        "parent": "Sarala Menon",
        "raised": "08:20",
        "assigned": "Lakshmi Devi",
        "status": "Resolved 08:55",
        "state": "VERIFIED"
      },
      {
        "id": "A-2288",
        "parent": "Ravi Kumar",
        "raised": "07:55",
        "assigned": "Suresh Nair",
        "status": "Check-in not verified — GPS unavailable",
        "state": "UNVERIFIED"
      },
      {
        "id": "A-2284",
        "parent": "Mary Joseph",
        "raised": "Yesterday 19:10",
        "assigned": "Anjali Menon",
        "status": "Disputed — review due 18:00",
        "state": "DISPUTED"
      },
      {
        "id": "A-2280",
        "parent": "P. Nair",
        "raised": "Yesterday 08:20",
        "assigned": "—",
        "status": "Awaiting assignment",
        "state": "SYSTEM_GENERATED"
      }
    ],
    "spot_audit_queue": [
      {
        "parent": "P. Nair",
        "check": "Confirm yesterday's 16:00 visit took place",
        "due": "Today"
      },
      {
        "parent": "Mary Joseph",
        "check": "Confirm Tuesday's visit took place",
        "due": "Today"
      }
    ],
    "anomaly_flags": [
      {
        "caregiver": "Suresh Nair",
        "flag": "Two check-ins 9 km apart within 6 minutes",
        "severity": "review",
        "date": "2026-03-30"
      },
      {
        "caregiver": "—",
        "flag": "Caregiver record with zero exceptions in 60 days",
        "severity": "watch",
        "date": "2026-03-29"
      }
    ]
  },
  "dispute_example": {
    "id": "DSP-114",
    "alert_id": "A-2284",
    "parent": "Mary Joseph",
    "raised_by": "Parent, on the weekly readback call",
    "raised_at": "2026-03-30T19:10:00+05:30",
    "caregiver_claim": "Visit completed 16:00–17:15, dose given",
    "parent_claim": "Nobody came that afternoon",
    "evidence": "Check-in location 340 m from registered address — outside the 100 m geofence. Token not scanned.",
    "status": "DISPUTED",
    "review_due": "2026-03-31T18:00:00+05:30",
    "rule": "Both records preserved. Neither is overwritten. Care manager reviews within 24 hours."
  },
  "access_table": [
    {
      "party": "Rohan Menon (son)",
      "sees": "Full timeline",
      "status": "granted"
    },
    {
      "party": "Priya Sharma (daughter)",
      "sees": "Full timeline",
      "status": "granted"
    },
    {
      "party": "Lakshmi Devi (caregiver)",
      "sees": "Tasks + notes",
      "status": "granted"
    },
    {
      "party": "Dr Anand Rao",
      "sees": "Clinical history",
      "status": "granted"
    },
    {
      "party": "Sunrise Pharmacy",
      "sees": "Prescriptions only",
      "status": "revoked"
    }
  ],
  "consent": {
    "recorded": [
      "The daily check-in call and its outcome",
      "Caregiver visit notes and verification signals",
      "Doctor notes and prescriptions",
      "Caregiver location at check-in and check-out only"
    ],
    "never_recorded": [
      "No video, anywhere in the home",
      "No audio recording of the check-in calls",
      "No location of the parent, ever",
      "No activity, step or sleep tracking"
    ],
    "controlled_by": "Sarala, through her care manager — not through an app, because she does not have one",
    "parent_controls": [
      "Change the call time",
      "Ask the caregiver to confirm instead",
      "Revoke any party's access",
      "Stop the calls entirely"
    ],
    "last_change": {
      "date": "2026-03-12",
      "by": "Sarala Menon",
      "via": "Care manager Anjali",
      "change": "Pharmacy access revoked"
    }
  },
  "plan": {
    "name": "Coordinated Care",
    "price_monthly_inr": 1499,
    "billing": "Prepaid annually",
    "trial_days": 30,
    "included": [
      "Daily check-in call",
      "Shared care record, visible to the family",
      "One escalation path, 24×7",
      "Caregiver visit when something is unconfirmed",
      "Coordination with doctor, pharmacy and diagnostics"
    ],
    "not_included": [
      "The caregiver's own fees beyond included visits",
      "Doctor consultations, tests and medicines",
      "Emergency or ambulance charges"
    ],
    "market_comparison": [
      {
        "provider": "Emoha (published tiers)",
        "range": "₹799 – ₹2,299 / month"
      },
      {
        "provider": "Samarth (published range)",
        "range": "₹200 – ₹15,000 / month"
      },
      {
        "provider": "This plan",
        "range": "₹1,499 / month"
      }
    ]
  },
  "ui_strings": {
    "hero_all_well": {
      "headline": "Sarala is doing fine today",
      "subline": "Confirmed on the 08:15 call · caregiver visited 09:10 · no open items",
      "meta": "Updated 14 minutes ago"
    },
    "hero_alert": {
      "headline": "One thing needs attention",
      "subline": "Morning dose unconfirmed · Anjali's 08:15 check-in call was not answered",
      "meta": "Raised 08:20 · caregiver being assigned"
    },
    "hero_stale": {
      "headline": "No update since yesterday",
      "subline": "We are checking. Anjali will call you if we cannot reach Sarala by 10:00.",
      "meta": "Last confirmed 30 Mar, 08:15"
    },
    "hero_empty": {
      "headline": "Care starts tomorrow",
      "subline": "Sarala's first check-in call is at 08:15 tomorrow.",
      "meta": "Enrolled 1 March"
    },
    "checkin_verified": "Check-in verified at 08:30",
    "checkin_failed": "Check-in not verified — location unavailable. You can still record the visit; it will be marked unverified.",
    "privacy_line_caregiver": "We check your location at check-in and check-out only.",
    "guardrail_home": "Never shows \"all good\" while a high-priority exception is open.",
    "evidence_disclaimer": "This proves presence, not care quality. No product can prove ingestion."
  },
  "test_script": [
    {
      "step": 1,
      "screen": "S-01 all-well",
      "prompt": "Tell me how your mother is",
      "measure": "Seconds to answer; do they scroll?"
    },
    {
      "step": 2,
      "screen": "S-01 alert",
      "prompt": "(no prompt)",
      "measure": "Do they notice the alert unprompted?"
    },
    {
      "step": 3,
      "screen": "S-02",
      "prompt": "What is happening here?",
      "measure": "Do they understand someone is already on it? Do they try to intervene?"
    },
    {
      "step": 4,
      "screen": "S-03",
      "prompt": "How much of this do you believe?",
      "measure": "Can they separate proven from reported?"
    },
    {
      "step": 5,
      "screen": "S-06 / S-07 / S-08",
      "prompt": "This is the caregiver's side",
      "measure": "Does the reporting look burdensome?"
    },
    {
      "step": 6,
      "screen": "S-04",
      "prompt": "You get this message at 08:55",
      "measure": "Relief or scepticism?"
    },
    {
      "step": 7,
      "screen": "S-05",
      "prompt": "Explore the record",
      "measure": "What did they learn that a phone call would not tell them?"
    },
    {
      "step": 8,
      "screen": "S-10",
      "prompt": "Would your mother accept this?",
      "measure": "Privacy acceptance"
    },
    {
      "step": 9,
      "screen": "S-11",
      "prompt": "It costs ₹1,499 a month",
      "measure": "Would trial / would pay / would not"
    }
  ]
};
