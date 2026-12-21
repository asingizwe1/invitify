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
      ["occasion", "title", "message", "place", "time", "date"].map((k) => [
        k,
        { type: "string" },
      ]),
    );
    for (const [k, values] of Object.entries({
      scene: [
        "Park",
        "City",
        "Coast",
        "Mountains",
        "Cafe",
        "Studio",
        "Festive",
      ],
      subject: ["Walkers", "Couple", "Coffee", "Boat", "Illustration", "None"],
      light: ["Dawn", "Day", "Sunset", "Night"],
      mood: ["Joyful", "Excited", "Cozy", "Playful", "Loving"],
      color: ["Midnight", "Berry", "Pine", "Plum"],
    }))
      properties[k] = { type: "string", enum: values };
    properties.speed = { type: "integer", minimum: 1, maximum: 3 };
    properties.snow = { type: "boolean" };
    properties.art = {
      type: "array",
      maxItems: 18,
      items: {
        type: "object",
        properties: { fill: { type: "string" }, path: { type: "string" } },
        required: ["fill", "path"],
      },
    };
    const prompt =
      "Direct an animated invitation. Free text occasion: preserve it unless changing events. Select scene, light, subject based on the actual activity. City is a waterfront skyline. Park has a path. Choose Walkers for walks, Couple for romantic dates, Coffee for coffee, Boat for sailing. Use Festive only for standard Christmas, Birthday, Celebration or Graduation with subject None. For other events choose Illustration and draw a distinctive relevant object (e.g. chess knight, guitar, popcorn, soccer ball) in art, on Studio or relevant landscape. For Illustration produce 6 to 14 layered filled SVG paths forming ONE polished flat vector icon on a 200x200 local canvas, center (100,100), fit x,y 12..188. No backdrop or lettering. Each fill #RRGGBB, path uses absolute M L Q C Z only with spaces and numbers. Use bold silhouettes and highlights. For every other subject art must be []. Never add the venue, time or date to the title or greeting. Choose title (up to 38 chars), personal greeting (up to 44 chars), emotion, palette and motion speed 1-3 to suit the request. snow means floating particles. Keep unspecified fields especially place (42 chars), date YYYY-MM-DD and time HH:MM. Never invent event facts. " +
      JSON.stringify({
        draft: { ...draft, date: undefined, time: undefined, place: undefined },
        instruction,
      });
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
        k === "art"
          ? !Array.isArray(data.art) || data.art.length > 18
          : p.enum
            ? !p.enum.includes(data[k])
            : p.type === "integer"
              ? ![1, 2, 3].includes(data[k])
              : typeof data[k] !== p.type
      )
        throw Error();
    for (const k of ["date", "time", "place"]) data[k] = draft[k];
    data.art = data.art.filter(
      (a) =>
        /^#[0-9a-f]{6}$/i.test(a.fill) &&
        typeof a.path === "string" &&
        a.path.length <= 1500 &&
        /^\s*M[MLCQZmlcqzAaHhVvSsTt0-9., +\s-]+$/.test(a.path),
    );
    if (data.subject === "Illustration" && !data.art.length) throw Error();
    if (
      data.scene === "Festive" &&
      !/christmas|birthday|graduation|celebration/i.test(data.occasion)
    )
      data.scene = "Studio";
    return Response.json(
      Object.fromEntries(Object.keys(properties).map((k) => [k, data[k]])),
    );
  } catch {
    return fail(502, "Gemini could not complete this edit. Please try again.");
  }
}
