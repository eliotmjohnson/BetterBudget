'use client';

import { useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useHoliday } from './holiday-context';
import { HolidayBoundary } from './holiday-slot';
import type { HolidayMoment } from './theme';

const subscribeNever = () => () => undefined;

function HolidayCelebration({ moment }: { moment: HolidayMoment }) {
    const Celebration = useHoliday()?.theme.Celebration;
    const [over, setOver] = useState(false);
    const hydrated = useSyncExternalStore(
        subscribeNever,
        () => true,
        () => false
    );

    if (!Celebration || over || !hydrated) return null;

    return createPortal(
        <div
            className='holiday-celebration'
            aria-hidden='true'
            onAnimationEnd={(event) => {
                if (event.target === event.currentTarget) setOver(true);
            }}
        >
            <HolidayBoundary>
                <Celebration moment={moment} />
            </HolidayBoundary>
        </div>,
        document.body
    );
}

/** Celebrates opening the app on a holiday's own day. */
export function HolidayArrival() {
    const holiday = useHoliday();

    return holiday?.theme.celebratesArrival?.(holiday.date) ? (
        <HolidayCelebration key={holiday.date} moment='arrival' />
    ) : null;
}

/**
 * Celebrates a change that brings left to budget to exactly zero, once per
 * visit to a month. Opening a month that is already there stays quiet.
 */
export function HolidayBalanced({ balanced }: { balanced: boolean }) {
    const [seen, setSeen] = useState({ balanced, celebrated: false });

    if (seen.balanced !== balanced)
        setSeen({ balanced, celebrated: seen.celebrated || balanced });

    return seen.celebrated ? <HolidayCelebration moment='balanced' /> : null;
}
