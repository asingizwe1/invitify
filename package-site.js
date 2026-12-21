import fs from "node:fs";
const assets = {};
for (let file of [
  "index.html",
  ...fs.readdirSync("dist/assets").map((f) => "assets/" + f),
]) {
  assets["/" + file] = [
    {
      html: "text/html; charset=utf-8",
      js: "text/javascript",
      css: "text/css",
      woff: "font/woff",
      woff2: "font/woff2",
    }[file.split(".").pop()],
    fs.readFileSync("dist/" + file, "base64"),
  ];
}
fs.mkdirSync("dist/server", { recursive: true });
fs.cpSync(".openai", "dist/.openai", { recursive: true });
fs.writeFileSync(
  "dist/server/index.js",
  fs.readFileSync("design.js", "utf8").replace("export async", "async") +
    "\nconst assets=" +
    JSON.stringify(assets) +
    ";\n" +
    fs.readFileSync("worker.js", "utf8"),
);
fs.rmSync("dist/assets", { recursive: true });
fs.unlinkSync("dist/index.html");
