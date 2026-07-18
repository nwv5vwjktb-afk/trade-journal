'use client';

import { useEffect, useState } from 'react';
import { getSignedImageUrl } from '@/lib/useTrades';

export default function TradeImage({
  path,
  className,
  emptyLabel = 'No screenshot'
}: {
  path: string | null;
  className?: string;
  emptyLabel?: string;
}) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (path) {
      getSignedImageUrl(path).then((u) => {
        if (active) setUrl(u);
      });
    } else {
      setUrl(null);
    }
    return () => {
      active = false;
    };
  }, [path]);

  if (!path) {
    return (
      <div className={`${className} flex items-center justify-center bg-surface2 text-faint text-xs`}>
        {emptyLabel}
      </div>
    );
  }

  if (!url) {
    return <div className={`${className} bg-surface2 animate-pulse`} />;
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} className={className} alt="Trade screenshot" />;
}
