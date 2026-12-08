import { memo, useMemo, type ReactNode } from 'react';
import {
  heroDragon,
  heroDragonMobile,
  heroFlash,
  heroFlashMobile,
  HERO_MOBILE_VIEWBOX,
  HERO_VIEWBOX,
} from '../../art/heroDragon';

const ART = {
  desktop: { dragon: heroDragon, flash: heroFlash, box: HERO_VIEWBOX },
  mobile: { dragon: heroDragonMobile, flash: heroFlashMobile, box: HERO_MOBILE_VIEWBOX },
} as const;
import { Ink } from './Ink';

type Range = readonly [number, number];
const inRanges = (s: number, rs: readonly Range[]) => rs.some(([a, b]) => s >= a && s < b);

type Props = {
  /** "under" draws everything except the over-ranges (plus the flash), "over" draws only the over-ranges */
  layer: 'under' | 'over' | 'all';
  /** which pose to draw: the wide desktop coil or the portrait phone S-curve */
  variant?: keyof typeof ART;
  overRanges?: readonly Range[];
  /** whether the head belongs to this layer */
  withHead?: boolean;
  /** draw the head invisibly: a hover target only (the visible head lives in another layer) */
  headHitOnly?: boolean;
  preserveAspectRatio?: string;
  className?: string;
  children?: ReactNode;
  onHeadEnter?: () => void;
  onHeadLeave?: () => void;
};

/**
 * The hero dragon. Two instances with identical framing (under + over) let the body weave
 * through the typography: over-chunks paint their paper body on top of the letters.
 */
export const Dragon = memo(function Dragon({
  layer,
  variant = 'desktop',
  overRanges = [],
  withHead = layer !== 'under',
  headHitOnly = false,
  preserveAspectRatio = 'xMidYMid slice',
  className,
  children,
  onHeadEnter,
  onHeadLeave,
}: Props) {
  const { dragon, flash, box } = ART[variant];
  const chunks = useMemo(
    () =>
      dragon.chunks.filter((c) =>
        layer === 'all' ? true : layer === 'over' ? inRanges(c.s, overRanges) : !inRanges(c.s, overRanges),
      ),
    [dragon, layer, overRanges],
  );
  return (
    <svg
      viewBox={`0 0 ${box.w} ${box.h}`}
      preserveAspectRatio={preserveAspectRatio}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {layer !== 'over' && <Ink items={flash} />}
      {chunks.map((c) => (
        <g key={c.s}>
          <Ink items={c.items} />
        </g>
      ))}
      {withHead && (
        <g
          transform={dragon.head.transform}
          style={{ ...(onHeadEnter ? { pointerEvents: 'visiblePainted' as const } : {}), ...(headHitOnly ? { opacity: 0 } : {}) }}
          data-cursor="dragon"
          onPointerEnter={onHeadEnter}
          onPointerLeave={onHeadLeave}
        >
          <Ink items={dragon.head.items} />
        </g>
      )}
      {children}
    </svg>
  );
});
