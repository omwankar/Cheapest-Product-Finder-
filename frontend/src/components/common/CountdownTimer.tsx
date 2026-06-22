import { useEffect, useState } from 'react';

interface CountdownTimerProps {
  expiresAt: string;
  compact?: boolean;
}

export default function CountdownTimer({ expiresAt, compact = false }: CountdownTimerProps) {
  const [remaining, setRemaining] = useState('');

  useEffect(() => {
    const update = () => {
      const diff = new Date(expiresAt).getTime() - Date.now();
      if (diff <= 0) {
        setRemaining('Expired');
        return;
      }
      const hours = Math.floor(diff / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      if (compact) {
        setRemaining(hours > 0 ? `${hours}h ${mins}m left` : `${mins}m left`);
      } else {
        setRemaining(hours > 0 ? `Expires in ${hours}h ${mins}m` : `Expires in ${mins}m`);
      }
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, [expiresAt, compact]);

  const hoursLeft = (new Date(expiresAt).getTime() - Date.now()) / 3600000;
  const color =
    hoursLeft < 4
      ? 'text-red-400 bg-red-950/50 border border-red-800/50'
      : hoursLeft < 12
        ? 'text-orange-400 bg-orange-950/50 border border-orange-800/50'
        : 'text-emerald-400 bg-emerald-950/50 border border-emerald-800/50';

  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${color}`}>
      ⏱ {remaining}
    </span>
  );
}
