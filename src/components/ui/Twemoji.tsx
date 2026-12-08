import { twemojiUrl } from '../../lib/incidentConfig';
import { cn } from '../../lib/utils';

export function Twemoji({
  code,
  size = 18,
  className,
}: {
  code: string;
  size?: number;
  className?: string;
}) {
  return (
    <img
      src={twemojiUrl(code)}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={cn('inline-block select-none', className)}
    />
  );
}
