//import library yang dibutuhkan
import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

//tambahan setup untuk import style
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

//memasukkan express ke variable
const app = express();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

//memasukkan gemini 2.5 flash ke variable GEMINI_MODEL
const GEMINI_MODEL = "gemini-2.5-flash";

//menggunakan library cors, karena akan kita akses express api dari frontend
app.use(cors());

//menggunakan express.json() karena akan kita mengakses input dan output json
app.use(express.json());

//tambahan middleware untuk server akan file static frontend
app.use(express.static(path.join(__dirname, "public")));

//memasukkan 3000 sebagai nomor PORT, kalau tidak bisa diakses ubah ke PORT berikutnya.
const port = 3001;

//ketika dijalankan dia akan menulis di console: Server ready on....
app.listen(port, () => {
  console.log(`Server ready on http://localhost:${port}`);
});

//fungsi pengecekan isi response dari gemini sdk
function extractText(resp) {
  try {
    const text = resp?.response?.candidates?.[0]?.content?.parts?.[0]?.text ?? resp?.candidates?.[0]?.content?.parts?.[0]?.text ?? resp?.candidates?.[0]?.content?.text;

    return text ?? JSON.stringify(resp, null, 2);
  } catch (err) {
    console.log("Error extracting text:", err);
    return JSON.stringify(resp, null, 2);
  }
}

//API CHAT
app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;
    if (!Array.isArray(messages)) throw new Error("Messages must be an array");
    const contents = messages.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.content }],
    }));
    const resp = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
    });
    res.json({ result: extractText(resp) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
