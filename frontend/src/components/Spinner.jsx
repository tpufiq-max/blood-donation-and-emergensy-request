export default function Spinner({ className = "" }) {
  return (
    <div className={`kiro-spinner ${className}`} role="status" aria-label="Loading" />
  );
}
