import { isSideBar, subscribeSideBar } from '@/components/ui/side-bar';

export type Side = 'left' | 'right';

/**
 * The layouts that each remember their own spot: the folded iPhone Duo's side
 * strip, the phone layout, and the wide layout from 760 px.
 */
type LauncherLayout = 'strip' | 'phone' | 'wide';

const STORAGE_KEY = 'betterBudgetAssistantPosition';
const CHANGE_EVENT = 'better-budget-assistant-position';
const WIDE_QUERY = '(min-width: 760px)';
const DEFAULT_FRACTION = 1;
const memoryPositions: Partial<Record<LauncherLayout, string>> = {};

export const DEFAULT_POSITION = `left:${DEFAULT_FRACTION}`;

function currentLayout(): LauncherLayout {
    if (isSideBar()) return 'strip';

    return window.matchMedia(WIDE_QUERY).matches ? 'wide' : 'phone';
}

function layoutKey(layout: LauncherLayout) {
    return `${STORAGE_KEY}:${layout}`;
}

/** Docked in the side strip on the folded iPhone Duo, else bottom left. */
function defaultPosition(layout: LauncherLayout) {
    return layout === 'strip' ? `right:${DEFAULT_FRACTION}` : DEFAULT_POSITION;
}

/**
 * The current layout's spot. A layout he has not been moved in uses the one
 * spot that every layout shared before 6.16.0, if this browser saved one.
 */
export function readPosition(): string {
    const layout = currentLayout();
    const remembered = memoryPositions[layout];

    if (remembered) return remembered;
    try {
        return (
            window.localStorage.getItem(layoutKey(layout)) ??
            window.localStorage.getItem(STORAGE_KEY) ??
            defaultPosition(layout)
        );
    } catch {
        return defaultPosition(layout);
    }
}

function persistPosition(layout: LauncherLayout, value: string) {
    try {
        window.localStorage.setItem(layoutKey(layout), value);

        return true;
    } catch {
        return false;
    }
}

export function writePosition(side: Side, fraction: number) {
    const layout = currentLayout();
    const value = `${side}:${fraction.toFixed(3)}`;

    memoryPositions[layout] = value;
    persistPosition(layout, value);
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribePosition(onChange: () => void) {
    const wide = window.matchMedia(WIDE_QUERY);
    const unsubscribeSideBar = subscribeSideBar(onChange);

    wide.addEventListener('change', onChange);
    window.addEventListener('storage', onChange);
    window.addEventListener(CHANGE_EVENT, onChange);

    return () => {
        unsubscribeSideBar();
        wide.removeEventListener('change', onChange);
        window.removeEventListener('storage', onChange);
        window.removeEventListener(CHANGE_EVENT, onChange);
    };
}

export function parsePosition(raw: string): { side: Side; fraction: number } {
    const [side, value] = raw.split(':');
    const fraction = Number(value);

    return {
        side: side === 'right' ? 'right' : 'left',
        fraction:
            Number.isFinite(fraction) && fraction >= 0 && fraction <= 1
                ? fraction
                : DEFAULT_FRACTION
    };
}
