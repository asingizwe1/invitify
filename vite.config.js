import { loadEnv } from "vite";
export default ({ mode }) => {
  const { GEMINI_API_KEY: key, GEMINI_MODEL: model = "gemini-3.5-flash" } =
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
        const properties = Object.fromEntries(
          ["title", "message", "place", "time", "date"].map((k) => [
            k,
            { type: "string" },
          ]),
        );
        for (const [k, values] of Object.entries({
          occasion: ["Christmas", "Birthday", "Graduation", "Celebration"],
          mood: ["Joyful", "Excited", "Cozy", "Playful", "Loving"],
          color: ["Midnight", "Berry", "Pine", "Plum"],
        }))
          properties[k] = { type: "string", enum: values };
        properties.speed = { type: "integer", minimum: 1, maximum: 3 };
        properties.snow = { type: "boolean" };
        const prompt =
          "Edit an animated invitation. Choose title (38 chars), personal greeting (44 chars), emotion, palette and motion speed 1-3 to suit the request. snow means floating particles. Keep unspecified fields especially place (42 chars), date YYYY-MM-DD and time HH:MM. Never invent event facts. " +
          JSON.stringify({ draft, instruction });
        const r = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/" +
            model +
            ":generateContent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": key,
            },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                responseMimeType: "application/json",
                responseJsonSchema: {
                  type: "object",
                  properties,
                  required: Object.keys(properties),
                },
              },
            }),
            signal: AbortSignal.timeout(30000),
          },
        );
        if (!r.ok)
          return fail(
            502,
            "Gemini returned " +
              r.status +
              ". Check the server key, model and quota.",
          );
        const data = JSON.parse(
          (await r.json()).candidates[0].content.parts.at(-1).text,
        );
        for (let [k, p] of Object.entries(properties))
          if (
            p.enum
              ? !p.enum.includes(data[k])
              : p.type === "integer"
                ? ![1, 2, 3].includes(data[k])
                : typeof data[k] !== p.type
          )
            throw Error();
        res.end(
          JSON.stringify(
            Object.fromEntries(
              Object.keys(properties).map((k) => [k, data[k]]),
            ),
          ),
        );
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
