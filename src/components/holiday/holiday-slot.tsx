'use client';

import { Component, type ReactNode } from 'react';
import { useHoliday } from './holiday-context';
import type { HolidaySlotName } from './theme';

/**
 * Keeps a decoration that throws from taking the app down with it: the
 * `fallback`, which is the app's usual self, shows instead.
 */
export class HolidayBoundary extends Component<
    { children: ReactNode; fallback?: ReactNode },
    { failed: boolean }
> {
    override state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    override render() {
        return this.state.failed
            ? (this.props.fallback ?? null)
            : this.props.children;
    }
}

/**
 * Whatever the active holiday puts in a slot, or `fallback` when no holiday is
 * showing or its theme leaves the slot alone.
 */
export function HolidaySlot({
    name,
    fallback = null
}: {
    name: HolidaySlotName;
    fallback?: ReactNode;
}) {
    const Decoration = useHoliday()?.theme.slots[name];

    return Decoration ? (
        <HolidayBoundary fallback={fallback}>
            <Decoration />
        </HolidayBoundary>
    ) : (
        fallback
    );
}

/** The layer behind a page's content. It never scrolls with the page. */
export function HolidayBackdrop() {
    return useHoliday()?.theme.slots.Backdrop ? (
        <div className='holiday-backdrop' aria-hidden='true'>
            <HolidaySlot name='Backdrop' />
        </div>
    ) : null;
}

/** The rail that keeps header trim on the bottom edge of a page's top bar. */
export function HolidayTrim() {
    return useHoliday()?.theme.slots.HeaderTrim ? (
        <div className='holiday-trim-rail' aria-hidden='true'>
            <HolidaySlot name='HeaderTrim' />
        </div>
    ) : null;
}

/**
 * Artwork behind a header's own content, standing on its bottom edge. A
 * slide-in page's scene rides up with that edge as the header collapses.
 */
export function HolidayHeaderScene({
    name
}: {
    name: 'TopBarScene' | 'PageHeaderScene';
}) {
    return useHoliday()?.theme.slots[name] ? (
        <div
            className='holiday-header-scene'
            data-scene={name === 'TopBarScene' ? 'top-bar' : 'page'}
            aria-hidden='true'
        >
            <HolidaySlot name={name} />
        </div>
    ) : null;
}

/** The holiday's line under the month in the header. */
export function HolidayHeadline() {
    const holiday = useHoliday();
    const headline = holiday?.theme.headline?.(holiday.date);

    return headline ? <p className='holiday-headline'>{headline}</p> : null;
}
