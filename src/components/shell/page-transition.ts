'use client';

import { useLayoutEffect, type RefObject } from 'react';
import { haltScroll } from '@/components/ui/halt-scroll';
import type { MonthKey } from '@/domain/money';
import type { AppView } from './app-shell';
import {
    captureOutgoingPage,
    discardOutgoingPage,
    hasOutgoingPage,
    playOutgoingPage
} from './outgoing-page';

const navigation = {
    // Route changes remount the shell, so the navigation that produced the
    // current view is tracked outside React state to survive that remount.
    fromArrow: false,
    view: null as AppView | null,
    monthKey: null as MonthKey | null
};

export function beginArrowMonthChange(monthKey: MonthKey) {
    navigation.fromArrow = true;
    haltScroll(document.querySelector<HTMLElement>('.app-content'));
    captureOutgoingPage(monthKey);
}

export function beginPickerMonthChange() {
    navigation.fromArrow = false;
    discardOutgoingPage();
}

/**
 * Keeps a copy of the tab being left so it can fade out under the next one.
 * Organize covers its tab, so leaving from there has nothing to fade.
 */
export function beginTabChange(view: AppView) {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (still || view === 'organize') discardOutgoingPage();
    else captureOutgoingPage(view);
}

export function usePageTransition(
    contentRef: RefObject<HTMLDivElement | null>,
    view: AppView,
    monthKey: MonthKey
) {
    useLayoutEffect(() => {
        const content = contentRef.current;
        const {
            fromArrow,
            view: fromView,
            monthKey: fromMonthKey
        } = navigation;

        navigation.view = view;
        navigation.monthKey = monthKey;
        if (!content || fromView === null || fromMonthKey === null) return;
        if (fromView === view && fromMonthKey === monthKey) return;
        if (fromView !== view) {
            if (hasOutgoingPage(fromView)) {
                content.classList.add('app-content--enter-after-exit');
                playOutgoingPage('fade', fromView);
            } else discardOutgoingPage();

            return;
        }
        if (view === 'settings') {
            content.classList.remove('app-content--enter');
            discardOutgoingPage();

            return;
        }
        if (!fromArrow || !hasOutgoingPage(fromMonthKey)) {
            discardOutgoingPage();

            return;
        }

        const direction = monthKey > fromMonthKey ? 'forward' : 'back';

        content.classList.remove('app-content--enter');
        content.classList.add(`app-content--slide-${direction}`);
        playOutgoingPage(direction, fromMonthKey);
    }, [contentRef, view, monthKey]);
}
