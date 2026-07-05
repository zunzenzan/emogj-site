const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

const EMOJI_DIR = path.join(__dirname, "emogj");
const PUBLIC_DIR = path.join(__dirname, "public");

// Estensioni immagine supportate
const VALID_EXT = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"];

// Assicura che la cartella emogj esista
if (!fs.existsSync(EMOJI_DIR)) {
  fs.mkdirSync(EMOJI_DIR, { recursive: true });
}

// API: restituisce la lista aggiornata delle emoji presenti nella cartella
app.get("/api/emoji", (req, res) => {
  fs.readdir(EMOJI_DIR, (err, files) => {
    if (err) {
      return res.status(500).json({ error: "Impossibile leggere la cartella emogj" });
    }

    const emoji = files
      .filter((file) => VALID_EXT.includes(path.extname(file).toLowerCase()))
      .map((file) => {
        const stats = fs.statSync(path.join(EMOJI_DIR, file));
        return {
          name: path.basename(file, path.extname(file)),
          file: file,
          url: `/emogj/${encodeURIComponent(file)}`,
          addedAt: stats.mtimeMs,
        };
      })
      .sort((a, b) => b.addedAt - a.addedAt); // le piu' recenti prima

    res.json(emoji);
  });
});

// Serve i file statici del frontend
app.use(express.static(PUBLIC_DIR));

// Serve le immagini della cartella emogj
app.use("/emogj", express.static(EMOJI_DIR));

app.listen(PORT, () => {
  console.log(`✅ Sito emogj online su http://localhost:${PORT}`);
  console.log(`📁 Aggiungi le immagini in: ${EMOJI_DIR}`);
});
