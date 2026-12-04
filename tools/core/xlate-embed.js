/* Puts core xlate (tools/core/xlate.js + xlate.css) into app.js and index.html between the "core xlate BEGIN/END" marks.
   Edit only the two files in tools/core/, then run  node tools/core/xlate-embed.js . PhasaKAO/JeyCampus copy the same two files. */
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..", "..");
const put = (file, begin, end, body, before) => {
  const p = path.join(root, file); let s = fs.readFileSync(p, "utf8"); const blk = begin + "\n" + body.trim() + "\n" + end;
  const i = s.indexOf(begin), j = s.indexOf(end);
  if (i >= 0 && j > i) s = s.slice(0, i) + blk + s.slice(j + end.length);
  else { const k = before ? s.lastIndexOf(before) : s.length; s = s.slice(0, k) + blk + (before ? "" : "\n") + s.slice(k); }
  fs.writeFileSync(p, s); console.log(file, "ok");
};
put("app.js", "/* core xlate BEGIN: from tools/core/xlate.js (node tools/core/xlate-embed.js); do not edit between BEGIN and END */", "/* core xlate END */", fs.readFileSync(path.join(__dirname, "xlate.js"), "utf8"));
put("index.html", "<style>/* core xlate BEGIN: from tools/core/xlate.css (node tools/core/xlate-embed.js); do not edit between BEGIN and END */", "/* core xlate END */</style>", fs.readFileSync(path.join(__dirname, "xlate.css"), "utf8"), "</head>");
