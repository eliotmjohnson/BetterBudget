'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { useContinuousCorners } from './continuous-corners';
import { isCalculatorBarTarget } from './currency-input/operator-bar';
import { useKeyboardFit } from './keyboard-fit';
import { keepDrawingDuringEntrance } from './sheet-entrance';
import { useSheetStripReach } from './sheet-strip-reach';
import { focusStill, isStillField } from './still-focus';
import { isToastTarget } from './toast-provider';
import {
    useEffect,
    useId,
    useRef,
    type PointerEvent as ReactPointerEvent,
    type RefObject,
    type ReactNode
} from 'react';
import {
    createPointerTrack,
    exitMotion,
    getCoalescedPointerSamples,
    recordPointerSamples,
    releaseVelocity,
    type PointerTrack
} from './gesture-release';

interface DragState {
    pointerId: number;
    originY: number;
    startY: number;
    height: number;
    track: PointerTrack;
}

const settleDuration = 400;
const settleCurve = 'cubic-bezier(0.29, 1, 0.29, 1)';
const exitOvershoot = 64;
const translateY = (distance: number) => `translate3d(0, ${distance}px, 0)`;
const DRAG_CARET_PX = 4;
const CARET_HIDDEN = 'data-caret-hidden';

function renderedOffset(content: HTMLElement) {
    return new DOMMatrixReadOnly(getComputedStyle(content).transform).m42;
}

export function restoreSheetFocus(target: HTMLElement, focusVisible: boolean) {
    if (!focusVisible) target.dataset.sheetRestoredFocus = 'true';
    target.focus({ preventScroll: true });
    if (focusVisible) return;

    requestAnimationFrame(() => {
        if (document.activeElement !== target) {
            delete target.dataset.sheetRestoredFocus;

            return;
        }

        const clearRestoredFocus = () => {
            delete target.dataset.sheetRestoredFocus;
            target.removeEventListener('blur', clearRestoredFocus);
            target.removeEventListener('keydown', clearRestoredFocus);
        };

        target.addEventListener('blur', clearRestoredFocus, { once: true });
        target.addEventListener('keydown', clearRestoredFocus, { once: true });
    });
}

/**
 * The text field inside `content` that has focus, if any.
 */
function focusedFieldIn(content: HTMLElement) {
    const active = document.activeElement;

    return (active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement) &&
        content.contains(active)
        ? active
        : null;
}

/**
 * Hides or shows the caret of a focused text field inside `content` while a
 * drag moves the sheet. iOS draws the caret itself and does not move it with
 * the sheet's transform, so it floated where the field had been. The
 * `data-caret-hidden` rule makes it transparent, and the selection is widened
 * and restored because iOS repaints a caret only when the selection changes.
 * An empty field has nothing to select, so it briefly holds a space to
 * select instead: the widened selection was otherwise no change at all, and
 * the caret of an empty Change password field stayed visible mid-drag.
 */
function hideCaretIn(content: HTMLElement, hidden: boolean) {
    if (content.hasAttribute(CARET_HIDDEN) === hidden) return;
    content.toggleAttribute(CARET_HIDDEN, hidden);
    const field = focusedFieldIn(content);

    if (!field) return;
    const { selectionEnd, selectionStart, value } = field;

    if (selectionStart === null || selectionEnd === null) return;
    if (value) field.setSelectionRange(0, value.length);
    else {
        field.value = ' ';
        field.setSelectionRange(0, 1);
        field.value = value;
    }
    field.setSelectionRange(selectionStart, selectionEnd);
}

/**
 * What had focus as a sheet opened, to return focus to when it closes if the
 * caller names no `restoreFocusRef`. The sheets open from controlled state
 * rather than Radix's own trigger, so Radix returned focus to nothing and it
 * fell to the page: after Escape closed Add transaction, Tab started over from
 * the top instead of the button that opened it. A text field is left out,
 * because focusing one again after a tap outside can raise the on-screen
 * keyboard.
 */
function focusOpener() {
    const active = document.activeElement;

    return active instanceof HTMLElement &&
        active !== document.body &&
        !active.matches('input, textarea, select')
        ? active
        : null;
}

export function Sheet({
    open,
    onOpenChange,
    onExitComplete,
    onDragDismissStart,
    title,
    titleAdornment,
    variant = 'standard',
    layer = 'base',
    footer,
    headerAction,
    headerActionVisibility = 'all',
    headerAccessory,
    showHandle = true,
    followKeyboard = false,
    restoreFocusRef,
    restoreFocusVisible,
    interactionDisabled = false,
    children
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onExitComplete?: () => void;
    onDragDismissStart?: () => void;
    title: string;
    titleAdornment?: ReactNode;
    variant?:
        'standard' | 'raised-mobile' | 'capped-mobile' | 'full-screen-mobile';
    layer?: 'base' | 'nested';
    footer?: ReactNode;
    headerAction?: ReactNode;
    headerActionVisibility?: 'all' | 'mobile';
    headerAccessory?: ReactNode;
    showHandle?: boolean;
    followKeyboard?: boolean;
    restoreFocusRef?: RefObject<HTMLElement | null>;
    restoreFocusVisible?: boolean;
    interactionDisabled?: boolean;
    children: ReactNode;
}) {
    const contentRef = useRef<HTMLDivElement>(null);
    const [cornersRef] = useContinuousCorners<HTMLDivElement>({
        clipToCurve: true
    });
    const overlayRef = useRef<HTMLDivElement>(null);
    const shieldId = useId();
    const dragRef = useRef<DragState | null>(null);
    const restoreFocusVisibleRef = useRef(true);
    const openerRef = useRef<HTMLElement | null>(null);
    const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useKeyboardFit(contentRef, open, followKeyboard);
    const attachContent = useSheetStripReach(contentRef);

    useEffect(
        () => () => {
            if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
            if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
        },
        []
    );

    useEffect(() => {
        if (!open) {
            dragRef.current = null;

            return;
        }
        const stopDrawing = keepDrawingDuringEntrance(() => contentRef.current);
        let enterFrame = requestAnimationFrame(() => {
            enterFrame = requestAnimationFrame(() => {
                if (overlayRef.current) overlayRef.current.dataset.entered = '';
            });
        });

        return () => {
            cancelAnimationFrame(enterFrame);
            stopDrawing();
        };
    }, [open]);

    const fadeOverlay = (progress: number, transition = 'none') => {
        const overlay = overlayRef.current;

        if (!overlay) return;
        overlay.style.transition = transition;
        overlay.style.opacity = String(1 - Math.min(1, Math.max(0, progress)));
    };
    const completeDragDismissal = (content: HTMLDivElement) => {
        if (content.dataset.dismissing !== 'true') return;

        delete content.dataset.dismissing;
        content.style.setProperty('--sheet-drag-y', 'calc(100% + 64px)');
        content.style.setProperty('--sheet-dismiss-duration', '1ms');
        overlayRef.current?.style.setProperty(
            '--sheet-dismiss-duration',
            '1ms'
        );
        if (dismissTimerRef.current) {
            clearTimeout(dismissTimerRef.current);
            dismissTimerRef.current = null;
        }
        onOpenChange(false);
    };
    const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
        const drag = dragRef.current;
        const content = contentRef.current;

        if (!drag || !content || drag.pointerId !== event.pointerId) return;
        const samples = getCoalescedPointerSamples(event.nativeEvent);
        const latestSample = samples[samples.length - 1] ?? event.nativeEvent;

        recordPointerSamples(drag.track, samples);
        const offset = Math.max(
            0,
            drag.originY + latestSample.clientY - drag.startY
        );

        content.style.transform = translateY(offset);
        fadeOverlay(offset / drag.height);
        if (offset > DRAG_CARET_PX) hideCaretIn(content, true);
    };
    const settleDrag = (content: HTMLDivElement) => {
        content.style.removeProperty('transition');
        content.dataset.settling = 'true';
        void content.offsetHeight;
        content.style.transform = translateY(0);
        fadeOverlay(0, `opacity ${settleDuration}ms ${settleCurve}`);
        settleTimerRef.current = setTimeout(() => {
            delete content.dataset.settling;
            content.style.removeProperty('transform');
            hideCaretIn(content, false);
            overlayRef.current?.style.removeProperty('opacity');
            overlayRef.current?.style.removeProperty('transition');
            settleTimerRef.current = null;
        }, settleDuration);
    };
    const releaseInPlace = (content: HTMLDivElement) => {
        content.style.removeProperty('transform');
        overlayRef.current?.style.removeProperty('opacity');
        overlayRef.current?.style.removeProperty('transition');
        hideCaretIn(content, false);
    };
    const dismissDrag = (
        content: HTMLDivElement,
        offset: number,
        velocity: number
    ) => {
        const exitDistance =
            content.getBoundingClientRect().height + exitOvershoot;
        const { curve, duration, transition } = exitMotion(
            exitDistance - offset,
            velocity
        );

        content.dataset.dismissing = 'true';
        onDragDismissStart?.();
        void content.offsetHeight;
        content.style.transition = transition;
        content.style.transform = translateY(exitDistance);
        fadeOverlay(1, `opacity ${duration}ms ${curve}`);
        dismissTimerRef.current = setTimeout(
            () => completeDragDismissal(content),
            duration + 80
        );
    };
    const finishDrag = (
        event: ReactPointerEvent<HTMLDivElement>,
        cancelled = false
    ) => {
        const drag = dragRef.current;
        const content = contentRef.current;

        if (!drag || !content || drag.pointerId !== event.pointerId) return;

        const samples = getCoalescedPointerSamples(event.nativeEvent);
        const latestSample = samples[samples.length - 1] ?? event.nativeEvent;
        const velocity = releaseVelocity(
            drag.track,
            event.nativeEvent,
            samples
        );

        dragRef.current = null;
        const distance = Math.max(
            0,
            drag.originY + latestSample.clientY - drag.startY
        );
        const offset = renderedOffset(content);

        delete content.dataset.dragging;
        const height = content.getBoundingClientRect().height;
        const threshold = Math.min(180, height * 0.26);
        const projectedDistance = distance + Math.max(0, velocity) * 180;
        const dismiss =
            !cancelled &&
            (distance >= threshold ||
                (distance >= 32 && velocity >= 0.65) ||
                (distance >= 24 && projectedDistance >= threshold * 1.12));

        if (dismiss) {
            focusedFieldIn(content)?.blur();
            hideCaretIn(content, false);
            dismissDrag(content, offset, velocity);
        } else if (offset < 1) releaseInPlace(content);
        else settleDrag(content);
    };
    const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (
            interactionDisabled ||
            dragRef.current ||
            event.button !== 0 ||
            window.matchMedia('(min-width: 760px)').matches ||
            (event.target as Element).closest('button')
        )
            return;
        const content = contentRef.current;

        if (!content || content.dataset.dismissing === 'true') return;
        const offset = Math.max(0, renderedOffset(content));

        if (settleTimerRef.current) {
            clearTimeout(settleTimerRef.current);
            settleTimerRef.current = null;
        }
        delete content.dataset.settling;
        content.style.removeProperty('transition');
        content.style.transform = translateY(offset);
        content.style.removeProperty('--sheet-dismiss-duration');
        overlayRef.current?.style.removeProperty('--sheet-dismiss-duration');
        content.dataset.dragging = 'true';
        content.dataset.hasDragged = 'true';
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = {
            pointerId: event.pointerId,
            originY: offset,
            startY: event.clientY,
            height: content.getBoundingClientRect().height,
            track: createPointerTrack(event.nativeEvent, 'clientY')
        };
    };
    const changeOpen = (nextOpen: boolean) => {
        if (!nextOpen && interactionDisabled) return;
        onOpenChange(nextOpen);
    };

    return (
        <Dialog.Root open={open} onOpenChange={changeOpen}>
            <Dialog.Portal>
                <Dialog.Overlay
                    ref={overlayRef}
                    className='sheet-overlay'
                    data-layer={layer}
                />
                <Dialog.Content
                    ref={attachContent}
                    className='sheet-content'
                    data-has-footer={footer ? 'true' : 'false'}
                    data-interaction-disabled={
                        interactionDisabled ? 'true' : 'false'
                    }
                    data-layer={layer}
                    data-variant={variant}
                    data-keyboard-shield-id={shieldId}
                    inert={interactionDisabled}
                    onEscapeKeyDown={(event) => {
                        if (interactionDisabled) event.preventDefault();
                    }}
                    onCloseAutoFocus={(event) => {
                        const opener = openerRef.current;
                        const target =
                            restoreFocusRef?.current ??
                            (opener?.isConnected ? opener : null);

                        openerRef.current = null;
                        if (!target) return;
                        event.preventDefault();
                        restoreSheetFocus(
                            target,
                            restoreFocusVisibleRef.current
                        );
                    }}
                    onOpenAutoFocus={(event) => {
                        openerRef.current = focusOpener();
                        restoreFocusVisibleRef.current =
                            restoreFocusVisible ??
                            (
                                restoreFocusRef?.current ?? openerRef.current
                            )?.matches(':focus-visible') ??
                            true;
                        event.preventDefault();
                        const field = contentRef.current?.querySelector(
                            '[data-sheet-autofocus]'
                        );

                        if (field && isStillField(field))
                            focusStill(field, true);
                        else contentRef.current?.focus();
                    }}
                    onPointerDownOutside={(event) => {
                        if (
                            interactionDisabled ||
                            isToastTarget(event.target) ||
                            isCalculatorBarTarget(event.target)
                        )
                            event.preventDefault();
                    }}
                    onAnimationEnd={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            event.currentTarget.dataset.state === 'closed'
                        ) {
                            onExitComplete?.();
                        }
                    }}
                    onTransitionEnd={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            event.propertyName === 'transform' &&
                            event.currentTarget.dataset.dismissing === 'true'
                        )
                            completeDragDismissal(event.currentTarget);
                    }}
                >
                    <div
                        className='sheet-surface'
                        ref={cornersRef}
                        aria-hidden='true'
                    />
                    <div
                        className='sheet-drag-region sheet-drag-region--active'
                        onPointerDown={startDrag}
                        onPointerMove={moveDrag}
                        onPointerUp={(event) => finishDrag(event)}
                        onPointerCancel={(event) => finishDrag(event, true)}
                    >
                        {showHandle ? (
                            <div className='sheet-handle' aria-hidden='true' />
                        ) : null}
                        <div className='sheet-header'>
                            {titleAdornment ? (
                                <div className='sheet-title-group'>
                                    {titleAdornment}
                                    <Dialog.Title className='sheet-title'>
                                        {title}
                                    </Dialog.Title>
                                </div>
                            ) : (
                                <Dialog.Title className='sheet-title'>
                                    {title}
                                </Dialog.Title>
                            )}
                            {headerAction ? (
                                <div
                                    className='sheet-header-action'
                                    data-visibility={headerActionVisibility}
                                >
                                    {headerAction}
                                </div>
                            ) : null}
                            <Dialog.Close className='sr-only' tabIndex={-1}>
                                Close
                            </Dialog.Close>
                        </div>
                        {headerAccessory ? (
                            <div className='sheet-header-accessory'>
                                {headerAccessory}
                            </div>
                        ) : null}
                    </div>
                    <div className='sheet-body' data-still-scroller>
                        {children}
                    </div>
                    {footer ? (
                        <div className='sheet-footer'>{footer}</div>
                    ) : null}
                </Dialog.Content>
                <div
                    className='sheet-keyboard-shield'
                    data-keyboard-shield={shieldId}
                    data-layer={layer}
                    aria-hidden='true'
                />
            </Dialog.Portal>
        </Dialog.Root>
    );
}
