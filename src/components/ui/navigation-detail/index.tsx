'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { ChevronLeft, X } from 'lucide-react';
import {
    HolidayBackdrop,
    HolidayHeaderScene,
    HolidayTrim
} from '@/components/holiday/holiday-slot';
import { isCalculatorBarTarget } from '@/components/ui/currency-input/operator-bar';
import { isToastTarget } from '@/components/ui/toast-provider';
import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type ReactNode,
    type RefObject
} from 'react';
import {
    clearBaseMotion,
    clearLayerMotion,
    completeDragDismissal,
    finishDrag,
    moveDrag,
    startDrag,
    type EdgeDragContext,
    type EdgeDragState
} from './edge-drag';
import { scrollToTopOnHeaderTap } from '@/components/ui/scroll-to-top';
import { useSideBar } from '@/components/ui/side-bar';
import { whenFramesSettle } from '@/components/ui/when-frames-settle';
import { setupHeaderCover } from './header-cover';
import { clearSummaryMotion, setupSummaryMotion } from './summary-motion';
import {
    clearTitleMotion,
    mobileMedia,
    setupTitleMotion
} from './title-motion';
import { createTitleEditState } from './title-edit';

const motionCleanupDelay = 600;
const gestureReadyDelay = 500;

function restoreDetailFocus(target: HTMLElement, focusVisible: boolean) {
    if (!focusVisible) target.dataset.navigationDetailRestoredFocus = 'true';
    target.focus({ preventScroll: true });
    if (focusVisible) return;

    requestAnimationFrame(() => {
        if (document.activeElement !== target) {
            delete target.dataset.navigationDetailRestoredFocus;

            return;
        }

        const clearRestoredFocus = () => {
            delete target.dataset.navigationDetailRestoredFocus;
            target.removeEventListener('blur', clearRestoredFocus);
            target.removeEventListener('keydown', clearRestoredFocus);
        };

        target.addEventListener('blur', clearRestoredFocus, { once: true });
        target.addEventListener('keydown', clearRestoredFocus, { once: true });
    });
}

export function NavigationDetail({
    backLabel = 'Budget',
    children,
    floatingAction,
    headerAction,
    open,
    onOpenChange,
    restoreFocusRef,
    restoreFocusPreferenceRef,
    restoreFocusVisible,
    summary,
    title,
    titleContent
}: {
    backLabel?: string;
    children: ReactNode;
    floatingAction?: ReactNode;
    headerAction?: ReactNode;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    restoreFocusRef?: RefObject<HTMLElement | null>;
    restoreFocusPreferenceRef?: RefObject<boolean>;
    restoreFocusVisible?: boolean;
    summary?: ReactNode;
    title: string;
    titleContent?: ReactNode;
}) {
    const bodyRef = useRef<HTMLDivElement>(null);
    const sideBar = useSideBar();
    const contentRef = useRef<HTMLDivElement>(null);
    const [contentReady, setContentReady] = useState(false);
    const dragRef = useRef<EdgeDragState | null>(null);
    const gestureReadyRef = useRef(false);
    const headerRef = useRef<HTMLElement>(null);
    const activeRef = useRef(false);
    const restoreFocusVisibleRef = useRef(true);
    const reducedMotionTitleCollapsedRef = useRef(false);
    const prepareTitleEditingRef = useRef<() => void>(() => undefined);
    const scheduleTitleMotionRef = useRef<() => void>(() => undefined);
    const titleEditingRef = useRef(false);
    const titleEditStateRef = useRef(createTitleEditState());
    const titleMotionOpenRef = useRef(false);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const summaryRef = useRef<HTMLDivElement>(null);
    const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const motionCleanupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
        null
    );
    const gestureReadyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
        null
    );
    const cancelHoldRef = useRef<(() => void) | null>(null);
    const cancelHold = () => {
        cancelHoldRef.current?.();
        cancelHoldRef.current = null;
    };
    const startEntrance = () => {
        cancelHoldRef.current = null;
        document.body.dataset.navigationDetailState = 'open';
        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches;

        gestureReadyTimerRef.current = setTimeout(
            () => {
                gestureReadyRef.current = true;
                gestureReadyTimerRef.current = null;
            },
            reducedMotion ? 0 : gestureReadyDelay
        );
    };
    const startExit = () => {
        cancelHoldRef.current = null;
        document.body.dataset.navigationDetailState = 'closed';
    };
    const setContentRef = useCallback((element: HTMLDivElement | null) => {
        contentRef.current = element;
        setContentReady(element !== null);
    }, []);
    const resetSettleTimer = () => {
        if (!settleTimerRef.current) return;
        clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
    };

    useLayoutEffect(() => {
        if (motionCleanupTimerRef.current) {
            clearTimeout(motionCleanupTimerRef.current);
            motionCleanupTimerRef.current = null;
        }
        if (gestureReadyTimerRef.current) {
            clearTimeout(gestureReadyTimerRef.current);
            gestureReadyTimerRef.current = null;
        }
        cancelHold();

        if (open) {
            activeRef.current = true;
            gestureReadyRef.current = false;
            delete contentRef.current?.dataset.hasDragged;
            delete document.body.dataset.navigationDetailDragging;
            delete document.body.dataset.navigationDetailSettling;
            document.body.style.removeProperty(
                '--navigation-detail-dismiss-duration'
            );
            clearLayerMotion(document.querySelector<HTMLElement>('.app-frame'));
            document.body.dataset.navigationDetailState = 'opening';
            cancelHoldRef.current = whenFramesSettle(startEntrance);
        } else if (activeRef.current) {
            dragRef.current = null;
            gestureReadyRef.current = false;
            if (settleTimerRef.current) {
                clearTimeout(settleTimerRef.current);
                settleTimerRef.current = null;
            }
            delete contentRef.current?.dataset.settling;
            clearLayerMotion(contentRef.current);
            delete document.body.dataset.navigationDetailSettling;
            clearLayerMotion(document.querySelector<HTMLElement>('.app-frame'));
            if (document.body.dataset.navigationDetailState === 'open')
                cancelHoldRef.current = whenFramesSettle(startExit);
        }
    }, [open]);

    useLayoutEffect(() => {
        if (!open) {
            titleMotionOpenRef.current = false;
            prepareTitleEditingRef.current = () => undefined;
            scheduleTitleMotionRef.current = () => undefined;

            return;
        }

        return setupTitleMotion({
            bodyRef,
            contentRef,
            headerRef,
            prepareTitleEditingRef,
            reducedMotionTitleCollapsedRef,
            scheduleTitleMotionRef,
            titleEditStateRef,
            titleEditingRef,
            titleMotionOpenRef,
            titleRef
        });
    }, [contentReady, open, title]);

    const hasSummary = summary !== undefined;

    useLayoutEffect(() => {
        if (!open || !hasSummary) return;

        return setupSummaryMotion({
            bodyRef,
            contentRef,
            headerRef,
            summaryRef
        });
    }, [contentReady, hasSummary, open, title]);

    useLayoutEffect(() => {
        if (!open) return;

        return setupHeaderCover(bodyRef.current, contentRef.current);
    }, [contentReady, open]);

    useEffect(() => {
        return () => {
            resetSettleTimer();
            // eslint-disable-next-line react-hooks/exhaustive-deps -- teardown must cancel the latest dismissal timer, not the first one
            if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
            if (motionCleanupTimerRef.current)
                clearTimeout(motionCleanupTimerRef.current);
            if (gestureReadyTimerRef.current)
                clearTimeout(gestureReadyTimerRef.current);
            cancelHoldRef.current?.();
            clearTitleMotion(contentRef.current);
            clearSummaryMotion(contentRef.current);
            clearBaseMotion();
        };
    }, []);

    const dragContext = (): EdgeDragContext => ({
        contentRef,
        dismissTimerRef,
        dragRef,
        gestureReadyRef,
        onOpenChange,
        resetSettleTimer,
        settleTimerRef
    });

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay
                    className='navigation-detail-overlay'
                    onPointerDown={(event) => startDrag(dragContext(), event)}
                    onPointerMove={(event) => moveDrag(dragContext(), event)}
                    onPointerUp={(event) => finishDrag(dragContext(), event)}
                    onPointerCancel={(event) =>
                        finishDrag(dragContext(), event, true)
                    }
                />
                <Dialog.Content
                    ref={setContentRef}
                    className={`navigation-detail-content${
                        floatingAction
                            ? ' navigation-detail-content--with-floating-action'
                            : ''
                    }${
                        hasSummary
                            ? ' navigation-detail-content--with-summary'
                            : ''
                    }`}
                    onAnimationEnd={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            event.currentTarget.dataset.state === 'closed'
                        ) {
                            activeRef.current = false;
                            clearTitleMotion(event.currentTarget);
                            clearSummaryMotion(event.currentTarget);
                            motionCleanupTimerRef.current = setTimeout(() => {
                                clearBaseMotion();
                                motionCleanupTimerRef.current = null;
                            }, motionCleanupDelay);
                        }
                    }}
                    onCloseAutoFocus={(event) => {
                        const target = restoreFocusRef?.current;

                        if (!target) return;
                        event.preventDefault();
                        restoreDetailFocus(
                            target,
                            restoreFocusVisibleRef.current
                        );
                    }}
                    onEscapeKeyDown={(event) => {
                        if (titleEditingRef.current) event.preventDefault();
                    }}
                    onOpenAutoFocus={(event) => {
                        restoreFocusVisibleRef.current =
                            restoreFocusPreferenceRef?.current ??
                            restoreFocusVisible ??
                            restoreFocusRef?.current?.matches(
                                ':focus-visible'
                            ) ??
                            true;
                        event.preventDefault();
                        contentRef.current?.focus();
                    }}
                    onTransitionEnd={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            event.propertyName === 'transform' &&
                            event.currentTarget.dataset.dismissing === 'true'
                        )
                            completeDragDismissal(
                                dragContext(),
                                event.currentTarget
                            );
                    }}
                    onPointerDownOutside={(event) => {
                        if (
                            window.matchMedia(mobileMedia).matches ||
                            isToastTarget(event.target) ||
                            isCalculatorBarTarget(event.target)
                        )
                            event.preventDefault();
                    }}
                    onPointerDown={(event) => startDrag(dragContext(), event)}
                    onPointerMove={(event) => moveDrag(dragContext(), event)}
                    onPointerUp={(event) => finishDrag(dragContext(), event)}
                    onPointerCancel={(event) =>
                        finishDrag(dragContext(), event, true)
                    }
                >
                    <HolidayBackdrop />
                    <div
                        className='navigation-detail-handle'
                        aria-hidden='true'
                    />
                    {sideBar ? (
                        <button
                            className='navigation-detail-strip-back'
                            type='button'
                            aria-label={`Back to ${backLabel}`}
                            onClick={() => onOpenChange(false)}
                        >
                            <ChevronLeft size={28} strokeWidth={2.2} />
                        </button>
                    ) : null}
                    <header
                        ref={headerRef}
                        className='navigation-detail-header'
                        onClick={(event) =>
                            scrollToTopOnHeaderTap(event, bodyRef.current)
                        }
                    >
                        <HolidayHeaderScene name='PageHeaderScene' />
                        <button
                            className='navigation-detail-back'
                            type='button'
                            aria-label={`Back to ${backLabel}`}
                            onClick={() => onOpenChange(false)}
                        >
                            <ChevronLeft size={30} strokeWidth={2.1} />
                        </button>
                        <Dialog.Title
                            ref={titleRef}
                            className='navigation-detail-title'
                            aria-label={title}
                            onBlurCapture={(event) => {
                                if (
                                    !(event.target as Element).matches(
                                        '.navigation-detail-title-input'
                                    )
                                )
                                    return;
                                titleEditingRef.current = false;
                                scheduleTitleMotionRef.current();
                            }}
                            onFocusCapture={(event) => {
                                if (
                                    !(event.target as Element).matches(
                                        '.navigation-detail-title-input'
                                    )
                                )
                                    return;
                                if (
                                    contentRef.current?.hasAttribute(
                                        'data-navigation-detail-title-motion'
                                    ) === true &&
                                    !window.matchMedia(
                                        '(prefers-reduced-motion: reduce)'
                                    ).matches
                                )
                                    prepareTitleEditingRef.current();
                                titleEditingRef.current = true;
                                scheduleTitleMotionRef.current();
                            }}
                            onKeyDown={(event) => {
                                if (
                                    event.key === 'Escape' &&
                                    (event.target as Element).matches(
                                        '.navigation-detail-title-input'
                                    )
                                )
                                    event.stopPropagation();
                            }}
                        >
                            {titleContent ?? title}
                        </Dialog.Title>
                        {headerAction && !sideBar ? (
                            <div className='navigation-detail-header-action'>
                                {headerAction}
                            </div>
                        ) : null}
                        <Dialog.Close
                            className='icon-button navigation-detail-close'
                            aria-label='Close'
                        >
                            <X size={22} strokeWidth={2} />
                        </Dialog.Close>
                    </header>
                    <HolidayTrim />
                    {hasSummary ? (
                        <div
                            ref={summaryRef}
                            className='navigation-detail-summary'
                            aria-hidden='true'
                        >
                            <div className='navigation-detail-summary-inner'>
                                {summary}
                            </div>
                        </div>
                    ) : null}
                    <div
                        ref={bodyRef}
                        className='navigation-detail-body'
                        data-still-scroller
                    >
                        {children}
                    </div>
                    {headerAction && sideBar ? (
                        <div className='navigation-detail-strip-action'>
                            {headerAction}
                        </div>
                    ) : null}
                    {floatingAction ? (
                        <div className='navigation-detail-floating-action'>
                            {floatingAction}
                        </div>
                    ) : null}
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
