import React, { createContext, useContext, useCallback, useMemo, useState } from "react";
import { seedGroups, seedStudents, seedLessons, seedAnnouncements, DEMO_STUDENT } from "../data/seed.js";
import { seedUnits, seedParents, DEMO_PARENT, buildSubscriptions, currentMonth, CENTER_NAME, TEACHER } from "../data/seed2.js";
import { usePersistentState, nextSequence, clearAll } from "./persist.js";

const StoreCtx = createContext(null);
export const useStore = () => useContext(StoreCtx);

const todayISO = () => new Date().toISOString().slice(0, 10);

export function StoreProvider({ children }) {
  const [route, setRoute] = useState({ name: "landing", params: {} });
  const [session, setSession] = useState(null); // {role, id}

  // ---- persisted domain state ----
  const [groups, setGroups] = usePersistentState("groups", seedGroups);
  const [students, setStudents] = usePersistentState("students", seedStudents);
  const [lessons, setLessons] = usePersistentState("lessons", seedLessons);
  const [announcements, setAnnouncements] = usePersistentState("announcements", seedAnnouncements);
  const [attendance, setAttendance] = usePersistentState("attendance", {}); // {date:{sid:{method,at,status}}}
  const [sessions, setSessions] = usePersistentState("sessions", {}); // {date:{groupId:{approved:bool}}}
  const [grades, setGrades] = usePersistentState("grades", () => {
    const out = [];
    const labels = ["Reported Speech quiz", "Crime & Society vocab", "Unit 3 writing"];
    seedStudents.slice(0, 60).forEach((s, i) => {
      labels.forEach((label, j) => {
        out.push({ id: `gr${i}-${j}`, studentId: s.id, label, score: 12 + ((i + j * 3) % 9), max: 20, date: "2026-06-1" + (j + 2) });
      });
    });
    return out;
  });
  const [units, setUnits] = usePersistentState("units", seedUnits);
  const [parents, setParents] = usePersistentState("parents", seedParents);
  const [subscriptions, setSubscriptions] = usePersistentState("subscriptions", buildSubscriptions);
  const [receipts, setReceipts] = usePersistentState("receipts", []); // {receiptNo, studentId, amount, date, month}
  const [notifications, setNotifications] = usePersistentState("notifications", []); // outbound log

  const go = useCallback((name, params = {}) => { setRoute({ name, params }); window.scrollTo(0, 0); }, []);

  /* ---------- auth (now 4 roles) ---------- */
  const login = useCallback((role, email, password) => {
    const e = (email || "").trim().toLowerCase();
    if (password !== "123456") return false;
    if (role === "admin" && e === "secretary@special1.com") { setSession({ role: "admin", id: "admin" }); go("a-overview"); return true; }
    if (role === "student" && e === "student@special1.com") { setSession({ role: "student", id: DEMO_STUDENT.id }); go("s-home"); return true; }
    if (role === "teacher" && e === "teacher@special1.com") { setSession({ role: "teacher", id: TEACHER.id }); go("t-content"); return true; }
    if (role === "parent" && e === "parent@special1.com") { setSession({ role: "parent", id: DEMO_PARENT.id }); go("p-home"); return true; }
    return false;
  }, [go]);
  const logout = useCallback(() => { setSession(null); go("landing"); }, [go]);

  /* ---------- derived ---------- */
  const studentsByGroup = useCallback((gid) => students.filter((s) => s.groupId === gid), [students]);
  const groupById = useCallback((gid) => groups.find((g) => g.id === gid), [groups]);
  const lessonsByGroup = useCallback((gid) => lessons.filter((l) => l.groupId === gid).sort((a, b) => b.date.localeCompare(a.date)), [lessons]);
  const currentStudent = useMemo(() => students.find((s) => s.id === session?.id), [students, session]);
  const currentParent = useMemo(() => parents.find((p) => p.id === session?.id), [parents, session]);
  const studentById = useCallback((id) => students.find((s) => s.id === id), [students]);

  /* ---------- groups ---------- */
  const saveGroup = useCallback((g) => setGroups((prev) => g.id ? prev.map((x) => x.id === g.id ? g : x) : [...prev, { ...g, id: "g" + Date.now() }]), [setGroups]);
  const deleteGroup = useCallback((gid) => {
    setGroups((prev) => prev.filter((g) => g.id !== gid));
    setStudents((prev) => prev.map((s) => s.groupId === gid ? { ...s, groupId: null } : s));
  }, [setGroups, setStudents]);
  const mergeGroups = useCallback((fromId, intoId) => {
    setStudents((prev) => prev.map((s) => s.groupId === fromId ? { ...s, groupId: intoId } : s));
    setGroups((prev) => prev.filter((g) => g.id !== fromId));
  }, [setGroups, setStudents]);

  /* ---------- students (now with subscription fields) ---------- */
  const saveStudent = useCallback((s) => {
    setStudents((prev) => {
      if (s.id && prev.some((x) => x.id === s.id)) return prev.map((x) => x.id === s.id ? s : x);
      const id = s.id || ("S" + Date.now());
      // create a matching subscription row
      setSubscriptions((subs) => subs.some((x) => x.studentId === id) ? subs : [...subs, { studentId: id, fee: s.fee || 300, startDate: s.startDate || todayISO(), payments: [] }]);
      return [...prev, { ...s, id, code: id }];
    });
  }, [setStudents, setSubscriptions]);
  const deleteStudent = useCallback((id) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
    setSubscriptions((prev) => prev.filter((x) => x.studentId !== id));
  }, [setStudents, setSubscriptions]);
  const moveStudent = useCallback((id, gid) => setStudents((prev) => prev.map((s) => s.id === id ? { ...s, groupId: gid } : s)), [setStudents]);

  /* ---------- lessons (post-lesson publish) ---------- */
  const publishLesson = useCallback((lesson) => {
    setLessons((prev) => {
      if (lesson.id && prev.some((l) => l.id === lesson.id)) return prev.map((l) => l.id === lesson.id ? lesson : l);
      return [{ ...lesson, id: "L" + Date.now(), published: true, publishedBy: "Secretary" }, ...prev];
    });
  }, [setLessons]);
  const deleteLesson = useCallback((id) => setLessons((prev) => prev.filter((l) => l.id !== id)), [setLessons]);

  /* ---------- announcements ---------- */
  const saveAnnouncement = useCallback((a) => setAnnouncements((prev) => a.id ? prev.map((x) => x.id === a.id ? a : x) : [{ ...a, id: "A" + Date.now() }, ...prev]), [setAnnouncements]);
  const deleteAnnouncement = useCallback((id) => setAnnouncements((prev) => prev.filter((a) => a.id !== id)), [setAnnouncements]);

  /* ---------- attendance + session approval workflow ---------- */
  const mark = useCallback((studentId, method = "manual", date = todayISO()) => {
    const at = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    setAttendance((prev) => {
      const day = { ...(prev[date] || {}) };
      day[studentId] = { method, at, status: "present" };
      return { ...prev, [date]: day };
    });
    return true;
  }, [setAttendance]);
  const unmark = useCallback((studentId, date = todayISO()) => {
    setAttendance((prev) => { const day = { ...(prev[date] || {}) }; delete day[studentId]; return { ...prev, [date]: day }; });
  }, [setAttendance]);
  // set explicit status (present | absent | late) — used in the review screen
  const setStatus = useCallback((studentId, status, date = todayISO()) => {
    const at = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    setAttendance((prev) => {
      const day = { ...(prev[date] || {}) };
      if (status === "absent") day[studentId] = { method: "review", at, status: "absent" };
      else day[studentId] = { ...(day[studentId] || { method: "review", at }), status };
      return { ...prev, [date]: day };
    });
  }, [setAttendance]);
  const approveSession = useCallback((groupId, date = todayISO()) => {
    setSessions((prev) => ({ ...prev, [date]: { ...(prev[date] || {}), [groupId]: { approved: true, at: new Date().toISOString() } } }));
  }, [setSessions]);
  const isApproved = useCallback((groupId, date = todayISO()) => !!sessions[date]?.[groupId]?.approved, [sessions]);
  const attendanceRate = useCallback((studentId) => {
    const dates = Object.keys(attendance);
    if (!dates.length) return null;
    let present = 0, counted = 0;
    dates.forEach((d) => { const rec = attendance[d][studentId]; if (rec) { counted++; if (rec.status !== "absent") present++; } });
    return counted ? Math.round((present / counted) * 100) : null;
  }, [attendance]);
  // absence list for a group/date = roster minus present, or explicit absent
  const absenceList = useCallback((groupId, date = todayISO()) => {
    const roster = students.filter((s) => s.groupId === groupId);
    const day = attendance[date] || {};
    return roster.filter((s) => !day[s.id] || day[s.id].status === "absent");
  }, [students, attendance]);

  const addGrade = useCallback((g) => setGrades((prev) => [...prev, { ...g, id: "gr" + Date.now() }]), [setGrades]);

  /* ---------- content tree: units & lessons ---------- */
  const saveUnit = useCallback((u) => setUnits((prev) => u.id ? prev.map((x) => x.id === u.id ? u : x) : [...prev, { ...u, id: "U" + Date.now(), order: prev.length + 1, lessons: [] }]), [setUnits]);
  const deleteUnit = useCallback((id) => setUnits((prev) => prev.filter((u) => u.id !== id)), [setUnits]);
  const reorderUnits = useCallback((orderedIds) => setUnits((prev) => orderedIds.map((id, i) => ({ ...prev.find((u) => u.id === id), order: i + 1 }))), [setUnits]);
  const saveContentLesson = useCallback((unitId, lesson) => {
    setUnits((prev) => prev.map((u) => {
      if (u.id !== unitId) return u;
      const exists = lesson.id && u.lessons.some((l) => l.id === lesson.id);
      const lessons = exists ? u.lessons.map((l) => l.id === lesson.id ? lesson : l) : [...u.lessons, { ...lesson, id: "CL" + Date.now(), order: u.lessons.length + 1 }];
      return { ...u, lessons };
    }));
  }, [setUnits]);
  const deleteContentLesson = useCallback((unitId, lessonId) => setUnits((prev) => prev.map((u) => u.id === unitId ? { ...u, lessons: u.lessons.filter((l) => l.id !== lessonId) } : u)), [setUnits]);
  const reorderLessons = useCallback((unitId, orderedIds) => setUnits((prev) => prev.map((u) => u.id !== unitId ? u : { ...u, lessons: orderedIds.map((id, i) => ({ ...u.lessons.find((l) => l.id === id), order: i + 1 })) })), [setUnits]);
  const toggleLessonHidden = useCallback((unitId, lessonId) => setUnits((prev) => prev.map((u) => u.id !== unitId ? u : { ...u, lessons: u.lessons.map((l) => l.id === lessonId ? { ...l, hidden: !l.hidden } : l) })), [setUnits]);

  // Content visible to students/parents: not hidden, and publishAt empty or in the past.
  const visibleUnits = useCallback((stage) => {
    const now = todayISO();
    return units
      .filter((u) => !u.hidden && (!stage || u.stage === stage))
      .map((u) => ({ ...u, lessons: u.lessons.filter((l) => !l.hidden && (!l.publishAt || l.publishAt <= now)).sort((a, b) => a.order - b.order) }))
      .sort((a, b) => a.order - b.order);
  }, [units]);

  /* ---------- parents ---------- */
  const saveParent = useCallback((p) => setParents((prev) => p.id ? prev.map((x) => x.id === p.id ? p : x) : [...prev, { ...p, id: "P" + Date.now() }]), [setParents]);
  const deleteParent = useCallback((id) => setParents((prev) => prev.filter((p) => p.id !== id)), [setParents]);

  /* ---------- subscriptions + receipts ---------- */
  const subFor = useCallback((studentId) => subscriptions.find((x) => x.studentId === studentId), [subscriptions]);
  const isPaidThisMonth = useCallback((studentId, month = currentMonth()) => {
    const sub = subscriptions.find((x) => x.studentId === studentId);
    return !!sub?.payments?.some((p) => p.month === month);
  }, [subscriptions]);
  const overdueStudents = useCallback((month = currentMonth()) => {
    return students.filter((s) => {
      const sub = subscriptions.find((x) => x.studentId === s.id);
      if (!sub) return false;
      if (sub.startDate && sub.startDate.slice(0, 7) > month) return false; // not started yet
      return !sub.payments?.some((p) => p.month === month);
    });
  }, [students, subscriptions]);
  const paidStudents = useCallback((month = currentMonth()) => students.filter((s) => isPaidThisMonth(s.id, month)), [students, isPaidThisMonth]);

  // Record a payment and auto-generate a printable receipt.
  const recordPayment = useCallback((studentId, amount, month = currentMonth()) => {
    const seq = nextSequence("receipt", 1001);
    const receiptNo = "RC-" + new Date().getFullYear() + "-" + seq;
    const date = todayISO();
    setSubscriptions((prev) => prev.map((x) => x.studentId === studentId ? { ...x, payments: [...(x.payments || []), { id: "PMT-" + Date.now(), month, amount, date, receiptNo }] } : x));
    const student = students.find((s) => s.id === studentId);
    const receipt = { receiptNo, studentId, studentName: student?.name || "", amount, date, month, center: CENTER_NAME };
    setReceipts((prev) => [receipt, ...prev]);
    // also reflect in legacy balance field
    setStudents((prev) => prev.map((s) => s.id === studentId ? { ...s, balance: "Paid" } : s));
    return receipt;
  }, [students, setSubscriptions, setReceipts, setStudents]);
  const setFee = useCallback((studentId, fee) => setSubscriptions((prev) => prev.map((x) => x.studentId === studentId ? { ...x, fee } : x)), [setSubscriptions]);

  /* ---------- notifications (modular: channel is a field; sender is pluggable) ---------- */
  // type: 'absence' | 'payment' | 'general'; channel: 'whatsapp'|'sms'|'push'|'email'
  const sendNotification = useCallback(({ type, studentId, channel = "whatsapp", message }) => {
    const student = students.find((s) => s.id === studentId);
    const entry = { id: "N" + Date.now() + Math.random().toString(36).slice(2, 6), type, channel, studentId, studentName: student?.name || "", message, at: new Date().toISOString(), status: "queued" };
    setNotifications((prev) => [entry, ...prev]);
    // Pluggable dispatch point — today we just mark "sent" locally.
    // Later: call WhatsApp/SMS/Push/Email provider here based on `channel`.
    setTimeout(() => setNotifications((prev) => prev.map((n) => n.id === entry.id ? { ...n, status: "sent" } : n)), 400);
    return entry;
  }, [students, setNotifications]);
  const sendBulkNotifications = useCallback((list, builder) => {
    list.forEach((s) => sendNotification(builder(s)));
  }, [sendNotification]);

  /* ---------- reporting ---------- */
  const studentReport = useCallback((studentId, range = "week") => {
    const now = new Date();
    const from = new Date(now); from.setDate(now.getDate() - (range === "week" ? 7 : 30));
    const fromISO = from.toISOString().slice(0, 10);
    const dates = Object.keys(attendance).filter((d) => d >= fromISO);
    let attended = 0, absent = 0;
    dates.forEach((d) => { const rec = attendance[d][studentId]; if (rec) { if (rec.status === "absent") absent++; else attended++; } });
    const total = attended + absent;
    const myGrades = grades.filter((g) => g.studentId === studentId);
    const avg = myGrades.length ? Math.round(myGrades.reduce((a, g) => a + (g.score / g.max) * 100, 0) / myGrades.length) : null;
    return {
      attended, absent, total,
      attendancePct: total ? Math.round((attended / total) * 100) : null,
      grades: myGrades.slice(-5).reverse(),
      avgGrade: avg,
      paid: isPaidThisMonth(studentId),
      commitment: total ? (attended / total >= 0.9 ? "Excellent" : attended / total >= 0.75 ? "Good" : "Needs attention") : "—",
    };
  }, [attendance, grades, isPaidThisMonth]);

  const resetDemo = useCallback(() => { clearAll(); window.location.reload(); }, []);

  const value = {
    route, go, session, login, logout,
    // domain state
    groups, students, lessons, announcements, attendance, grades, units, parents, subscriptions, receipts, notifications, sessions,
    // derived
    studentsByGroup, groupById, lessonsByGroup, currentStudent, currentParent, studentById,
    // groups
    saveGroup, deleteGroup, mergeGroups,
    // students
    saveStudent, deleteStudent, moveStudent,
    // post-lesson publish
    publishLesson, deleteLesson,
    // announcements
    saveAnnouncement, deleteAnnouncement,
    // attendance + approval
    mark, unmark, setStatus, approveSession, isApproved, attendanceRate, absenceList,
    addGrade,
    // content
    saveUnit, deleteUnit, reorderUnits, saveContentLesson, deleteContentLesson, reorderLessons, toggleLessonHidden, visibleUnits,
    // parents
    saveParent, deleteParent,
    // subscriptions + receipts
    subFor, isPaidThisMonth, overdueStudents, paidStudents, recordPayment, setFee, currentMonth,
    // notifications
    sendNotification, sendBulkNotifications,
    // reporting
    studentReport,
    // misc
    todayISO, resetDemo, CENTER_NAME,
  };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
