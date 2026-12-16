'use client';

import { whenFramesSettle } from '../ui/when-frames-settle';

/** How the page leaves: sliding with a month change, or fading with a tab. */
export type OutgoingMotion = 'forward' | 'back' | 'fade';

const CLEANUP_MS = 1600;

type OutgoingPage = {
    content: HTMLElement;
    source: string;
    opacity: string;
    top: number;
    left: number;
    width: number;
    height: number;
    scrollTop: number;
    floating: HTMLElement | null;
};

let capture: OutgoingPage | null = null;
let activeLayer: HTMLElement | null = null;
let releasePages: (() => void) | null = null;

/**
 * Copies each `data-scroll-progress` element's current progress onto its
 * clone, because the slide-out layer stops every animation and would drop a
 * scroll-driven value back to its initial one.
 */
function freezeScrollProgress(content: HTMLElement, clone: HTMLElement) {
    const selector = '[data-scroll-progress]';
    const clones = clone.querySelectorAll<HTMLElement>(selector);

    content
        .querySelectorAll<HTMLElement>(selector)
        .forEach((element, index) => {
            const property = element.dataset.scrollProgress;

            if (!property) return;
            clones[index]?.style.setProperty(
                property,
                getComputedStyle(element).getPropertyValue(property)
            );
        });
}

/**
 * Pins each `content-visibility: auto` element of the clone to the height the
 * live one has now; the intrinsic size excludes padding and borders. A fresh
 * clone has no remembered sizes, so its off-screen sections would fall back to
 * their placeholder height and shorten the page.
 */
function freezeIntrinsicSizes(content: HTMLElement, clone: HTMLElement) {
    const live = content.querySelectorAll<HTMLElement>('*');
    const copies = clone.querySelectorAll<HTMLElement>('*');

    live.forEach((element, index) => {
        const style = getComputedStyle(element);

        if (style.contentVisibility !== 'auto') return;

        const frame = [
            style.paddingTop,
            style.paddingBottom,
            style.borderTopWidth,
            style.borderBottomWidth
        ].reduce((sum, value) => sum + (parseFloat(value) || 0), 0);

        copies[index]?.style.setProperty(
            'contain-intrinsic-size',
            `auto ${element.getBoundingClientRect().height - frame}px`
        );
    });
}

/**
 * Copies the page's shown floating add button at its place inside the
 * content area, so the button leaves with the outgoing month.
 */
function cloneFloatingAction(contentRect: DOMRect) {
    const button = document.querySelector<HTMLElement>(
        ".floating-add-button[data-visible='true']"
    );

    if (!button) return null;

    const rect = button.getBoundingClientRect();
    const clone = button.cloneNode(true) as HTMLElement;

    Object.assign(clone.style, {
        position: 'absolute',
        top: `${rect.top - contentRect.top}px`,
        left: `${rect.left - contentRect.left}px`,
        right: 'auto',
        bottom: 'auto'
    });

    return clone;
}

/**
 * How far in the page has faded, so a tab left while it is still entering
 * fades out from there instead of flashing to full strength first.
 */
function enteredOpacity(content: HTMLElement) {
    const screen = content.querySelector(':scope > .screen');

    return screen ? getComputedStyle(screen).opacity : '1';
}

/**
 * Takes a still copy of the page on screen, to be animated away once the page
 * that replaces it is in place. `source` names the month or tab being left.
 */
export function captureOutgoingPage(source: string) {
    const content = document.querySelector('.app-content');

    if (!(content instanceof HTMLElement)) return;

    const rect = content.getBoundingClientRect();
    const clone = content.cloneNode(true) as HTMLElement;

    clone.className = 'page-slide-out';
    clone.removeAttribute('style');
    freezeScrollProgress(content, clone);
    freezeIntrinsicSizes(content, clone);
    capture = {
        content: clone,
        source,
        opacity: enteredOpacity(content),
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        scrollTop: content.scrollTop,
        floating: cloneFloatingAction(rect)
    };
}

/**
 * Holds both pages still until the page draws on time, so the work of showing
 * the new page cannot use up the start of the slide. Both wait on the one
 * `data-page-held` mark and so leave together. Returns a release.
 */
function holdPages() {
    const root = document.documentElement;
    const letGo = () => root.removeAttribute('data-page-held');
    const cancelHold = whenFramesSettle(letGo);

    root.setAttribute('data-page-held', '');

    return () => {
        cancelHold();
        letGo();
    };
}

/**
 * Scrolls the copy to where the page was. A page left mid-bounce was past the
 * end a copy can scroll to, so the rest is made up by moving the copy itself.
 */
function restoreScroll(content: HTMLElement, scrollTop: number) {
    content.scrollTop = scrollTop;

    const beyond = scrollTop - content.scrollTop;

    if (Math.abs(beyond) >= 1) content.style.translate = `0 ${-beyond}px`;
}

export function discardOutgoingPage() {
    capture = null;
}

export function hasOutgoingPage(source: string) {
    return capture?.source === source;
}

export function playOutgoingPage(motion: OutgoingMotion, source: string) {
    const pending = capture;

    capture = null;
    if (!pending || pending.source !== source) return;
    activeLayer?.remove();
    releasePages?.();

    const layer = document.createElement('div');
    let cleanupTimer = 0;
    const finish = () => {
        window.clearTimeout(cleanupTimer);
        if (activeLayer === layer) activeLayer = null;
        layer.remove();
    };

    layer.className = `page-slide-layer page-slide-layer--${motion}`;
    layer.style.setProperty('--page-exit-opacity', pending.opacity);
    layer.setAttribute('aria-hidden', 'true');
    layer.setAttribute('inert', '');
    layer.style.top = `${pending.top}px`;
    layer.style.left = `${pending.left}px`;
    layer.style.width = `${pending.width}px`;
    layer.style.height = `${pending.height}px`;
    layer.append(pending.content);
    if (pending.floating) {
        const floatingLayer = document.createElement('div');

        floatingLayer.className = 'page-slide-out page-slide-out--floating';
        floatingLayer.append(pending.floating);
        layer.append(floatingLayer);
    }
    layer.addEventListener('animationend', (event) => {
        if (event.target === pending.content) finish();
    });
    document.body.append(layer);

    restoreScroll(pending.content, pending.scrollTop);
    activeLayer = layer;
    releasePages = holdPages();
    cleanupTimer = window.setTimeout(finish, CLEANUP_MS);
}
