'use client';

import { fallingPieces } from '../falling-pieces';
import { useHoliday } from '../holiday-context';
import type { HolidayMoment } from '../theme';
import { isNewYear } from './dates';
import { SnowflakeShape } from './snowflake';

/** A quick flurry, or gold confetti over New Year. */
export function ChristmasCelebration({ moment }: { moment: HolidayMoment }) {
    const confetti = isNewYear(useHoliday()?.date ?? '');

    return fallingPieces.map(({ id, style }) =>
        confetti ? (
            <i
                key={`${moment}-${id}`}
                className='holiday-piece christmas-piece christmas-piece--confetti'
                style={style}
            />
        ) : (
            <svg
                key={`${moment}-${id}`}
                className='holiday-piece christmas-piece'
                style={style}
                viewBox='-12 -12 24 24'
            >
                <SnowflakeShape />
            </svg>
        )
    );
}
