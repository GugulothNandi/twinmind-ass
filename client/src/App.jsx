import { useState, useRef } from "react";
import { transcribe, getSuggestions, expandSuggestion, askChat } from "./api";

import TranscriptPanel from "./components/TranscriptPanel";
import SuggestionsPanel from "./components/SuggestionsPanel";
import ChatPanel from "./components/ChatPanel";
import SettingsModal from "./components/SettingsModal";

export default function App() {
  const [apiKey, setApiKey] = useState("");
  const [transcript, setTranscript] = useState([]);
  const [batches, setBatches] = useState([]);
  const [chat, setChat] = useState([]);
  const [recording, setRecording] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const recorderRef = useRef(null);
  const intervalRef = useRef(null);
  const chunkRef = useRef([]);

  async function loadSuggestions(allTranscript) {
    try {
      const lastText = (allTranscript || []).slice(-2).join(" ");

      const response = await getSuggestions({
        apiKey,
        transcript: lastText,
      });

      const suggestions = response?.data?.suggestions || [];

      setBatches((prev) => [
        {
          time: new Date().toLocaleTimeString(),
          items: suggestions,
        },
        ...prev,
      ]);
    } catch (err) {
      console.log("Suggestion error:", err);

      setBatches((prev) => [
        {
          time: new Date().toLocaleTimeString(),
          items: [
            {
              preview: "Unable to generate suggestions. Try again.",
              type: "error",
            },
          ],
        },
        ...prev,
      ]);
    }
  }

  async function refreshCycle() {
    if (!chunkRef.current.length) return;

    const blob = new Blob(chunkRef.current, {
      type: "audio/webm",
    });

    chunkRef.current = [];

    const formData = new FormData();
    formData.append("audio", blob);

    try {
      const result = await transcribe(formData, apiKey);
      const newText = result?.data?.transcript || "";

      if (!newText) return;

      setTranscript((prev) => {
        const updated = [...prev, newText];
        loadSuggestions(updated);
        return updated;
      });
    } catch (err) {
      console.log("Transcription error:", err);
    }
  }

  async function startMic() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        chunkRef.current.push(e.data);
      };

      recorder.start();

      intervalRef.current = setInterval(refreshCycle, 30000);

      setRecording(true);
    } catch (err) {
      console.log("Mic error:", err);
    }
  }

  function stopMic() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    if (recorderRef.current) {
      recorderRef.current.stop();
    }

    setRecording(false);
  }

  async function clickSuggestion(item) {
    try {
      const response = await expandSuggestion({
        apiKey,
        suggestion: item.preview,
        transcript: transcript.join(" "),
      });

      setChat((prev) => [
        ...prev,
        { role: "user", content: item.preview },
        { role: "assistant", content: response?.data?.answer },
      ]);
    } catch (err) {
      console.log("Expand error:", err);
    }
  }

  async function sendChat(message) {
    if (!message) return;

    try {
      const response = await askChat({
        apiKey,
        message,
        history: JSON.stringify(chat),
        transcript: transcript.join(" "),
      });

      setChat((prev) => [
        ...prev,
        { role: "user", content: message },
        { role: "assistant", content: response?.data?.answer },
      ]);
    } catch (err) {
      console.log("Chat error:", err);
    }
  }

  function exportSession() {
    const data = {
      transcript,
      batches,
      chat,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "session.json";
    a.click();
  }

  return (
    <div className="layout">
      <TranscriptPanel
        transcript={transcript}
        recording={recording}
        onStart={startMic}
        onStop={stopMic}
      />

      <SuggestionsPanel
        batches={batches}
        onRefresh={() => loadSuggestions(transcript)}
        onClickSuggestion={clickSuggestion}
      />

      <ChatPanel chat={chat} onSend={sendChat} onExport={exportSession} />

      <button onClick={() => setSettingsOpen(true)}>Settings</button>

      {settingsOpen && (
        <SettingsModal
          apiKey={apiKey}
          setApiKey={setApiKey}
          close={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
