import { Loader2 } from 'lucide-react';

export default function Spinner({ size = 20 }) {
  return <Loader2 size={size} className="spin" aria-label="Loading" />;
}
