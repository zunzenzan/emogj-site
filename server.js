const express = require("express");
const fs = require("fs");
const path = require("path");
const { listEmoji, EMOJI_DIR } = require("./lib/list-emoji");

const app = express();
const PORT = process.env.PORT || 5000;
const PUBLIC_DIR = path.join(__dirname, "public");

if (!fs.existsSync(EMOJI_DIR)) fs.mkdirSync(EMOJI_DIR, { recursive: true });

// API: lista aggiornata delle emoji (le più recenti prima)
app.get("/api/emoji", (req, res) => {
  try {
    res.set("Cache-Control", "no-store").json(listEmoji());
  } catch {
    res.status(500).json({ error: "Impossibile leggere la cartella emogj" });
  }
});

// Download forzato: /download/nomefile.gif
app.get("/download/:file", (req, res) => {
  const file = path.basename(req.params.file);
  const full = path.join(EMOJI_DIR, file);
  if (!fs.existsSync(full)) return res.status(404).send("Non trovata");
  res.download(full, file);
});

app.use(express.static(PUBLIC_DIR));
app.use("/emogj", express.static(EMOJI_DIR, { maxAge: "7d" }));

app.listen(PORT, () => {
  console.log(`✅ Sito emogj online su http://localhost:${PORT}`);
  console.log(`📁 Aggiungi le immagini in: ${EMOJI_DIR}`);
});
