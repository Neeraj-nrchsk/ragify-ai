// import llm from './src/llm.js'

// let prompt = "what is the unused leavs of the novabyte company ";

// let response = await llm(prompt);

// console.log(response);

import express from "express";
import multer from "multer";
import mammoth from "mammoth";
import pdf from "pdf-parse/lib/pdf-parse.js";
import { ChatGroq } from "@langchain/groq";
import getLlmResponse from "./src/llm.js";
import { getVectorStore } from "./src/pinecone.js";

const app = express();
const upload = multer({ limits: { fileSize: 3 * 1024 * 1024 } });

// reads the text of an optional attached file
async function readFile(file) {
  const name = file.originalname.toLowerCase();
  if (name.endsWith(".pdf")) return (await pdf(file.buffer)).text;
  if (name.endsWith(".docx")) return (await mammoth.extractRawText({ buffer: file.buffer })).value;
  if (/\.(jpe?g|png)$/.test(name)) {
    const vision = new ChatGroq({ model: "qwen/qwen3.8-27b", temperature: 0 });
    const url = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;
    const res = await vision.invoke([
      {
        role: "user",
        content: [
          { type: "text", text: "Write all text in this image, then describe it." },
          { type: "image_url", image_url: { url } },
        ],
      },
    ]);
    return res.content.replace(/<think>[\s\S]*?<\/think>/g, "");
  }
  throw new Error("Unsupported file type");
}

app.post("/api/chat", upload.single("file"), async (req, res) => {
  try {
    const { question, history = "[]" } = req.body;
    const fileText = req.file ? (await readFile(req.file)).slice(0, 10000) : "";

    const vectorStore = await getVectorStore();
    const result = await vectorStore.similaritySearch(question, 3);
    const context = result.map((docs) => docs.pageContent).join("\n");

    const past = JSON.parse(history)
      .slice(-10)
      .map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.context ? `${m.text}\n\nAttached file:\n${m.context}` : m.text,
      }));

    const answer = await getLlmResponse([
      {
        role: "system",
        content: `You are a helpful assistant. Use the context below when it is relevant to the question. Otherwise answer normally.\n\ncontext:\n${context}`,
      },
      ...past,
      {
        role: "user",
        content: fileText ? `${question}\n\nAttached file:\n${fileText}` : question,
      },
    ]);

    res.json({ answer, fileText });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));