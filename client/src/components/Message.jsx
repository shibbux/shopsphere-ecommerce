export function Loader() {
  return (
    <div className="loader-wrap">
      <div className="spinner" />
      <p>Loading…</p>
    </div>
  );
}

export function Message({ children, variant = 'error' }) {
  return <div className={`message message-${variant}`}>{children}</div>;
}
