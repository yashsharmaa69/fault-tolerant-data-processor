function formatAmount(amount) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(amount || 0);
}

export default function AggregationCards({ aggregation, failedCount, loading }) {
  const items = [
    ['Total processed events', aggregation.totalEvents || 0, 'Successfully persisted records'],
    ['Total amount', formatAmount(aggregation.totalAmount), 'Processed event values'],
    ['Failed / rejected', failedCount, 'Validation and recorded failure records']
  ];
  return (
    <section className="summary-grid" aria-label="Event summary">
      {items.map(([label, value, description]) => (
        <article className="summary-card" key={label}>
          <p>{label}</p>
          <strong>{loading ? '—' : value}</strong>
          <span>{description}</span>
        </article>
      ))}
    </section>
  );
}

