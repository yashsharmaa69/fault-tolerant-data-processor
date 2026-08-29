export default function Filters({ filters, onChange, onApply, onReset, loading }) {
  return (
    <section className="panel filters-panel" aria-labelledby="filters-heading">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Explore</p>
          <h2 id="filters-heading">Filter results</h2>
        </div>
      </div>
      <form onSubmit={(event) => { event.preventDefault(); onApply(); }} className="filter-form">
        <label>Client
          <input value={filters.client} onChange={(event) => onChange('client', event.target.value)} placeholder="e.g. client_A" />
        </label>
        <label>From date
          <input type="date" value={filters.from} onChange={(event) => onChange('from', event.target.value)} />
        </label>
        <label>To date
          <input type="date" value={filters.to} onChange={(event) => onChange('to', event.target.value)} />
        </label>
        <div className="filter-actions">
          <button className="primary-button" type="submit" disabled={loading}>Apply filters</button>
          <button className="secondary-button" type="button" onClick={onReset} disabled={loading}>Reset</button>
        </div>
      </form>
    </section>
  );
}

