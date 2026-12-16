import type { HolidayId } from '@/domain/holiday';
import { christmasTheme } from './christmas';
import { halloweenTheme } from './halloween';
import type { HolidayTheme } from './theme';

export const holidayThemes: Record<HolidayId, HolidayTheme> = {
    halloween: halloweenTheme,
    christmas: christmasTheme
};
