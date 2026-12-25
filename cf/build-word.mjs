/* 把 word-core.js 併進小程式：node cf/build-word.mjs */
import fs from "fs"; const d = new URL("./", import.meta.url), r = f => fs.readFileSync(new URL(f, d), "utf8"), o = r("word-worker.src.js").replace("/*CORE*/", () => r("read-core.js").trim() + "\n" + r("word-core.js").trim());
fs.writeFileSync(new URL("word-worker.js", d), o); console.log("word-worker.js", o.length);
