/** Grab the current video frame as a JPEG data URL, scaled so the long side is at most maxSide. */
export function captureFrame(video: HTMLVideoElement, maxSide = 1024, quality = 0.75): string | null {
  const { videoWidth: w, videoHeight: h } = video;
  if (!w || !h) return null;

  const scale = Math.min(1, maxSide / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  // The preview is mirrored with CSS for the front camera; the capture is not,
  // so text stays readable.
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', quality);
}
