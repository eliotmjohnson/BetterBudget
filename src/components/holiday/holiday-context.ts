'use client';

import { createContext, use } from 'react';
import type { HolidayTheme } from './theme';

export interface ActiveHoliday {
    theme: HolidayTheme;

    /** Today, as `YYYY-MM-DD` in the app time zone. */
    date: string;
}

/** The holiday theme showing on this device, or `null`. */
export const HolidayContext = createContext<ActiveHoliday | null>(null);

export function useHoliday() {
    return use(HolidayContext);
}
