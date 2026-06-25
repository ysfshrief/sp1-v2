// Extractors for YouTube + Google Drive links, and a receipt-number helper.

export function youtubeId(url) {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([\w-]{11})/,
    /(?:youtu\.be\/)([\w-]{11})/,
    /(?:youtube\.com\/embed\/)([\w-]{11})/,
    /(?:youtube\.com\/shorts\/)([\w-]{11})/,
  ];
  for (const p of patterns) { const m = url.match(p); if (m) return m[1]; }
  // bare id
  if (/^[\w-]{11}$/.test(url.trim())) return url.trim();
  return null;
}

export function youtubeEmbed(url) {
  const id = youtubeId(url);
  return id ? `https://www.youtube.com/embed/${id}` : null;
}

export function youtubeThumb(url) {
  const id = youtubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

// Google Drive: extract the file id from common link shapes.
export function driveId(url) {
  if (!url) return null;
  const patterns = [
    /\/file\/d\/([\w-]+)/,
    /[?&]id=([\w-]+)/,
    /\/d\/([\w-]+)/,
  ];
  for (const p of patterns) { const m = url.match(p); if (m) return m[1]; }
  return null;
}

export function drivePreview(url) {
  const id = driveId(url);
  return id ? `https://drive.google.com/file/d/${id}/preview` : null;
}

export function driveDownload(url) {
  const id = driveId(url);
  return id ? `https://drive.google.com/uc?export=download&id=${id}` : url;
}

// Guess a file kind from its name for the icon + preview affordance.
export function guessKind(name = "") {
  const n = name.toLowerCase();
  if (n.endsWith(".pdf")) return "pdf";
  if (/\.(png|jpe?g|gif|webp|heic)$/.test(n)) return "image";
  if (/\.(docx?|rtf|txt)$/.test(n)) return "doc";
  if (/\.(xlsx?|csv)$/.test(n)) return "sheet";
  if (/\.(pptx?|key)$/.test(n)) return "slides";
  if (/\.(mp4|mov|webm|mkv)$/.test(n)) return "video";
  return "file";
}
