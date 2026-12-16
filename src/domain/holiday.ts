export type HolidayId = 'halloween' | 'christmas';

/** One run of a holiday. `key`, such as `christmas-2026`, names that run. */
export interface HolidaySeason {
    holiday: HolidayId;
    key: string;
}

interface HolidayCalendarEntry {
    holiday: HolidayId;
    starts: string;
    ends: string;
}

const holidayCalendar: readonly HolidayCalendarEntry[] = [
    { holiday: 'halloween', starts: '10-01', ends: '10-31' },
    { holiday: 'christmas', starts: '11-01', ends: '01-01' }
];

/**
 * The holiday season a `YYYY-MM-DD` date falls in, or `null`. Both ends are
 * inclusive `MM-DD` days; a season that ends before it starts crosses New
 * Year and keeps the year it started in. The first matching entry wins.
 */
export function holidaySeason(date: string): HolidaySeason | null {
    const year = Number(date.slice(0, 4));
    const day = date.slice(5);

    for (const { holiday, starts, ends } of holidayCalendar) {
        const crossesNewYear = ends < starts;
        const running = crossesNewYear
            ? day >= starts || day <= ends
            : day >= starts && day <= ends;

        if (!running) continue;
        const startYear = crossesNewYear && day <= ends ? year - 1 : year;

        return { holiday, key: `${holiday}-${startYear}` };
    }

    return null;
}
