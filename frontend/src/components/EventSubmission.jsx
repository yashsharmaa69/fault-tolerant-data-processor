import { useState } from 'react';

const demoEvent = JSON.stringify(
  {
    source: 'client_A',
    payload: { metric: 'sales', amount: '1200', timestamp: '2024/01/01' }
  },
  null,
  2
);

export default function EventSubmission({ onSubmit, loading }) {
  const [rawJson, setRawJson] = useState(demoEvent);
  const [simulateFailure, setSimulateFailure] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    let parsed;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      onSubmit(null, 'Enter valid JSON before submitting.');
      return;
    }
    onSubmit({ ...parsed, simulateFailure });
  }

  return (
    <section className="panel submission-panel" aria-labelledby="submission-heading">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Ingestion</p>
          <h2 id="submission-heading">Submit an event</h2>
        </div>
        <span className="chip">Raw JSON</span>
      </div>
      <form onSubmit={handleSubmit}>
        <label htmlFor="raw-event">Raw event payload</label>
        <textarea
          id="raw-event"
          value={rawJson}
          onChange={(event) => setRawJson(event.target.value)}
          spellCheck="false"
          aria-describedby="event-help"
        />
        <p className="help-text" id="event-help">Known fields are normalized; unknown fields are safely retained as raw data.</p>
        <label className="toggle-row" htmlFor="simulate-failure">
          <input
            id="simulate-failure"
            type="checkbox"
            checked={simulateFailure}
            onChange={(event) => setSimulateFailure(event.target.checked)}
          />
          <span>Simulate failure before database write</span>
        </label>
        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? 'Submitting…' : 'Submit event'}
        </button>
      </form>
    </section>
  );
}

