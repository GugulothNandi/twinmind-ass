import { useState } from "react";

export default function ChatPanel({ chat, onSend, onExport }) {
  const [msg, setMsg] = useState("");
  return (
    <div className="panel">
      <h2>Chat</h2>
      <div className="scrollBox">
        {chat.map((m, i) => (
          <p key={i}>
            <b>{m.role}</b> {m.content}
          </p>
        ))}
      </div>
      <input value={msg} onChange={(e) => setMsg(e.target.value)} />
      <button onClick={() => onSend(msg)}>Send</button>
      <button onClick={onExport}>Export</button>
    </div>
  );
}
