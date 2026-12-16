import { daysUntil } from '@/domain/calendar';

const dayOf = (date: string) => date.slice(5);

export const isChristmasDay = (date: string) => dayOf(date) === '12-25';

export const isNewYear = (date: string) =>
    dayOf(date) === '12-31' || dayOf(date) === '01-01';

/** The countdown to Christmas, then the greeting for the days after it. */
export function christmasHeadline(date: string) {
    const days = daysUntil(date, `${date.slice(0, 4)}-12-25`);

    if (dayOf(date) === '01-01') return 'Happy New Year!';
    if (dayOf(date) === '12-31') return 'Happy New Year’s Eve!';
    if (days === 0) return 'Merry Christmas!';
    if (days === 1) return 'Christmas is tomorrow!';

    return days > 0 ? `${days} days until Christmas` : 'Happy holidays!';
}

export function christmasGreeting(date: string) {
    if (isNewYear(date)) return 'Happy New Year!';

    return dayOf(date) >= '12-01' && dayOf(date) <= '12-25'
        ? 'Merry Christmas!'
        : 'Happy holidays!';
}

/** One present for each day of December, up to Christmas Day's 25. */
export function presentCount(date: string) {
    if (date.slice(5, 7) === '12') return Math.min(25, Number(date.slice(8)));

    return dayOf(date) === '01-01' ? 25 : 0;
}
