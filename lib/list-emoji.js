const fs = require("fs");
const path = require("path");

const EMOJI_DIR = path.join(__dirname, "..", "emogj");
const VALID_EXT = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"];

function listEmoji() {
  return fs.readdirSync(EMOJI_DIR)
    .filter((f) => VALID_EXT.includes(path.extname(f).toLowerCase()))
    .map((file) => {
      const st = fs.statSync(path.join(EMOJI_DIR, file));
      return {
        name: path.basename(file, path.extname(file)),
        file,
        url: `emogj/${encodeURIComponent(file)}`,
        size: st.size,
        addedAt: Math.round(st.mtimeMs),
      };
    })
    .sort((a, b) => b.addedAt - a.addedAt);
}

module.exports = { listEmoji, EMOJI_DIR };
