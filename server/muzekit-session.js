// The session route from Muzekit's setup guide (https://muzekit.com/docs/quick-start).
// It reads req.user, which server/app.js sets: swap in your own sign-in there.

export function addMuzekitSession(app) {
  // Add to your Express app (Node 18+). Needs express.json() only if you send a body.
  app.post("/api/muzekit-session", async (req, res) => {
    const user = req.user; // Your signed-in user: replace with your own auth
    if (!user) return res.status(401).json({ error: "Sign in first" });
    try {
      const response = await fetch("https://api.muzekit.com/v1/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.MUZEKIT_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        // Name and email only when you have them: null and "" are refused (400).
        body: JSON.stringify({
          user: { id: String(user.id), ...(user.name && { name: user.name }), ...(user.email && { email: user.email }) },
          mode: "design",
        }),
      });
      const session = await response.json();
      if (!response.ok) return res.status(response.status).json({ error: session.error });
      res.json({ client_secret: session.client_secret });
    } catch (error) {
      res.status(502).json({ error: { code: "network", message: error.message } });
    }
  });
}
