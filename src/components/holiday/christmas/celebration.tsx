'use client';

import type { CSSProperties } from 'react';
import { useHoliday } from '../holiday-context';
import type { HolidayMoment } from '../theme';
import { isNewYear } from './dates';
import { SnowflakeShape } from './snowflake';

const pieces = Array.from({ length: 34 }, (_, index) => ({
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

/** A quick flurry, or gold confetti over New Year. */
export function ChristmasCelebration({ moment }: { moment: HolidayMoment }) {
    const confetti = isNewYear(useHoliday()?.date ?? '');

    return pieces.map(({ id, style }) =>
        confetti ? (
            <i
                key={`${moment}-${id}`}
                className='christmas-piece christmas-piece--confetti'
                style={style}
            />
        ) : (
            <svg
                key={`${moment}-${id}`}
                className='christmas-piece'
                style={style}
                viewBox='-12 -12 24 24'
            >
                <SnowflakeShape />
            </svg>
        )
    );
}
