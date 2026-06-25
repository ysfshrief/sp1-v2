import React, { useState } from "react";
import { Plus, Pencil, Trash2, ChevronDown, ChevronRight, Eye, EyeOff, ArrowUp, ArrowDown, Video, FileText, Link2, Youtube, X, FolderPlus, BookOpen } from "lucide-react";
import { useStore } from "../context/store.jsx";
import { ConsoleShell } from "../components/ConsoleShell.jsx";
import { Card, Button, Chip, Modal, Field, Input, Select, Textarea, useToast, Empty } from "../components/ui.jsx";
import { youtubeId, youtubeThumb, driveId, guessKind } from "../data/media.js";
import { STAGES } from "../data/seed.js";

export function TeacherContent() {
  const { units, saveUnit, deleteUnit, reorderUnits, saveContentLesson, deleteContentLesson, reorderLessons, toggleLessonHidden } = useStore();
  const toast = useToast();
  const [openUnit, setOpenUnit] = useState(units[0]?.id || null);
  const [unitModal, setUnitModal] = useState(null);
  const [lessonModal, setLessonModal] = useState(null); // {unitId, lesson}

  const sortedUnits = [...units].sort((a, b) => a.order - b.order);

  const moveUnit = (idx, dir) => {
    const arr = sortedUnits.map((u) => u.id);
    const j = idx + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[idx], arr[j]] = [arr[j], arr[idx]];
    reorderUnits(arr);
  };
  const moveLesson = (unitId, lessons, idx, dir) => {
    const arr = [...lessons].sort((a, b) => a.order - b.order).map((l) => l.id);
    const j = idx + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[idx], arr[j]] = [arr[j], arr[idx]];
    reorderLessons(unitId, arr);
  };

  return (
    <ConsoleShell role="teacher" title="Units & lessons" subtitle="Build the course tree — videos, Drive files and resources"
      action={<Button icon={FolderPlus} onClick={() => setUnitModal({ stage: STAGES[5], title: "" })}>New unit</Button>}>
      {sortedUnits.length === 0 && <Empty icon={BookOpen} title="No units yet" body="Create your first unit, then add lessons with a YouTube video and Drive files." action={<Button icon={FolderPlus} onClick={() => setUnitModal({ stage: STAGES[5], title: "" })}>New unit</Button>} />}

      <div style={{ display: "grid", gap: 14 }}>
        {sortedUnits.map((u, ui) => {
          const expanded = openUnit === u.id;
          const lessons = [...u.lessons].sort((a, b) => a.order - b.order);
          return (
            <Card key={u.id} pad={0} style={{ overflow: "hidden" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 18px", background: expanded ? "var(--green)" : "var(--paper)", color: expanded ? "#FBF9F4" : "var(--ink)", transition: "background .2s" }}>
                <button onClick={() => setOpenUnit(expanded ? null : u.id)} style={{ background: "none", border: "none", display: "flex", alignItems: "center", gap: 10, flex: 1, textAlign: "left", color: "inherit", cursor: "pointer", minWidth: 0 }}>
                  {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: "'Fraunces',serif", fontSize: 18, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{u.title}</div>
                    <div style={{ fontSize: 12, color: expanded ? "#C7D6CC" : "var(--muted)" }}>{u.stage} · {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}</div>
                  </div>
                </button>
                <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                  <button title="Move up" onClick={() => moveUnit(ui, -1)} style={iconBtnShell(expanded)}><ArrowUp size={15} /></button>
                  <button title="Move down" onClick={() => moveUnit(ui, 1)} style={iconBtnShell(expanded)}><ArrowDown size={15} /></button>
                  <button title="Edit unit" onClick={() => setUnitModal(u)} style={iconBtnShell(expanded)}><Pencil size={15} /></button>
                  <button title="Delete unit" onClick={() => { deleteUnit(u.id); toast("Unit deleted", "brass"); }} style={iconBtnShell(expanded)}><Trash2 size={15} /></button>
                </div>
              </div>

              {expanded && (
                <div style={{ padding: 16 }}>
                  {lessons.length === 0 && <p style={{ color: "var(--muted)", fontSize: 14, padding: "8px 4px 16px" }}>No lessons yet in this unit.</p>}
                  <div style={{ display: "grid", gap: 10 }}>
                    {lessons.map((l, li) => {
                      const yt = youtubeId(l.youtube);
                      return (
                        <div key={l.id} style={{ display: "flex", gap: 12, padding: 12, borderRadius: 12, border: "1px solid var(--line)", background: l.hidden ? "var(--ivory-2)" : "var(--ivory)", opacity: l.hidden ? .7 : 1 }}>
                          <div style={{ width: 92, height: 60, borderRadius: 8, overflow: "hidden", flexShrink: 0, background: "var(--green)", display: "grid", placeItems: "center" }}>
                            {yt ? <img src={youtubeThumb(l.youtube)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Video size={22} color="#E4D2A8" />}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                              <span style={{ fontWeight: 700, color: "var(--green)", fontSize: 14.5 }}>{l.title}</span>
                              {l.hidden && <Chip tone="ink">Hidden</Chip>}
                              {l.publishAt && l.publishAt > new Date().toISOString().slice(0, 10) && <Chip tone="brass" dot>Scheduled {l.publishAt}</Chip>}
                            </div>
                            <div style={{ display: "flex", gap: 12, marginTop: 6, fontSize: 12, color: "var(--muted)", flexWrap: "wrap" }}>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Youtube size={13} color={yt ? "var(--red)" : "var(--muted)"} /> {yt ? "Video" : "No video"}</span>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><FileText size={13} color="var(--sage)" /> {l.driveFiles?.length || 0} files</span>
                            </div>
                          </div>
                          <div style={{ display: "flex", gap: 4, flexShrink: 0, alignItems: "flex-start", flexWrap: "wrap" }}>
                            <button title="Up" onClick={() => moveLesson(u.id, lessons, li, -1)} style={iconBtn}><ArrowUp size={14} color="var(--green)" /></button>
                            <button title="Down" onClick={() => moveLesson(u.id, lessons, li, 1)} style={iconBtn}><ArrowDown size={14} color="var(--green)" /></button>
                            <button title={l.hidden ? "Show" : "Hide"} onClick={() => toggleLessonHidden(u.id, l.id)} style={iconBtn}>{l.hidden ? <Eye size={14} color="var(--green)" /> : <EyeOff size={14} color="var(--green)" />}</button>
                            <button title="Edit" onClick={() => setLessonModal({ unitId: u.id, lesson: { ...l } })} style={iconBtn}><Pencil size={14} color="var(--green)" /></button>
                            <button title="Delete" onClick={() => { deleteContentLesson(u.id, l.id); toast("Lesson deleted", "brass"); }} style={{ ...iconBtn, borderColor: "#EBC9C0", background: "var(--red-soft)" }}><Trash2 size={14} color="var(--red)" /></button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <Button size="sm" variant="ghost" icon={Plus} onClick={() => setLessonModal({ unitId: u.id, lesson: { title: "", youtube: "", driveFiles: [], resources: [], hidden: false, publishAt: "" } })} style={{ marginTop: 12 }}>Add lesson</Button>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {unitModal && <UnitModal unit={unitModal} onClose={() => setUnitModal(null)} onSave={(u) => { saveUnit(u); setUnitModal(null); toast(u.id ? "Unit updated" : "Unit created", "green"); }} />}
      {lessonModal && <LessonModal data={lessonModal} onClose={() => setLessonModal(null)} onSave={(lesson) => { saveContentLesson(lessonModal.unitId, lesson); setLessonModal(null); toast("Lesson saved", "green"); }} />}
    </ConsoleShell>
  );
}

function UnitModal({ unit, onClose, onSave }) {
  const [form, setForm] = useState(unit);
  return (
    <Modal open onClose={onClose} title={unit.id ? "Edit unit" : "New unit"}>
      <Field label="Unit title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Unit 1 — Reported Speech" /></Field>
      <Field label="Stage"><Select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })}>{STAGES.map((s) => <option key={s}>{s}</option>)}</Select></Field>
      <div style={{ display: "flex", gap: 12 }}><Button full onClick={() => form.title.trim() && onSave(form)}>Save unit</Button><Button variant="ghost" onClick={onClose}>Cancel</Button></div>
    </Modal>
  );
}

function LessonModal({ data, onClose, onSave }) {
  const [form, setForm] = useState(data.lesson);
  const [fileUrl, setFileUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const yt = youtubeId(form.youtube);

  const addFile = () => {
    if (!driveId(fileUrl)) return;
    const name = fileName.trim() || "Drive file";
    setForm((f) => ({ ...f, driveFiles: [...(f.driveFiles || []), { id: "DF" + Date.now(), url: fileUrl, name, kind: guessKind(name) }] }));
    setFileUrl(""); setFileName("");
  };
  const removeFile = (id) => setForm((f) => ({ ...f, driveFiles: f.driveFiles.filter((x) => x.id !== id) }));

  return (
    <Modal open onClose={onClose} title={data.lesson.id ? "Edit lesson" : "New lesson"} wide>
      <Field label="Lesson title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Lesson 1 — Statements" /></Field>

      <Field label="YouTube video URL" hint={yt ? "✓ Video detected — students watch it embedded, no leaving the site" : "Paste a YouTube link (watch, youtu.be, embed or shorts)"}>
        <Input value={form.youtube} onChange={(e) => setForm({ ...form, youtube: e.target.value })} placeholder="https://www.youtube.com/watch?v=..." />
      </Field>
      {yt && <div style={{ marginBottom: 16, borderRadius: 12, overflow: "hidden", border: "1px solid var(--line)", aspectRatio: "16/9", maxWidth: 360 }}>
        <iframe title="preview" src={`https://www.youtube.com/embed/${yt}`} style={{ width: "100%", height: "100%", border: "none" }} allowFullScreen />
      </div>}

      <div style={{ fontSize: 13, fontWeight: 700, color: "var(--green)", marginBottom: 8 }}>Google Drive files</div>
      <div style={{ display: "grid", gap: 8, marginBottom: 12 }}>
        {(form.driveFiles || []).map((f) => (
          <div key={f.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", background: "var(--ivory)", borderRadius: 10, border: "1px solid var(--line)" }}>
            <FileText size={16} color={driveId(f.url) ? "var(--sage)" : "var(--red)"} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--green)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.name}</div>
              <div style={{ fontSize: 11, color: "var(--muted)" }}>{driveId(f.url) ? "Drive · " + f.kind : "Invalid Drive link"}</div>
            </div>
            <button onClick={() => removeFile(f.id)} style={{ width: 28, height: 28, borderRadius: 7, border: "none", background: "var(--red-soft)", display: "grid", placeItems: "center" }}><X size={14} color="var(--red)" /></button>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 8, marginBottom: 6 }} className="lesson-file-add">
        <Input value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="File name (e.g. Worksheet.pdf)" />
        <Input value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} placeholder="Google Drive link" />
        <Button icon={Link2} onClick={addFile} disabled={!driveId(fileUrl)}>Add</Button>
      </div>
      <p style={{ fontSize: 11.5, color: "var(--muted)", marginBottom: 16 }}>Only Google Drive links are accepted. Paste the share link; the system extracts the file automatically.</p>

      <Field label="Resources / notes (optional)"><Textarea value={(form.resources || []).join("\n")} onChange={(e) => setForm({ ...form, resources: e.target.value.split("\n").filter(Boolean) })} placeholder="One note per line" style={{ minHeight: 60 }} /></Field>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Field label="Schedule publish date" hint="Leave empty to publish now"><Input type="date" value={form.publishAt || ""} onChange={(e) => setForm({ ...form, publishAt: e.target.value })} /></Field>
        <Field label="Visibility">
          <Select value={form.hidden ? "hidden" : "visible"} onChange={(e) => setForm({ ...form, hidden: e.target.value === "hidden" })}><option value="visible">Visible to students</option><option value="hidden">Hidden</option></Select>
        </Field>
      </div>

      <div style={{ display: "flex", gap: 12 }}><Button full onClick={() => form.title.trim() && onSave(form)}>Save lesson</Button><Button variant="ghost" onClick={onClose}>Cancel</Button></div>
    </Modal>
  );
}

const iconBtn = { width: 30, height: 30, borderRadius: 8, border: "1px solid var(--line)", background: "var(--paper)", display: "grid", placeItems: "center", cursor: "pointer" };
const iconBtnShell = (light) => ({ width: 30, height: 30, borderRadius: 8, border: light ? "1px solid rgba(255,255,255,.25)" : "1px solid var(--line)", background: light ? "rgba(255,255,255,.1)" : "var(--paper)", color: light ? "#FBF9F4" : "var(--green)", display: "grid", placeItems: "center", cursor: "pointer" });
