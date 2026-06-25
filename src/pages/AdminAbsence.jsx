import React, { useState } from "react";
import { ClipboardCheck, Send, BadgeCheck, UserX } from "lucide-react";
import { useStore } from "../context/store.jsx";
import { AdminShell } from "../components/AdminShell.jsx";
import { Card, Button, Chip, Select, Avatar, useToast, Empty } from "../components/ui.jsx";
import { fmtTime } from "../data/seed.js";

export function AdminAbsence() {
  const { groups, students, attendance, setStatus, approveSession, isApproved, sendNotification, todayISO } = useStore();
  const toast = useToast();
  const [groupId, setGroupId] = useState(groups[0]?.id);
  const [date, setDate] = useState(todayISO());

  const roster = students.filter((s) => s.groupId === groupId);
  const day = attendance[date] || {};
  const approved = isApproved(groupId, date);

  // derive status per student
  const withStatus = roster.map((s) => {
    const rec = day[s.id];
    const status = rec ? (rec.status || "present") : "absent";
    return { ...s, status, at: rec?.at };
  });
  const absentList = withStatus.filter((s) => s.status === "absent");
  const presentList = withStatus.filter((s) => s.status !== "absent");

  const cycle = (s) => {
    // present -> late -> absent -> present
    const order = { present: "late", late: "absent", absent: "present" };
    setStatus(s.id, order[s.status], date);
  };

  const approve = () => { approveSession(groupId, date); toast("Attendance approved & locked", "green"); };
  const notifyAbsent = () => {
    absentList.forEach((s) => sendNotification({ type: "absence", studentId: s.id, channel: "whatsapp", message: `${s.name} was absent on ${date}.` }));
    toast(`Absence notifications queued for ${absentList.length}`, "green");
  };

  return (
    <AdminShell title="Absence review" subtitle="Review, correct late arrivals, approve, then notify"
      action={<div style={{ display: "flex", gap: 8 }}>
        <Select value={groupId} onChange={(e) => setGroupId(e.target.value)} style={{ maxWidth: 200 }}>{groups.map((g) => <option key={g.id} value={g.id}>{g.code} — {g.stage}</option>)}</Select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ padding: "10px 12px", borderRadius: 11, border: "1px solid var(--line)", background: "var(--ivory)", fontSize: 14 }} />
      </div>}>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 20 }} className="admin-4">
        <Card pad={18}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><BadgeCheck size={20} color="#0F7B3E" /><div><div style={{ fontFamily: "'Fraunces',serif", fontSize: 26, color: "var(--green)", lineHeight: 1 }}>{presentList.length}</div><div style={{ fontSize: 12, color: "var(--muted)" }}>present / late</div></div></div></Card>
        <Card pad={18}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><UserX size={20} color="var(--red)" /><div><div style={{ fontFamily: "'Fraunces',serif", fontSize: 26, color: "var(--green)", lineHeight: 1 }}>{absentList.length}</div><div style={{ fontSize: 12, color: "var(--muted)" }}>absent</div></div></div></Card>
        <Card pad={18}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><ClipboardCheck size={20} color="var(--brass)" /><div><div style={{ fontFamily: "'Fraunces',serif", fontSize: 17, color: "var(--green)", lineHeight: 1.1 }}>{approved ? "Approved" : "Pending"}</div><div style={{ fontSize: 12, color: "var(--muted)" }}>session status</div></div></div></Card>
      </div>

      {approved && <Card pad={14} style={{ marginBottom: 18, background: "#DEF1E5", borderColor: "#BfE3CD" }}><div style={{ display: "flex", alignItems: "center", gap: 10, color: "#0F7B3E", fontWeight: 600, fontSize: 14 }}><BadgeCheck size={18} /> This session is approved. Status changes are locked, but you can still send notifications.</div></Card>}

      <Card pad={0} style={{ overflow: "hidden", marginBottom: 18 }}>
        <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--line)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ fontSize: 17, color: "var(--green)" }}>Roster — tap a status to change it</h3>
          <span className="mono" style={{ fontSize: 12, color: "var(--muted)" }}>{new Date(date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</span>
        </div>
        {roster.length === 0 ? <Empty icon={UserX} title="No students in this group" body="Pick another group." /> :
          withStatus.map((s, i) => (
            <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 18px", borderBottom: i < withStatus.length - 1 ? "1px solid var(--line)" : "none" }}>
              <Avatar name={s.name} size={34} />
              <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 14, fontWeight: 600, color: "var(--green)" }}>{s.name}</div><div className="mono" style={{ fontSize: 11.5, color: "var(--muted)" }}>{s.code}{s.at ? " · " + s.at : ""}</div></div>
              <button disabled={approved} onClick={() => cycle(s)} style={{ border: "none", background: "none", cursor: approved ? "default" : "pointer", opacity: approved ? .7 : 1 }}>
                {s.status === "present" && <Chip tone="green" dot>Present</Chip>}
                {s.status === "late" && <Chip tone="brass" dot>Late</Chip>}
                {s.status === "absent" && <Chip tone="red" dot>Absent</Chip>}
              </button>
            </div>
          ))}
      </Card>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {!approved && <Button icon={BadgeCheck} onClick={approve} disabled={roster.length === 0}>Approve attendance</Button>}
        <Button variant={approved ? "primary" : "ghost"} icon={Send} onClick={notifyAbsent} disabled={absentList.length === 0}>Send absence notification ({absentList.length})</Button>
      </div>
    </AdminShell>
  );
}
