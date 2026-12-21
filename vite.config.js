import { design } from "./design.js";
import { loadEnv } from "vite";
export default ({ mode }) => {
  const { GEMINI_API_KEY: key, GEMINI_MODEL: model = "gemini-3.1-flash-lite" } =
    loadEnv(mode, process.cwd(), "GEMINI_");
  function setup(server) {
    server.middlewares.use("/api/design", async (req, res) => {
      res.setHeader("Content-Type", "application/json");
      const fail = (status, error) => {
        res.statusCode = status;
        res.end(JSON.stringify({ error }));
      };
      if (
        req.method !== "POST" ||
        req.headers["content-type"] !== "application/json" ||
        req.headers["sec-fetch-site"] === "cross-site"
      )
        return fail(400, "Invalid request");
      if (!key)
        return fail(
          503,
          "Set GEMINI_API_KEY in .env.local and restart the server to enable Gemini.",
        );
      try {
        let raw = "";
        req.setEncoding("utf8");
        for await (const chunk of req) {
          raw += chunk;
          if (raw.length > 5000) return fail(413, "Request too long");
        }
        const { instruction, draft } = JSON.parse(raw);
        const result = await design({ draft, instruction }, key, model);
        res.statusCode = result.status;
        res.end(await result.text());
      } catch {
        return fail(502, "Gemini could not complete this edit. Try again.");
      }
    });
  }
  return {
    plugins: [
      { name: "gemini", configureServer: setup, configurePreviewServer: setup },
    ],
  };
};
