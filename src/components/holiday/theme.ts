import type { LucideIcon } from 'lucide-react';
import type { ComponentType } from 'react';
import type { HolidayId } from '@/domain/holiday';

/**
 * Places a theme can decorate. Each is optional; the app draws its usual
 * self, or nothing, where a theme leaves one out.
 *
 * - `Backdrop`: behind every page and slide-in page.
 * - `HeaderTrim`: hangs from the header, or the strip docked under it.
 * - `TopBarScene`: behind the main top bar's month and buttons.
 * - `PageHeaderScene`: behind a slide-in page's title, following its header's
 *   bottom edge.
 * - `LogoAccessory`: SVG inside the logo, in `BrandMark`'s coordinates.
 * - `SummaryScene`: behind the amount in the Budget summary card.
 * - `BuddyOutfit`: over Better Buddy, moving with him.
 * - `BuddyCraft`: in place of his spaceship, in the same 384 by 376 box.
 * - `PullDial`: in place of the pull-to-refresh ring.
 */
export type HolidaySlotName =
    | 'Backdrop'
    | 'HeaderTrim'
    | 'TopBarScene'
    | 'PageHeaderScene'
    | 'LogoAccessory'
    | 'SummaryScene'
    | 'BuddyOutfit'
    | 'BuddyCraft'
    | 'PullDial';

export type HolidayMoment = 'arrival' | 'balanced';

/**
 * Everything one holiday adds to the app. Its colors and artwork styles live
 * in its own stylesheet under `src/app/styles/holiday/`.
 */
export interface HolidayTheme {
    id: HolidayId;
    settings: { title: string; description: string; Icon: LucideIcon };
    slots: Partial<Record<HolidaySlotName, ComponentType>>;

    /** An SVG `pattern` or gradient with this `id`, painting the summary arc. */
    ArcPaint?: ComponentType<{ id: string }>;

    /** Pieces thrown over the app for a few seconds at a happy moment. */
    Celebration?: ComponentType<{ moment: HolidayMoment }>;

    /** Whether opening the app on this date is itself a moment. */
    celebratesArrival?: (date: string) => boolean;

    /** A short line under the month, such as a countdown. */
    headline?: (date: string) => string | null;
    buddyGreeting?: (date: string) => string;
    buddyProtests?: readonly string[];
}
