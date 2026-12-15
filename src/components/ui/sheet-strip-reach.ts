'use client';

import { useCallback, useRef, type RefObject } from 'react';
import { isSideBar } from './side-bar';

const REACHES = 'data-reaches-strip-status';

/**
 * The bottom of the folded iPhone Duo's strip status area, its clock, Wi-Fi,
 * and the Dynamic Island at its largest (`--side-bar-top`, registered as a
 * length so it reads back resolved).
 */
function stripStatusBottom() {
    return (
        Number.parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue(
                '--side-bar-top'
            )
        ) || 0
    );
}

/**
 * Where `sheet`'s top rests, without the entrance or a drag, which move it by
 * its `transform` alone.
 */
function restingTop(sheet: HTMLElement) {
    const offset = new DOMMatrixReadOnly(getComputedStyle(sheet).transform).m42;

    return sheet.getBoundingClientRect().top - offset;
}

function markReach(sheet: HTMLElement) {
    sheet.toggleAttribute(
        REACHES,
        isSideBar() && restingTop(sheet) < stripStatusBottom()
    );
}

/**
 * A ref for a sheet's content that, beside the folded iPhone Duo's side
 * strip, marks it `data-reaches-strip-status` whenever its top rests above
 * the bottom of the strip's status area, so its contents keep clear of the
 * strip there; a shorter sheet uses the full width. The observer's first
 * check marks it in the frame the sheet is first drawn, and it rechecks as
 * the sheet resizes, such as when it grows to make room for the keyboard. It
 * never measures as the sheet mounts: that resolved the sheet's style early,
 * starting its `sheet-in` clock before the rest of the opening's work, so Add
 * transaction's first drawn frame was already more than halfway up.
 * It also fills `contentRef`.
 */
export function useSheetStripReach(
    contentRef: RefObject<HTMLDivElement | null>
) {
    const observerRef = useRef<ResizeObserver | null>(null);

    return useCallback(
        (sheet: HTMLDivElement | null) => {
            contentRef.current = sheet;
            observerRef.current?.disconnect();
            observerRef.current = null;
            if (!sheet) return;
            const observer = new ResizeObserver(() => markReach(sheet));

            observer.observe(sheet);
            observerRef.current = observer;
        },
        [contentRef]
    );
}
