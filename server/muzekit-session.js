// The session route from Muzekit's setup guide (https://muzekit.com/docs/quick-start).
// It reads req.user, which server/app.js sets: swap in your own sign-in there.

export function addMuzekitSession(app) {
  // Add to your Express app (Node 18+). Needs express.json() only if you send a body.
  app.post("/api/muzekit-session", async (req, res) => {
    const user = req.user; // Your signed-in user: replace with your own auth
    if (!user) return res.status(401).json({ error: "Sign in first" });
    const response = await fetch("https://api.muzekit.com/v1/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.MUZEKIT_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ user: { id: String(user.id), name: user.name, email: user.email }, mode: "design" }),
    });
    const session = await response.json();
    if (!response.ok) throw new Error(`Muzekit: ${session.error?.message} (${session.error?.code})`);
    res.json({ client_secret: session.client_secret });
  });
}
