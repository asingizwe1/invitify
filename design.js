export async function design(
  { draft, instruction },
  key,
  model = "gemini-3.1-flash-lite",
) {
  const fail = (status, error) => Response.json({ error }, { status });
  if (!key) return fail(503, "Gemini key missing");
  if (
    typeof instruction !== "string" ||
    !instruction.trim() ||
    instruction.length > 800
  )
    return fail(400, "Describe your edit in 800 characters or fewer.");
  try {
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
      "Edit an animated invitation. Choose title (up to 38 chars), personal greeting (up to 44 chars), emotion, palette and motion speed 1-3 to suit the request. snow means floating particles. Keep unspecified fields especially place (42 chars), date YYYY-MM-DD and time HH:MM. Never invent event facts. " +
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
    return Response.json(
      Object.fromEntries(Object.keys(properties).map((k) => [k, data[k]])),
    );
  } catch {
    return fail(502, "Gemini could not complete this edit. Please try again.");
  }
}
