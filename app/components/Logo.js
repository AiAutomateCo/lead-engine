// Seven blades, one per day: a small version of the turbine.
export default function Logo() {
  return (
    <svg className="logo-mark" viewBox="-12 -12 24 24" aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d="M-1.2 -3.4 L2.9 -4.6 L4.1 -10.6 Q.6 -12 -2.4 -10.9 Z" fill="currentColor" transform={`rotate(${(i * 360) / 7})`} />
      ))}
    </svg>
  );
}
