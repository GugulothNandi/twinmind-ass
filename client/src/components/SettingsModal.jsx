export default function SettingsModal({
  apiKey,

  setApiKey,

  close,
}) {
  return (
    <div className="modal">
      <h2>Settings</h2>

      <label>Groq API Key</label>

      <input
        value={apiKey}
        placeholder="Paste Groq API Key"
        onChange={(e) => setApiKey(e.target.value)}
      />

      <br />
      <br />

      <button onClick={close}>Save</button>
    </div>
  );
}
