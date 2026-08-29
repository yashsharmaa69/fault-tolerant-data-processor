export default function StatusMessage({ status }) {
  if (!status) return null;
  return (
    <div className={`status-message ${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>
      <strong>{status.type === 'error' ? 'Request failed' : 'Request complete'}</strong>
      <span>{status.message}</span>
    </div>
  );
}

