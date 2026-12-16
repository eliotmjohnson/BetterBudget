'use client';

import type { HolidayTheme } from '@/components/holiday/theme';
import { AppSwitch } from '@/components/ui/app-switch';

export function SettingsHolidaySection({
    theme,
    enabled,
    onEnabledChange
}: {
    theme: HolidayTheme;
    enabled: boolean;
    onEnabledChange: (enabled: boolean) => void;
}) {
    const { title, description, Icon } = theme.settings;

    return (
        <>
            <h2 className='settings-section-title'>Seasonal</h2>
            <div className='settings-list'>
                <div className='settings-row static-row'>
                    <Icon size={20} />
                    <span>
                        <strong>{title}</strong>
                        <small>{description}</small>
                    </span>
                    <AppSwitch
                        accessibilityLabel={title}
                        checked={enabled}
                        onCheckedChange={onEnabledChange}
                        variant='setting'
                    />
                </div>
            </div>
        </>
    );
}
