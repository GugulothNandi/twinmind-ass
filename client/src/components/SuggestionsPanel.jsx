export default function SuggestionsPanel({
  batches = [],
  onRefresh,
  onClickSuggestion,
}) {
  return (
    <div className="panel">
      <h2>Suggestions</h2>

      <button onClick={onRefresh}>Refresh</button>

      {(batches || []).map((batch, index) => {
        const items = batch?.items || [];

        return (
          <div key={index}>
            <h4>{batch?.time}</h4>

            {items.map((item, i) => {
              return (
                <div
                  key={i}
                  className="card"
                  onClick={() => onClickSuggestion(item)}
                >
                  {item?.preview || "No suggestion available"}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
