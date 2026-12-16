export const BUDGET_AMOUNT_VIEW_COOKIE = 'better-budget-amount-view-v1';

export type BudgetAmountView = 'planned' | 'available';

export const DEFAULT_BUDGET_AMOUNT_VIEW: BudgetAmountView = 'available';

export function parseBudgetAmountView(
    value: string | null | undefined
): BudgetAmountView {
    return value === 'planned' || value === 'available'
        ? value
        : DEFAULT_BUDGET_AMOUNT_VIEW;
}

export const ASSISTANT_PREFERENCE_COOKIE = 'better-budget-assistant-v1';

/** Better Buddy is on for a device unless that device turned it off. */
export function parseAssistantPreference(
    value: string | null | undefined
): boolean {
    return value !== 'off';
}

export const HOLIDAY_PREFERENCE_COOKIE = 'better-budget-holiday-v1';

/**
 * The key of the season a device turned its holiday theme on for, or `null`.
 * The cookie holds that season rather than "on", so the theme is off again the
 * next time a holiday comes around.
 */
export function parseHolidayPreference(
    value: string | null | undefined
): string | null {
    return value && /^[a-z-]+-\d{4}$/.test(value) ? value : null;
}
