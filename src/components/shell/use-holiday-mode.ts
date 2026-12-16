'use client';

import { useEffect, useMemo, useState } from 'react';
import { holidayThemes } from '@/components/holiday/themes';
import { HOLIDAY_PREFERENCE_COOKIE } from '@/domain/budget-preferences';
import { appDateTime } from '@/domain/calendar';
import { holidaySeason } from '@/domain/holiday';
import { writePreferenceCookie } from './preference-cookie';

/**
 * This device's holiday mode. `theme` is the holiday in season, if any, and
 * `active` is that theme with today's date while this device has it on. The
 * date is read again each time the app returns to view, so an app left open
 * past the end of a season drops the theme.
 */
export function useHolidayMode(
    initialDate: string,
    initialChoice: string | null
) {
    const [date, setDate] = useState(initialDate);
    const [choice, setChoice] = useState(initialChoice);
    const season = holidaySeason(date);
    const theme = season ? holidayThemes[season.holiday] : null;
    const enabled = season !== null && choice === season.key;
    const active = useMemo(
        () => (enabled && theme ? { theme, date } : null),
        [date, enabled, theme]
    );

    useEffect(() => {
        const recheck = () => {
            if (document.visibilityState === 'visible')
                setDate(appDateTime().date);
        };

        document.addEventListener('visibilitychange', recheck);

        return () => document.removeEventListener('visibilitychange', recheck);
    }, []);

    return {
        active,
        theme,
        setEnabled: (next: boolean) => {
            const key = next && season ? season.key : null;

            setChoice(key);
            writePreferenceCookie(HOLIDAY_PREFERENCE_COOKIE, key ?? 'off');
        }
    };
}
