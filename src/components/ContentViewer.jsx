import React, { useState } from "react";
import { Play, FileText, Download, ExternalLink, Eye, ChevronDown, ChevronRight, BookOpen } from "lucide-react";
import { useStore } from "../context/store.jsx";
import { Card, Chip, Empty, Modal } from "./ui.jsx";
import { youtubeEmbed, youtubeThumb, drivePreview, driveDownload, driveId } from "../data/media.js";

// Shows the published unit/lesson tree for a stage, with embedded video and Drive files.
export function ContentViewer({ stage }) {
  const { visibleUnits } = useStore();
  const units = visibleUnits(stage);
  const [openUnit, setOpenUnit] = useState(units[0]?.id || null);
  const [video, setVideo] = useState(null); // {embed,title}
  const [preview, setPreview] = useState(null); // {url,name}

  if (units.length === 0) return <Empty icon={BookOpen} title="No lessons published yet" body="When your teacher publishes lessons, they appear here with videos and files." />;

  return (
    <div style={{ display: "grid", gap: 14 }}>
      {units.map((u) => {
        const expanded = openUnit === u.id;
        return (
          <Card key={u.id} pad={0} style={{ overflow: "hidden" }}>
            <button onClick={() => setOpenUnit(expanded ? null : u.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "16px 18px", background: expanded ? "var(--green)" : "var(--paper)", color: expanded ? "#FBF9F4" : "var(--ink)", border: "none", textAlign: "left", cursor: "pointer" }}>
              {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "'Fraunces',serif", fontSize: 18, fontWeight: 600 }}>{u.title}</div>
                <div style={{ fontSize: 12, color: expanded ? "#C7D6CC" : "var(--muted)" }}>{u.lessons.length} {u.lessons.length === 1 ? "lesson" : "lessons"}</div>
              </div>
            </button>
            {expanded && (
              <div style={{ padding: 16, display: "grid", gap: 14 }}>
                {u.lessons.length === 0 && <p style={{ color: "var(--muted)", fontSize: 14 }}>No lessons here yet.</p>}
                {u.lessons.map((l) => {
                  const embed = youtubeEmbed(l.youtube);
                  return (
                    <div key={l.id} style={{ border: "1px solid var(--line)", borderRadius: 14, overflow: "hidden" }}>
                      <div style={{ padding: "12px 16px", background: "var(--ivory)", borderBottom: "1px solid var(--line)" }}>
                        <div style={{ fontWeight: 700, color: "var(--green)", fontSize: 15 }}>{l.title}</div>
                      </div>
                      <div style={{ padding: 16 }}>
                        {embed ? (
                          <button onClick={() => setVideo({ embed, title: l.title })} style={{ position: "relative", width: "100%", maxWidth: 420, aspectRatio: "16/9", borderRadius: 12, overflow: "hidden", border: "none", cursor: "pointer", padding: 0, display: "block" }}>
                            <img src={youtubeThumb(l.youtube)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            <span style={{ position: "absolute", inset: 0, background: "rgba(11,32,27,.32)", display: "grid", placeItems: "center" }}>
                              <span style={{ width: 56, height: 56, borderRadius: 99, background: "var(--red)", display: "grid", placeItems: "center", boxShadow: "var(--shadow)" }}><Play size={24} color="#fff" fill="#fff" /></span>
                            </span>
                          </button>
                        ) : null}

                        {l.driveFiles?.length > 0 && (
                          <div style={{ display: "grid", gap: 8, marginTop: embed ? 14 : 0 }}>
                            {l.driveFiles.map((f) => (
                              <div key={f.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", background: "var(--ivory)", borderRadius: 11, border: "1px solid var(--line)" }}>
                                <div style={{ width: 38, height: 38, borderRadius: 9, background: "var(--red-soft)", display: "grid", placeItems: "center", flexShrink: 0 }}><FileText size={18} color="var(--red)" /></div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ fontSize: 14, fontWeight: 600, color: "var(--green)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.name}</div>
                                  <div style={{ fontSize: 11.5, color: "var(--muted)" }}>Google Drive · {f.kind || "file"}</div>
                                </div>
                                <div style={{ display: "flex", gap: 6 }}>
                                  {drivePreview(f.url) && <button title="Preview" onClick={() => setPreview({ url: drivePreview(f.url), name: f.name })} style={fileBtn}><Eye size={15} color="var(--green)" /></button>}
                                  <a title="Open in Drive" href={f.url} target="_blank" rel="noopener noreferrer" style={fileBtn}><ExternalLink size={15} color="var(--green)" /></a>
                                  <a title="Download" href={driveDownload(f.url)} target="_blank" rel="noopener noreferrer" style={fileBtn}><Download size={15} color="var(--green)" /></a>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {l.resources?.length > 0 && (
                          <ul style={{ margin: "12px 0 0", paddingLeft: 18, color: "var(--muted)", fontSize: 13.5, lineHeight: 1.6 }}>
                            {l.resources.map((r, i) => <li key={i}>{r}</li>)}
                          </ul>
                        )}

                        {!embed && !(l.driveFiles?.length) && !(l.resources?.length) && <p style={{ color: "var(--muted)", fontSize: 13.5, margin: 0 }}>No materials attached to this lesson yet.</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        );
      })}

      {/* video modal */}
      <Modal open={!!video} onClose={() => setVideo(null)} title={video?.title || "Lesson video"} wide>
        {video && <div style={{ aspectRatio: "16/9", borderRadius: 12, overflow: "hidden" }}>
          <iframe title={video.title} src={video.embed} style={{ width: "100%", height: "100%", border: "none" }} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        </div>}
      </Modal>

      {/* drive preview modal */}
      <Modal open={!!preview} onClose={() => setPreview(null)} title={preview?.name || "Preview"} wide>
        {preview && <div style={{ height: "70vh", borderRadius: 12, overflow: "hidden", border: "1px solid var(--line)" }}>
          <iframe title="file preview" src={preview.url} style={{ width: "100%", height: "100%", border: "none" }} />
        </div>}
      </Modal>
    </div>
  );
}

const fileBtn = { width: 34, height: 34, borderRadius: 8, border: "1px solid var(--line)", background: "var(--paper)", display: "grid", placeItems: "center", textDecoration: "none" };
