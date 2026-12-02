import { Check } from 'lucide-react';

export default function Logo({ size = 36 }) {
  return (
    <div className="logo">
      <span className="logo-mark" style={{ width: size, height: size }}><Check size={size * 0.6} strokeWidth={3.2} /></span>
      <span className="logo-text">Task<b>Flow</b></span>
    </div>
  );
}
