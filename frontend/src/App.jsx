import { useEffect, useRef, useState } from 'react';
import AggregationCards from './components/AggregationCards.jsx';
import EventSubmission from './components/EventSubmission.jsx';
import EventTable from './components/EventTable.jsx';
import Filters from './components/Filters.jsx';
import StatusMessage from './components/StatusMessage.jsx';
import { api } from './services/api.js';

const emptyAggregation = { totalEvents: 0, totalAmount: 0, byClient: [] };
const emptyFilters = { client: '', from: '', to: '' };

export default function App() {
  const [filters, setFilters] = useState(emptyFilters);
  const [events, setEvents] = useState([]);
  const [failedEvents, setFailedEvents] = useState([]);
  const [aggregation, setAggregation] = useState(emptyAggregation);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);
  const latestLoadId = useRef(0);

  async function loadDashboard(currentFilters = filters) {
    const loadId = ++latestLoadId.current;
    setLoading(true);
    try {
      const [processed, failed, aggregate] = await Promise.all([
        api.getEvents(currentFilters),
        api.getFailedEvents(currentFilters),
        api.getAggregation(currentFilters)
      ]);
      if (loadId !== latestLoadId.current) return false;
      setEvents(processed.events);
      setFailedEvents(failed.events);
      setAggregation(aggregate.aggregation);
      return true;
    } catch (error) {
      if (loadId === latestLoadId.current) {
        setStatus({ type: 'error', message: `Could not load dashboard data: ${error.message}` });
      }
      return false;
    } finally {
      if (loadId === latestLoadId.current) setLoading(false);
    }
  }

  useEffect(() => { loadDashboard(emptyFilters); }, []);

  async function submitEvent(payload, parseError) {
    if (parseError) {
      setStatus({ type: 'error', message: parseError });
      return;
    }
    setSubmitting(true);
    setStatus(null);
    try {
      const result = await api.submitEvent(payload);
      setStatus({ type: 'success', message: result.message });
      await loadDashboard();
    } catch (error) {
      setStatus({ type: 'error', message: error.message });
      await loadDashboard();
    } finally {
      setSubmitting(false);
    }
  }

  function updateFilter(name, value) { setFilters((current) => ({ ...current, [name]: value })); }
  function resetFilters() {
    setFilters(emptyFilters);
    loadDashboard(emptyFilters);
  }

  return (
    <main className="app-shell">
      <header className="hero">
        <p className="eyebrow">Reliable ingestion dashboard</p>
        <h1>Fault-Tolerant Data Processor</h1>
        <p>Normalize unreliable client events, safely ignore retries, and inspect consistent totals.</p>
      </header>
      <StatusMessage status={status} />
      <EventSubmission onSubmit={submitEvent} loading={submitting} />
      <AggregationCards aggregation={aggregation} failedCount={failedEvents.length} loading={loading} />
      <Filters filters={filters} onChange={updateFilter} onApply={loadDashboard} onReset={resetFilters} loading={loading} />
      <EventTable title="Processed events" events={events} loading={loading} />
      <section className="panel aggregation-panel" aria-labelledby="by-client-heading">
        <div className="section-heading"><div><p className="eyebrow">Aggregation</p><h2 id="by-client-heading">Totals by client</h2></div></div>
        {aggregation.byClient.length === 0 ? <p className="empty-text">No processed data is available for this filter.</p> : (
          <div className="client-totals">{aggregation.byClient.map((item) => <div key={item.clientId}><strong>{item.clientId}</strong><span>{item.eventCount} events · {item.totalAmount}</span></div>)}</div>
        )}
      </section>
      <EventTable title="Failed and rejected events" events={failedEvents} failed loading={loading} />
    </main>
  );
}
