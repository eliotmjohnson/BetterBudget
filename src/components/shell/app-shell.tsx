'use client';

import {
    CalendarCog,
    ChevronLeft,
    ChevronRight,
    CircleDollarSign,
    List,
    PieChart,
    Settings
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    useEffect,
    useRef,
    useState,
    type CSSProperties,
    type MouseEvent,
    type ReactNode
} from 'react';
import { BrandMark } from '@/components/brand-mark';
import { HolidayArrival } from '@/components/holiday/holiday-celebration';
import { useHoliday } from '@/components/holiday/holiday-context';
import {
    HolidayBackdrop,
    HolidayHeaderScene,
    HolidayHeadline,
    HolidayTrim
} from '@/components/holiday/holiday-slot';
import { haltScroll, trackScrollSpeed } from '@/components/ui/halt-scroll';
import {
    scrollToTop,
    scrollToTopOnHeaderTap
} from '@/components/ui/scroll-to-top';
import { afterNextPaint } from '@/components/ui/when-frames-settle';
import { announceTabReselect } from '@/components/ui/tab-reselect';
import { shiftMonth, type MonthKey } from '@/domain/money';
import { MonthPicker } from './month-picker';
import { PullRefreshDial, PullToRefresh } from './pull-to-refresh';
import {
    beginArrowMonthChange,
    beginPickerMonthChange,
    beginTabChange,
    usePageTransition
} from './page-transition';

export type AppView =
    'budget' | 'transactions' | 'income' | 'settings' | 'organize';

const nav = [
    { view: 'budget' as const, href: '/', label: 'Budget', icon: PieChart },
    {
        view: 'transactions' as const,
        href: '/transactions',
        label: 'Transactions',
        icon: List
    },
    {
        view: 'income' as const,
        href: '/income',
        label: 'Income',
        icon: CircleDollarSign
    },
    {
        view: 'settings' as const,
        href: '/settings',
        label: 'Settings',
        icon: Settings
    }
];

export function AppShell({
    view,
    monthKey,
    monthLabel,
    onViewChange,
    onMonthActions,
    onRefresh,
    online,
    syncing,
    mutationPending,
    floating,
    children
}: {
    view: AppView;
    monthKey: MonthKey;
    monthLabel: string;
    onViewChange: (view: AppView) => void;
    onMonthActions: () => void;
    onRefresh?: () => Promise<void>;
    online: boolean;
    syncing: boolean;
    mutationPending: boolean;
    floating?: ReactNode;
    children: ReactNode;
}) {
    const router = useRouter();
    const holiday = useHoliday();
    const path = view === 'budget' ? '/' : `/${view}`;
    const contentView = view === 'organize' ? 'settings' : view;
    const contentRef = useRef<HTMLDivElement>(null);
    const scrollSurfaceRef = useRef<HTMLDivElement>(null);
    const refreshLabel =
        nav.find(({ view: itemView }) => itemView === contentView)?.label ??
        'Budget';
    const cancelTabChangeRef = useRef<(() => void) | null>(null);

    usePageTransition(contentRef, contentView, monthKey);
    useEffect(() => () => cancelTabChangeRef.current?.(), []);
    useEffect(trackScrollSpeed, []);

    const monthHref = (month: MonthKey) => `${path}?month=${month}`;
    const navigate = (
        event: MouseEvent<HTMLAnchorElement>,
        nextView: AppView
    ) => {
        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
        )
            return false;
        event.preventDefault();
        cancelTabChangeRef.current?.();
        if (nextView !== view) {
            haltScroll(contentRef.current);
            cancelTabChangeRef.current = afterNextPaint(() => {
                beginTabChange(view);
                onViewChange(nextView);
            });

            return true;
        }
        announceTabReselect();
        scrollToTop(contentRef.current);

        return true;
    };

    return (
        <div className='app-frame' data-holiday={holiday?.theme.id}>
            <aside className='desktop-sidebar'>
                <BrandMark festive />
                <nav className='desktop-nav' aria-label='Primary navigation'>
                    {nav.map(({ view: itemView, href, label, icon: Icon }) => (
                        <a
                            key={itemView}
                            className={`nav-item ${view === itemView || (view === 'organize' && itemView === 'settings') ? 'active' : ''}`}
                            href={`${href}?month=${monthKey}`}
                            aria-current={
                                contentView === itemView ? 'page' : undefined
                            }
                            onClick={(event) => navigate(event, itemView)}
                        >
                            <Icon size={19} strokeWidth={1.8} />
                            <span>{label}</span>
                        </a>
                    ))}
                </nav>
            </aside>
            <main className='app-main'>
                <HolidayBackdrop />
                <header
                    className='mobile-header'
                    onClick={(event) =>
                        scrollToTopOnHeaderTap(event, contentRef.current)
                    }
                >
                    <HolidayHeaderScene name='TopBarScene' />
                    <BrandMark compact festive />
                    <div
                        className='month-switcher'
                        aria-label={`Selected month ${monthLabel}`}
                    >
                        <Link
                            className='icon-button'
                            href={monthHref(shiftMonth(monthKey, -1))}
                            aria-label='Previous month'
                            onClick={() => beginArrowMonthChange(monthKey)}
                        >
                            <ChevronLeft size={20} />
                        </Link>
                        <MonthPicker
                            monthKey={monthKey}
                            monthLabel={monthLabel}
                            onSelect={(month) => {
                                beginPickerMonthChange();
                                router.push(monthHref(month));
                            }}
                        />
                        <Link
                            className='icon-button'
                            href={monthHref(shiftMonth(monthKey, 1))}
                            aria-label='Next month'
                            onClick={() => beginArrowMonthChange(monthKey)}
                        >
                            <ChevronRight size={20} />
                        </Link>
                    </div>
                    <button
                        className='icon-button'
                        onClick={onMonthActions}
                        disabled={mutationPending}
                        aria-label={
                            mutationPending
                                ? 'Month actions unavailable while saving'
                                : 'Month actions'
                        }
                    >
                        <CalendarCog size={21} strokeWidth={1.8} />
                    </button>
                    <HolidayHeadline />
                </header>
                <HolidayTrim />
                {online ? null : (
                    <div className='offline-banner' role='status'>
                        You’re offline. Unsaved changes will stay in their forms
                        until you reconnect.
                    </div>
                )}
                {syncing ? (
                    <div className='sync-indicator' role='status'>
                        <span className='sync-dot' />
                        Still saving…
                    </div>
                ) : null}
                <div ref={scrollSurfaceRef} className='app-scroll'>
                    {onRefresh ? (
                        <PullToRefresh
                            label={refreshLabel}
                            onRefresh={onRefresh}
                            scrollRef={contentRef}
                            surfaceRef={scrollSurfaceRef}
                        />
                    ) : null}
                    <div
                        key={`${contentView}-${monthKey}`}
                        ref={contentRef}
                        className='app-content app-content--enter'
                        data-still-scroller
                    >
                        {onRefresh ? <PullRefreshDial /> : null}
                        {children}
                    </div>
                </div>
            </main>
            <BottomNav
                contentView={contentView}
                monthKey={monthKey}
                onNavigate={navigate}
            />
            {floating}
            <HolidayArrival />
        </div>
    );
}

function BottomNav({
    contentView,
    monthKey,
    onNavigate
}: {
    contentView: AppView;
    monthKey: MonthKey;
    onNavigate: (
        event: MouseEvent<HTMLAnchorElement>,
        view: AppView
    ) => boolean;
}) {
    const activeIndex = nav.findIndex(
        ({ view: itemView }) => itemView === contentView
    );
    const [lens, setLens] = useState({
        shown: activeIndex,
        index: activeIndex,
        moves: 0
    });
    const moveLens = (shown: number, index: number) =>
        setLens({
            shown,
            index,
            moves: lens.moves + (lens.index === index ? 0 : 1)
        });

    if (lens.shown !== activeIndex) moveLens(activeIndex, activeIndex);

    return (
        <nav
            className='bottom-nav'
            aria-label='Primary navigation'
            style={{ '--bottom-nav-index': lens.index } as CSSProperties}
        >
            <span className='bottom-nav-surface' aria-hidden='true' />
            <span className='bottom-nav-lens' aria-hidden='true'>
                <span
                    key={lens.moves}
                    className='bottom-nav-lens-glass'
                    data-moving={lens.moves > 0 ? 'true' : undefined}
                />
            </span>
            {nav.map(({ view: itemView, href, label, icon: Icon }, index) => (
                <a
                    key={itemView}
                    className={`nav-item ${lens.index === index ? 'active' : ''}`}
                    href={`${href}?month=${monthKey}`}
                    draggable={false}
                    aria-current={contentView === itemView ? 'page' : undefined}
                    onClick={(event) => {
                        if (onNavigate(event, itemView))
                            moveLens(activeIndex, index);
                    }}
                >
                    <Icon size={21} strokeWidth={1.7} />
                    <span>{label}</span>
                </a>
            ))}
        </nav>
    );
}
