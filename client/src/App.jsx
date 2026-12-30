import { useEffect, useRef, useState } from "react";
import "./App.css";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    const last = endRef.current?.previousElementSibling;
    last?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [messages, loading]);

  const add = (message) => setMessages((m) => [...m, message]);

  async function send(e) {
    e.preventDefault();
    const question = input.trim();
    if (!question || loading) return;
    const userMsg = { role: "user", text: question, fileName: file?.name };
    add(userMsg);
    setInput("");
    setFile(null);
    setLoading(true);
    try {
      const body = new FormData();
      body.append("question", question);
      body.append("history", JSON.stringify(messages));
      if (file) body.append("file", file);
      const res = await fetch("/api/chat", { method: "POST", body });
      if (!res.ok) throw new Error();
      const { answer, fileText } = await res.json();
      // keep the file text so follow-up questions can use it
      setMessages((m) => m.map((x) => (x === userMsg ? { ...x, context: fileText } : x)));
      add({ role: "bot", text: answer });
    } catch {
      add({ role: "bot", text: "Could not get an answer. Check the server terminal." });
    }
    setLoading(false);
  }

  return (
    <div className="app">
      <header>
        <h1>RAGify AI</h1>
      </header>

      <main>
        {messages.length === 0 && <p className="empty">Ask me anything.</p>}
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            {m.role === "bot" ? (
              <Markdown remarkPlugins={[remarkGfm]}>{m.text}</Markdown>
            ) : (
              m.text
            )}
            {m.fileName && `\n📎 ${m.fileName}`}
          </div>
        ))}
        {loading && <div className="msg bot">Thinking…</div>}
        <div ref={endRef} />
      </main>

      {file && (
        <div className="chip">
          📎 {file.name}
          <button onClick={() => setFile(null)} aria-label="Remove file">✕</button>
        </div>
      )}

      <form onSubmit={send}>
        <label className="attach" title="Attach a file (optional)">
          +
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.docx"
            onChange={(e) => {
              setFile(e.target.files[0] || null);
              e.target.value = "";
            }}
          />
        </label>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your question"
          aria-label="Your question"
        />
        <button disabled={loading || !input.trim()}>Send</button>
      </form>
    </div>
  );
}