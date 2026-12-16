import { daysUntil } from '@/domain/calendar';

const halloweenOf = (date: string) => `${date.slice(0, 4)}-10-31`;

export const isHalloween = (date: string) => date === halloweenOf(date);

/** The countdown to Halloween, then the greeting on the day itself. */
export function halloweenHeadline(date: string) {
    const days = daysUntil(date, halloweenOf(date));

    if (days === 0) return 'Happy Halloween!';
    if (days === 1) return 'Halloween is tomorrow!';

    return days > 0 ? `${days} days until Halloween` : null;
}

/** One jack-o'-lantern for each day of October so far. */
export function pumpkinCount(date: string) {
    return date.slice(5, 7) === '10' ? Number(date.slice(8)) : 0;
}
