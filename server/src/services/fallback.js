/** Run primary; if it fails and a backup exists, run that. If both fail, report the primary error. */
export async function withFallback(primary, backup) {
  try {
    return await primary();
  } catch (err) {
    if (!backup) throw err;
    console.warn('[vision] Groq failed, trying Gemini:', err?.message);
    try {
      return await backup();
    } catch (backupErr) {
      console.error('[vision] Gemini also failed:', backupErr?.message);
      throw err;
    }
  }
}
