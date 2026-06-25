// Seed data for the added features (Phases 1–5).
// Initial data only — everything is editable at runtime and persisted.

import { seedStudents, seedGroups } from "./seed.js";

// ---- Educational content tree: Units -> Lessons -> {video, driveFiles, resources} ----
export const seedUnits = [
  {
    id: "U1", stage: "Third Secondary", title: "Unit 1 — Reported Speech", order: 1, hidden: false,
    lessons: [
      {
        id: "CL1", title: "Lesson 1 — Statements", order: 1, hidden: false, publishAt: "",
        youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        driveFiles: [
          { id: "DF1", url: "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/view", name: "Reported Speech — Rules.pdf", kind: "pdf" },
          { id: "DF2", url: "https://drive.google.com/file/d/1ZyXwVuTsRqPoNmLkJiHgFeDcBa/view", name: "Practice Worksheet.pdf", kind: "pdf" },
        ],
        resources: ["Revise the tense-shift table before the next lesson."],
      },
      {
        id: "CL2", title: "Lesson 2 — Questions", order: 2, hidden: false, publishAt: "",
        youtube: "https://youtu.be/3JZ_D3ELwOQ",
        driveFiles: [
          { id: "DF3", url: "https://drive.google.com/file/d/1QwErTyUiOpAsDfGhJkLzXcVbNm/view", name: "Reported Questions.pdf", kind: "pdf" },
        ],
        resources: [],
      },
    ],
  },
  {
    id: "U2", stage: "Third Secondary", title: "Unit 2 — Crime & Society", order: 2, hidden: false,
    lessons: [
      {
        id: "CL3", title: "Lesson 1 — Vocabulary", order: 1, hidden: false, publishAt: "",
        youtube: "https://www.youtube.com/watch?v=M7lc1UVf-VE",
        driveFiles: [
          { id: "DF4", url: "https://drive.google.com/file/d/1MnBvCxZaSdFgHjKlPoIuYtReWq/view", name: "Crime & Society Wordlist.pdf", kind: "pdf" },
        ],
        resources: ["Learn the 20-word set."],
      },
    ],
  },
];

// ---- Parents: each linked to one or more students ----
function buildParents() {
  // Make a parent for the demo student's family + a few others.
  const demo = seedStudents.find((s) => s.groupId === "g13") || seedStudents[0];
  const out = [
    { id: "P1000", name: "Parent of " + demo.name.split(" ")[0], email: "parent@special1.com", phone: demo.guardianPhone, studentIds: [demo.id] },
  ];
  // a couple more for realism
  seedStudents.slice(0, 3).forEach((s, i) => {
    if (s.id === demo.id) return;
    out.push({ id: "P" + (1001 + i), name: "Parent of " + s.name.split(" ")[0], email: `parent${i + 1}@special1.com`, phone: s.guardianPhone, studentIds: [s.id] });
  });
  return out;
}
export const seedParents = buildParents();
export const DEMO_PARENT = seedParents[0];

// ---- Subscriptions: monthly fee + start date + payment history per student ----
// status is derived at runtime (paid this month vs overdue).
export function buildSubscriptions() {
  return seedStudents.map((s) => ({
    studentId: s.id,
    fee: [250, 300, 350][parseInt(s.id.replace(/\D/g, ""), 10) % 3],
    startDate: "2025-09-01",
    // payments: list of {id, month:'YYYY-MM', amount, date, receiptNo}
    payments: s.balance === "Paid"
      ? [{ id: "PMT-" + s.id, month: currentMonth(), amount: 300, date: currentMonth() + "-03", receiptNo: null }]
      : [],
  }));
}

export function currentMonth() {
  return new Date().toISOString().slice(0, 7); // YYYY-MM
}

export const CENTER_NAME = "Special 1 — Hady Attia";

// Teacher demo identity (brand element promoted to a login for content management).
export const TEACHER = { id: "teacher", name: "Mr. Hady Attia", email: "teacher@special1.com" };
