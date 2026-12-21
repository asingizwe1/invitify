export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/api/design") {
      if (
        req.method !== "POST" ||
        req.headers.get("content-type") !== "application/json" ||
        req.headers.get("sec-fetch-site") === "cross-site"
      )
        return Response.json({ error: "Invalid request" }, { status: 400 });
      try {
        const raw = await req.text();
        if (raw.length > 5000) throw Error();
        return await design(
          JSON.parse(raw),
          env.GEMINI_API_KEY,
          env.GEMINI_MODEL,
        );
      } catch {
        return Response.json({ error: "Invalid invitation" }, { status: 400 });
      }
    }
    const item = assets[url.pathname === "/" ? "/index.html" : url.pathname];
    if (!item) return new Response("Missing", { status: 404 });
    return new Response(
      Uint8Array.from(atob(item[1]), (x) => x.charCodeAt(0)),
      {
        headers: {
          "Content-Type": item[0],
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  },
};
