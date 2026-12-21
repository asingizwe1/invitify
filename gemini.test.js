import test from "node:test";
import assert from "node:assert/strict";
import config from "./vite.config.js";
test("Gemini middleware sends structured request and returns editable fields", async (t) => {
  process.env.GEMINI_API_KEY = "dummy";
  let handler;
  config({ mode: "test" }).plugins[0].configureServer({
    middlewares: {
      use(path, fn) {
        handler = fn;
      },
    },
  });
  const draft = {
    title: "Party",
    message: "Family dinner",
    date: "2026-12-25",
    time: "18:00",
    place: "Kampala",
    occasion: "Christmas",
    scene: "Festive",
    light: "Night",
    subject: "None",
    art: [],
    color: "Pine",
    speed: 1,
    mood: "Cozy",
    snow: true,
  };
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.match(url, /generateContent$/);
    assert.equal(opts.headers["x-goog-api-key"], "dummy");
    assert.match(opts.body, /slow dance/);
    return Response.json({
      candidates: [
        {
          content: {
            parts: [
              {
                text: JSON.stringify({
                  ...draft,
                  date: "2027-01-03",
                  time: "09:00",
                  place: "Made up",
                }),
              },
            ],
          },
        },
      ],
    });
  });
  let result;
  await handler(
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      setEncoding() {},
      async *[Symbol.asyncIterator]() {
        yield JSON.stringify({ instruction: "slow dance", draft });
      },
    },
    {
      setHeader() {},
      end(x) {
        result = JSON.parse(x);
      },
    },
  );
  assert.deepEqual(result, draft);
});
