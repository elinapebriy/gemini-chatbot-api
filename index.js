// import library yang dibutuhkan
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

//tambahan setup untuk import style
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename); 

// memasukan express ke variable app
const app = express();

//Mengakses GoogleGenAI dengan API Key dari file .env. lalu dialiskan ke variable ai
const ai = new GoogleGenAI({ apikey: process.env.GEMINI_API_KEY});

//memasukan gemini 2.5 
const GEMINI_MODEL = "gemini-2.5-flash";

//menggunakan library cors, karena akan kita akses express api frontend
app.use(cors());

//menggunakan express.json() karena akan kita hasilkan output json
app.use(express.json());

//menggunakan express.json() karena akan kita akses express 
app.use(express.static(path.join(__dirname, 'public')));

//MEMASUKAN 3000 SEBAGAI NOMOR port
const PORT = 3000;

//ketika dijalankan dia akan menulis di console: Server ready on ...
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));
// fungsi pengecekan isi response dari gemini sdk
function extractText(resp) {
    try {
        const text =
            resp?.response?.candidates?.[0]?.content?.parts?.[0]?.text ??
            resp?.candidates?.[0]?.content?.parts?.[0]?.text ??
            resp?.response?.candidates?.[0]?.content?.text;

        return text ?? JSON.stringify(resp, null, 2);
    } catch (err) {
        console.log("Error extracting text:", err);
        return JSON.stringify(resp, null, 2);
    }
}

app.post('/api/chat', async (req, res) => {
    try {
        const { messages } = req.body;
        if(!Array.isArray(messages)) throw new Error("Messages must be an array");
        const contents = messages.map(msg => ({
            role: msg.role,
            parts: [{text: msg.content}]
        }));
        const resp = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents
        });
        res.json({ result: extractText(resp)});
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});