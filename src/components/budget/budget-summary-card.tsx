'use client';

import { useId, useLayoutEffect, useRef, type CSSProperties } from 'react';
import type { MonthSnapshot } from '@/domain/types';
import {
    fitAmountStyle,
    money,
    spentView
} from '@/components/shared/budget-view-helpers';
import { useHoliday } from '@/components/holiday/holiday-context';
import {
    HolidayBoundary,
    HolidaySlot
} from '@/components/holiday/holiday-slot';
import { remainingAvailableProgress } from './budget-category-section';

export function budgetBalanceView(snapshot: MonthSnapshot) {
    const leftToBudgetCents = BigInt(snapshot.summary.leftToBudgetCents);
    const isOverBudget = leftToBudgetCents < 0n;

    return {
        isOverBudget,
        label: isOverBudget ? 'Over budget' : 'Left to budget',
        amount: money(
            (isOverBudget ? -leftToBudgetCents : leftToBudgetCents).toString()
        )
    };
}

export const summaryArcTrack = 'M18 108 A98 98 0 0 1 214 108';

export function summaryArcProgress(snapshot: MonthSnapshot) {
    const summaryAvailable = snapshot.categories.reduce(
        (total, category) => total + BigInt(category.availableCents),
        0n
    );
    const progress = remainingAvailableProgress(
        summaryAvailable,
        BigInt(snapshot.summary.spentCents)
    );
    const angle = Math.PI + (Math.PI * progress) / 100;

    return {
        progress,
        path: `M18 108 A98 98 0 0 1 ${116 + 98 * Math.cos(angle)} ${108 + 98 * Math.sin(angle)}`
    };
}

export function BudgetSummaryCard({ snapshot }: { snapshot: MonthSnapshot }) {
    const ArcPaint = useHoliday()?.theme.ArcPaint;
    const arcPaintId = useId().replaceAll(':', '');
    const summaryArcProgressRef = useRef<SVGPathElement>(null);
    const {
        isOverBudget,
        label: budgetBalanceLabel,
        amount: budgetBalance
    } = budgetBalanceView(snapshot);
    const spent = spentView(snapshot.summary.spentCents);
    const summaryArcOverflow = Math.max(0, budgetBalance.length - 6);
    const summaryArcStyle = {
        '--summary-arc-width': `${Math.min(
            310,
            232 + summaryArcOverflow * 26
        )}px`,
        '--summary-amount-size': `${Math.max(
            36,
            50 - Math.max(0, budgetBalance.length - 9) * 3
        )}px`
    } as CSSProperties;
    const { progress, path: summaryArcProgressPath } =
        summaryArcProgress(snapshot);

    useLayoutEffect(() => {
        const path = summaryArcProgressRef.current;

        if (!path) return;
        const updateProgressLength = () => {
            const matrix = path.getScreenCTM();

            if (!matrix) return;
            const pathLength = path.getTotalLength();
            const sampleCount = 64;
            const firstPoint = path.getPointAtLength(0);
            let previousX = matrix.a * firstPoint.x + matrix.c * firstPoint.y;
            let previousY = matrix.b * firstPoint.x + matrix.d * firstPoint.y;
            let renderedLength = 0;

            for (let index = 1; index <= sampleCount; index += 1) {
                const point = path.getPointAtLength(
                    (pathLength * index) / sampleCount
                );
                const x = matrix.a * point.x + matrix.c * point.y;
                const y = matrix.b * point.x + matrix.d * point.y;

                renderedLength += Math.hypot(x - previousX, y - previousY);
                previousX = x;
                previousY = y;
            }
            path.style.setProperty(
                '--summary-arc-progress-length',
                `${renderedLength}px`
            );
            path.setAttribute('data-measured', 'true');
        };

        updateProgressLength();
        const resizeObserver = new ResizeObserver(updateProgressLength);

        if (path.ownerSVGElement) resizeObserver.observe(path.ownerSVGElement);

        return () => resizeObserver.disconnect();
    }, [progress]);

    return (
        <div className='summary-card budget-summary'>
            <HolidaySlot name='SummaryScene' />
            <div className='summary-arc' style={summaryArcStyle}>
                <svg
                    viewBox='0 0 232 118'
                    preserveAspectRatio='none'
                    aria-hidden='true'
                >
                    {ArcPaint ? (
                        <HolidayBoundary>
                            <defs>
                                <ArcPaint id={arcPaintId} />
                            </defs>
                        </HolidayBoundary>
                    ) : null}
                    <path
                        d={summaryArcTrack}
                        pathLength='100'
                        fill='none'
                        stroke='#eef0f3'
                        strokeWidth='18'
                        strokeLinecap='round'
                        vectorEffect='non-scaling-stroke'
                    />
                    {progress > 0 ? (
                        <path
                            ref={summaryArcProgressRef}
                            className='summary-arc-progress'
                            d={summaryArcProgressPath}
                            fill='none'
                            stroke={
                                ArcPaint
                                    ? `url(#${arcPaintId}) var(--summary-arc-color)`
                                    : 'var(--summary-arc-color)'
                            }
                            strokeWidth='18'
                            strokeLinecap='round'
                            vectorEffect='non-scaling-stroke'
                        />
                    ) : null}
                </svg>
                <div className='summary-focus'>
                    <span className='summary-label'>{budgetBalanceLabel}</span>
                    <strong
                        className={`summary-amount${isOverBudget ? ' budget-balance-over' : ''}`}
                        data-budget-balance-anchor
                    >
                        {budgetBalance}
                    </strong>
                </div>
            </div>
            <div className='desktop-summary-copy'>
                <span className='summary-label'>{budgetBalanceLabel}</span>
                <strong
                    className={`summary-amount${isOverBudget ? ' budget-balance-over' : ''}`}
                >
                    {budgetBalance}
                </strong>
            </div>
            <div className='desktop-bars' aria-label='Month totals'>
                <div className='desktop-bar'>
                    <div
                        className='desktop-bar-fill'
                        style={{
                            height: '92px',
                            background: 'var(--mint)'
                        }}
                    />
                    <span>Income</span>
                    <strong
                        style={fitAmountStyle(
                            money(snapshot.summary.expectedIncomeCents)
                        )}
                    >
                        {money(snapshot.summary.expectedIncomeCents)}
                    </strong>
                </div>
                <div className='desktop-bar'>
                    <div
                        className='desktop-bar-fill'
                        style={{
                            height: '82px',
                            background: 'var(--sky)'
                        }}
                    />
                    <span>Planned</span>
                    <strong
                        style={fitAmountStyle(
                            money(snapshot.summary.plannedCents)
                        )}
                    >
                        {money(snapshot.summary.plannedCents)}
                    </strong>
                </div>
                <div className='desktop-bar'>
                    <div
                        className='desktop-bar-fill'
                        style={{
                            height: '61px',
                            background: 'var(--coral)'
                        }}
                    />
                    <span>{spent.label}</span>
                    <strong
                        className={spent.added ? 'positive' : undefined}
                        style={fitAmountStyle(spent.amount)}
                    >
                        {spent.amount}
                    </strong>
                </div>
                <div className='desktop-bar'>
                    <div
                        className='desktop-bar-fill'
                        style={{
                            height: '14px',
                            background: 'var(--blue)'
                        }}
                    />
                    <span>{isOverBudget ? 'Over' : 'Left'}</span>
                    <strong
                        className={
                            isOverBudget ? 'budget-balance-over' : undefined
                        }
                    >
                        {budgetBalance}
                    </strong>
                </div>
            </div>
            <div className='summary-stats'>
                <div className='summary-stat'>
                    <span>Income</span>
                    <strong
                        style={fitAmountStyle(
                            money(snapshot.summary.expectedIncomeCents)
                        )}
                    >
                        {money(snapshot.summary.expectedIncomeCents)}
                    </strong>
                </div>
                <div className='summary-stat'>
                    <span>Planned</span>
                    <strong
                        style={fitAmountStyle(
                            money(snapshot.summary.plannedCents)
                        )}
                    >
                        {money(snapshot.summary.plannedCents)}
                    </strong>
                </div>
                <div className='summary-stat'>
                    <span>{spent.label}</span>
                    <strong
                        className={spent.added ? 'positive' : undefined}
                        style={fitAmountStyle(spent.amount)}
                    >
                        {spent.amount}
                    </strong>
                </div>
            </div>
        </div>
    );
}
