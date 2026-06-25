import React, { useState } from "react";
import { GraduationCap, Check } from "lucide-react";
import { useStore } from "../context/store.jsx";
import { ConsoleShell } from "../components/ConsoleShell.jsx";
import { Card, Button, Chip, Select, Input, Avatar, useToast, Empty } from "../components/ui.jsx";

export function TeacherGrades() {
  const { groups, studentsByGroup, grades, addGrade } = useStore();
  const toast = useToast();
  const [groupId, setGroupId] = useState(groups[0]?.id);
  const [label, setLabel] = useState("");
  const [max, setMax] = useState(20);
  const [scores, setScores] = useState({});

  const roster = studentsByGroup(groupId);

  const saveAll = () => {
    if (!label.trim()) { toast("Name the assessment first", "red"); return; }
    let n = 0;
    roster.forEach((s) => {
      const v = scores[s.id];
      if (v !== undefined && v !== "") { addGrade({ studentId: s.id, label, score: Number(v), max: Number(max), date: new Date().toISOString().slice(0, 10) }); n++; }
    });
    toast(`${n} grades saved`, "green");
    setScores({}); setLabel("");
  };

  return (
    <ConsoleShell role="teacher" title="Grades" subtitle="Enter marks for a group in one pass"
      action={<Select value={groupId} onChange={(e) => setGroupId(e.target.value)} style={{ maxWidth: 240 }}>{groups.map((g) => <option key={g.id} value={g.id}>{g.code} — {g.stage}</option>)}</Select>}>
      <Card pad={20} style={{ marginBottom: 18 }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr auto", gap: 12, alignItems: "end" }} className="grade-head">
          <div><div style={{ fontSize: 13, fontWeight: 700, color: "var(--green)", marginBottom: 7 }}>Assessment name</div><Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Unit 1 quiz" /></div>
          <div><div style={{ fontSize: 13, fontWeight: 700, color: "var(--green)", marginBottom: 7 }}>Out of</div><Input type="number" value={max} onChange={(e) => setMax(e.target.value)} /></div>
          <Button icon={Check} onClick={saveAll}>Save all</Button>
        </div>
      </Card>

      {roster.length === 0 ? <Empty icon={GraduationCap} title="No students in this group" body="Pick another group to enter grades." /> :
        <Card pad={0} style={{ overflow: "hidden" }}>
          {roster.map((s, i) => (
            <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 16px", borderBottom: i < roster.length - 1 ? "1px solid var(--line)" : "none" }}>
              <Avatar name={s.name} size={34} />
              <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 14, fontWeight: 600, color: "var(--green)" }}>{s.name}</div><div className="mono" style={{ fontSize: 11.5, color: "var(--muted)" }}>{s.code}</div></div>
              <input type="number" value={scores[s.id] ?? ""} onChange={(e) => setScores({ ...scores, [s.id]: e.target.value })} placeholder="—" style={{ width: 70, padding: "8px 10px", borderRadius: 9, border: "1px solid var(--line)", textAlign: "center", fontSize: 15, background: "var(--ivory)" }} />
              <span style={{ fontSize: 13, color: "var(--muted)" }}>/ {max}</span>
            </div>
          ))}
        </Card>}
    </ConsoleShell>
  );
}
