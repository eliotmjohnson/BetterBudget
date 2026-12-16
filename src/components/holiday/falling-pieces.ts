import type { CSSProperties } from 'react';

/**
 * The paths of a celebration's 34 falling pieces. Each `style` belongs on an
 * element with the `holiday-piece` class, which turns it into motion.
 */
export const fallingPieces = Array.from({ length: 34 }, (_, index) => ({
    id: index,
    style: {
        '--piece-left': `${(index * 37 + 5) % 100}%`,
        '--piece-drift': `${((index * 29) % 120) - 60}px`,
        '--piece-turn': `${((index * 83) % 540) - 270}deg`,
        '--piece-size': `${12 + ((index * 7) % 13)}px`,
        '--piece-delay': `${((index * 13) % 34) * 28}ms`,
        '--piece-fall': `${1700 + ((index * 53) % 11) * 90}ms`
    } as CSSProperties
}));
