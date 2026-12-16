import type { HolidayId } from '@/domain/holiday';
import { christmasTheme } from './christmas';
import type { HolidayTheme } from './theme';

export const holidayThemes: Record<HolidayId, HolidayTheme> = {
    christmas: christmasTheme
};
