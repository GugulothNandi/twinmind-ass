export default function SuggestionsPanel({
  batches,
  onRefresh,
  onClickSuggestion,
}) {
  return (
    <div className="panel">
      <h2>Suggestions</h2>
      <button onClick={onRefresh}>Refresh</button>
      {batches.map((b, i) => (
        <div key={i}>
          <h4>{b.time}</h4>
          {b.items.map((s, j) => (
            <div key={j} className="card" onClick={() => onClickSuggestion(s)}>
              {s.preview}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
