'use client';

import { useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { NavigationDetail } from '@/components/ui/navigation-detail';
import { useToast } from '@/components/ui/toast-provider';
import {
    ASSISTANT_PREFERENCE_COOKIE,
    BUDGET_AMOUNT_VIEW_COOKIE,
    type BudgetAmountView
} from '@/domain/budget-preferences';
import type { ActivityEntry, MonthSnapshot } from '@/domain/types';
import { createUuid } from '@/domain/uuid';
import type { BudgetMutation } from '@/server/mutation-schema';
import { AppShell, type AppView } from './app-shell';
import { AssistantLauncher } from '@/components/assistant/assistant-launcher';
import { BudgetView } from '@/components/budget/budget-view';
import { HolidayContext } from '@/components/holiday/holiday-context';
import { IncomeView } from '@/components/income/income-view';
import { MonthActionsSheet } from './month-actions-sheet';
import { optimisticSnapshot } from './optimistic';
import { writePreferenceCookie } from './preference-cookie';
import { useHolidayMode } from './use-holiday-mode';
import { useNotificationTarget } from './use-notification-target';
import { useSessionRefresh } from './use-session-refresh';
import { OrganizerView } from '@/components/organize/organizer-view';
import { SettingsView } from '@/components/settings/settings-view';
import { TransactionsView } from '@/components/transactions/transactions-view';
import {
    useBudgetMutation,
    useBudgetSnapshot,
    useConnectivity,
    useDelayedSyncIndicator
} from './use-budget-data';

function viewFromPathname(pathname: string, fallback: AppView): AppView {
    if (pathname === '/transactions') return 'transactions';
    if (pathname === '/income') return 'income';
    if (pathname === '/settings') return 'settings';
    if (pathname === '/organize') return 'organize';
    if (pathname === '/') return 'budget';

    return fallback;
}

const organizerHistoryStateKey = 'betterBudgetOrganizerMonth';

export function BudgetApp({
    assistantAvailable,
    initialAssistantEnabled,
    initialBudgetAmountView,
    initialHolidayChoice,
    initialDate,
    initialSnapshot,
    view
}: {
    assistantAvailable: boolean;
    initialAssistantEnabled: boolean;
    initialBudgetAmountView: BudgetAmountView;
    initialHolidayChoice: string | null;
    initialDate: string;
    initialSnapshot: MonthSnapshot;
    view: AppView;
}) {
    const pathname = usePathname();
    const { data: snapshot, refetch } = useBudgetSnapshot(initialSnapshot);
    const activeView = viewFromPathname(pathname, view);
    const online = useConnectivity();
    const syncing = useDelayedSyncIndicator();
    const showToast = useToast();

    useNotificationTarget();
    useSessionRefresh();
    const organizerTriggerRef = useRef<HTMLElement | null>(null);
    const organizerRestoreFocusVisibleRef = useRef(true);
    const [monthActionsOpen, setMonthActionsOpen] = useState(false);
    const [defaultBudgetAmountView, setDefaultBudgetAmountView] = useState(
        initialBudgetAmountView
    );
    const [budgetAmountView, setBudgetAmountView] = useState(
        initialBudgetAmountView
    );
    const [budgetAnimationKey, setBudgetAnimationKey] = useState(0);
    const [assistantEnabled, setAssistantEnabled] = useState(
        initialAssistantEnabled
    );
    const holiday = useHolidayMode(initialDate, initialHolidayChoice);
    const changeAssistantEnabled = (enabled: boolean) => {
        setAssistantEnabled(enabled);
        writePreferenceCookie(
            ASSISTANT_PREFERENCE_COOKIE,
            enabled ? 'on' : 'off'
        );
    };
    const confirmedMutationIds = useRef(new Set<string>());
    const budgetMutation = useBudgetMutation(
        snapshot.monthKey,
        optimisticSnapshot,
        ({ message, retryable }, input) =>
            showToast(
                retryable &&
                    !confirmedMutationIds.current.has(input.clientMutationId)
                    ? {
                          message,
                          actionLabel: 'Retry',
                          action: () => mutate(input),
                          persistent: true
                      }
                    : { message }
            ),
        (input) => {
            if (input.type === 'copyPreviousMonth')
                setBudgetAnimationKey((current) => current + 1);
        }
    );

    function mutate(input: BudgetMutation) {
        if (!online) {
            showToast({
                message: 'Reconnect before saving financial changes.'
            });

            return false;
        }
        budgetMutation.mutate(input);

        return true;
    }
    const mutateConfirmed = async (input: BudgetMutation) => {
        if (!online) {
            showToast({
                message: 'Reconnect before saving financial changes.'
            });

            return false;
        }
        confirmedMutationIds.current.add(input.clientMutationId);
        try {
            await budgetMutation.mutateAsync(input);

            return true;
        } catch {
            return false;
        } finally {
            confirmedMutationIds.current.delete(input.clientMutationId);
        }
    };
    const deleteTransaction = (entry: ActivityEntry) => {
        const deletion: BudgetMutation = {
            type: 'deleteTransaction',
            clientMutationId: createUuid(),
            monthKey: snapshot.monthKey,
            transactionId: entry.id,
            expectedVersion: entry.version
        };

        if (!mutate(deletion)) return;
        showToast({
            message: `${entry.title} deleted.`,
            actionLabel: 'Undo',
            action: () => {
                mutate({
                    type: 'undoDeleteTransaction',
                    clientMutationId: createUuid(),
                    monthKey: snapshot.monthKey,
                    transactionId: entry.id,
                    expectedVersion: entry.version + 1
                });
            }
        });
    };
    const refreshMonth = async () => {
        if (!online) throw new Error('Reconnect to refresh.');

        const result = await refetch();

        if (result.isError) throw new Error('The month could not be loaded.');
    };
    const navigateView = (nextView: AppView) => {
        if (nextView === activeView) return;
        const nextPath = nextView === 'budget' ? '/' : `/${nextView}`;

        window.history.pushState(
            null,
            '',
            `${nextPath}?month=${snapshot.monthKey}`
        );
    };
    const openOrganizer = (
        trigger: HTMLAnchorElement,
        restoreFocusVisible: boolean
    ) => {
        organizerTriggerRef.current = trigger;
        organizerRestoreFocusVisibleRef.current = restoreFocusVisible;
        if (restoreFocusVisible)
            delete trigger.dataset.navigationDetailRestoredFocus;
        else trigger.dataset.navigationDetailRestoredFocus = 'true';
        window.history.pushState(
            { [organizerHistoryStateKey]: snapshot.monthKey },
            '',
            `/organize?month=${snapshot.monthKey}`
        );
    };
    const closeOrganizer = () => {
        const currentState = window.history.state;
        const openedFromSettings =
            currentState &&
            typeof currentState === 'object' &&
            (currentState as Record<string, unknown>)[
                organizerHistoryStateKey
            ] === snapshot.monthKey;

        if (openedFromSettings) {
            window.history.back();

            return;
        }
        window.history.replaceState(
            null,
            '',
            `/settings?month=${snapshot.monthKey}`
        );
    };
    const settingsSurface =
        activeView === 'settings' || activeView === 'organize';
    const content =
        activeView === 'transactions' ? (
            <TransactionsView
                snapshot={snapshot}
                mutate={mutate}
                onDelete={deleteTransaction}
            />
        ) : activeView === 'income' ? (
            <IncomeView snapshot={snapshot} mutate={mutate} />
        ) : settingsSurface ? (
            <SettingsView
                defaultBudgetAmountView={defaultBudgetAmountView}
                monthKey={snapshot.monthKey}
                onDefaultBudgetAmountViewChange={(nextView) => {
                    setDefaultBudgetAmountView(nextView);
                    writePreferenceCookie(BUDGET_AMOUNT_VIEW_COOKIE, nextView);
                }}
                assistantAvailable={assistantAvailable}
                assistantEnabled={assistantEnabled}
                onAssistantEnabledChange={changeAssistantEnabled}
                holidayTheme={holiday.theme}
                holidayEnabled={holiday.active !== null}
                onHolidayEnabledChange={holiday.setEnabled}
                onOrganize={openOrganizer}
                onMessage={(message) => showToast({ message })}
            />
        ) : (
            <BudgetScreen
                animationKey={budgetAnimationKey}
                amountView={budgetAmountView}
                mutationPending={budgetMutation.isPending}
                snapshot={snapshot}
                mutate={mutate}
                mutateConfirmed={mutateConfirmed}
                onAmountViewChange={setBudgetAmountView}
                onDeleteTransaction={deleteTransaction}
            />
        );

    return (
        <HolidayContext value={holiday.active}>
            <AppShell
                view={activeView}
                monthKey={snapshot.monthKey}
                monthLabel={snapshot.label}
                onViewChange={navigateView}
                onMonthActions={() => setMonthActionsOpen(true)}
                onRefresh={refreshMonth}
                online={online}
                syncing={syncing}
                mutationPending={budgetMutation.isPending}
                floating={
                    assistantAvailable && assistantEnabled ? (
                        <AssistantLauncher
                            monthKey={snapshot.monthKey}
                            onBeamUp={() => {
                                changeAssistantEnabled(false);
                                showToast({
                                    message:
                                        'Better Buddy flew home. Bring him back in Settings.',
                                    actionLabel: 'Undo',
                                    action: () => changeAssistantEnabled(true)
                                });
                            }}
                        />
                    ) : null
                }
            >
                {content}
                {settingsSurface ? (
                    <NavigationDetail
                        backLabel='Settings'
                        open={activeView === 'organize'}
                        onOpenChange={(open) => {
                            if (!open) closeOrganizer();
                        }}
                        restoreFocusRef={organizerTriggerRef}
                        restoreFocusPreferenceRef={
                            organizerRestoreFocusVisibleRef
                        }
                        title='Organize budget'
                    >
                        <OrganizerView
                            snapshot={snapshot}
                            mutate={mutate}
                            mutateConfirmed={mutateConfirmed}
                        />
                    </NavigationDetail>
                ) : null}
                <MonthActionsSheet
                    open={monthActionsOpen}
                    onOpenChange={setMonthActionsOpen}
                    snapshot={snapshot}
                    mutate={mutate}
                    mutationPending={budgetMutation.isPending}
                />
            </AppShell>
        </HolidayContext>
    );
}

function BudgetScreen({
    animationKey,
    amountView,
    mutationPending,
    snapshot,
    mutate,
    mutateConfirmed,
    onAmountViewChange,
    onDeleteTransaction
}: {
    animationKey: number;
    amountView: BudgetAmountView;
    mutationPending: boolean;
    snapshot: MonthSnapshot;
    mutate: (input: BudgetMutation) => boolean;
    mutateConfirmed: (input: BudgetMutation) => Promise<boolean>;
    onAmountViewChange: (amountView: BudgetAmountView) => void;
    onDeleteTransaction: (entry: ActivityEntry) => void;
}) {
    return (
        <BudgetView
            amountView={amountView}
            animationKey={animationKey}
            mutationPending={mutationPending}
            snapshot={snapshot}
            mutate={mutate}
            mutateConfirmed={mutateConfirmed}
            onAmountViewChange={onAmountViewChange}
            onDeleteTransaction={onDeleteTransaction}
        />
    );
}
