export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const apiKey = (process.env.ELEVENLABS_API_KEY || "").trim();
  if (!apiKey) {
    return res.status(500).json({ error: "ELEVENLABS_API_KEY is missing on the server." });
  }

  try {
    const response = await fetch(
      "https://api.elevenlabs.io/v1/single-use-token/realtime_scribe",
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey
        }
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.token) {
      return res.status(response.status || 500).json({
        error: data?.detail?.message || data?.error || "Failed to create ElevenLabs token.",
        details: data
      });
    }

    return res.status(200).json({ token: data.token });
  } catch (err) {
    return res.status(500).json({
      error: err.message || "Unexpected error creating ElevenLabs token."
    });
  }
}
