export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const track = String(body.track || "general").trim();
    const source_tab = String(body.source_tab || "registration").trim();
    const track_type = String(body.track_type || track).trim();

    if (!name || name.length < 2) {
      return res.status(400).json({ error: "Please enter a valid name." });
    }

    if (!email || !email.includes("@")) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }

    const rawUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "";
    const supabaseUrl = rawUrl.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
    const supabaseKey = (
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      process.env.VITE_SUPABASE_ANON_KEY ||
      ""
    ).trim();

    if (!supabaseUrl || !supabaseKey) {
      return res.status(500).json({ error: "Server Supabase configuration is missing." });
    }

    const response = await fetch(`${supabaseUrl}/rest/v1/registrations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Prefer: "return=representation"
      },
      body: JSON.stringify([{ name, email, track, source_tab, track_type }])
    });

    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { raw: text };
    }

    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.message || data?.error || data?.raw || "Failed to insert registration into Supabase.",
        details: data
      });
    }

    return res.status(201).json({
      success: true,
      registration: Array.isArray(data) ? data[0] || null : data
    });
  } catch (err) {
    return res.status(500).json({
      error: err.message || "Unexpected server error."
    });
  }
}
