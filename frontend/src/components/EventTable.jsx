function formatDate(value) {
  return value ? new Date(value).toLocaleString() : '—';
}

export default function EventTable({ title, events, failed = false, loading }) {
  return (
    <section className="panel table-panel" aria-labelledby={`${failed ? 'failed' : 'processed'}-heading`}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{failed ? 'Review' : 'Persisted records'}</p>
          <h2 id={`${failed ? 'failed' : 'processed'}-heading`}>{title}</h2>
        </div>
        <span className="chip">{loading ? 'Loading…' : `${events.length} records`}</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Client</th>
              {failed ? <th>Reason</th> : <><th>Metric</th><th>Amount</th></>}
              <th>{failed ? 'Received' : 'Timestamp'}</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {!loading && events.length === 0 && (
              <tr><td colSpan={failed ? 4 : 5} className="empty-cell">No {failed ? 'failed or rejected' : 'processed'} events match these filters.</td></tr>
            )}
            {events.map((event) => (
              <tr key={event.id}>
                <td>{event.clientId || 'Unavailable'}</td>
                {failed ? <td className="reason-cell">{event.error || 'Unknown failure'}</td> : <><td>{event.metric}</td><td>{event.amount}</td></>}
                <td>{formatDate(failed ? event.createdAt : event.timestamp)}</td>
                <td><span className={`status-pill ${event.status}`}>{event.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

