// Crea la versione statica in /dist (per GitHub Pages o qualsiasi hosting statico)
const fs = require("fs");
const path = require("path");
const { listEmoji, EMOJI_DIR } = require("./lib/list-emoji");

const DIST = path.join(__dirname, "dist");
fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(path.join(__dirname, "public"), DIST, { recursive: true });
fs.cpSync(EMOJI_DIR, path.join(DIST, "emogj"), { recursive: true });
const list = listEmoji();
fs.writeFileSync(path.join(DIST, "emoji.json"), JSON.stringify({ updatedAt: Date.now(), emoji: list }));
fs.writeFileSync(path.join(DIST, ".nojekyll"), "");
console.log(`✅ dist/ pronta con ${list.length} emoji`);
