import { TreePine } from 'lucide-react';
import type { HolidayTheme } from '../theme';
import { ChristmasBackdrop } from './backdrop';
import { CandyCanePattern } from './candy-cane';
import { ChristmasCelebration } from './celebration';
import {
    christmasGreeting,
    christmasHeadline,
    isChristmasDay,
    isNewYear
} from './dates';
import {
    ChristmasPageHeaderScene,
    ChristmasTopBarScene
} from './header-scenes';
import { ChristmasLights } from './lights';
import { BuddySantaOutfit, LogoSantaHat } from './santa-outfit';
import { BuddySleigh, SantaFlyby } from './sleigh';
import { SnowflakeDial } from './snowflake';

export const christmasTheme: HolidayTheme = {
    id: 'christmas',
    settings: {
        title: 'Christmas mode',
        description: 'Snow, lights, and a visit from Santa',
        Icon: TreePine
    },
    slots: {
        Backdrop: ChristmasBackdrop,
        HeaderTrim: ChristmasLights,
        TopBarScene: ChristmasTopBarScene,
        PageHeaderScene: ChristmasPageHeaderScene,
        LogoAccessory: LogoSantaHat,
        SummaryScene: SantaFlyby,
        BuddyOutfit: BuddySantaOutfit,
        BuddyCraft: BuddySleigh,
        PullDial: SnowflakeDial
    },
    ArcPaint: CandyCanePattern,
    Celebration: ChristmasCelebration,
    celebratesArrival: (date) => isChristmasDay(date) || isNewYear(date),
    headline: christmasHeadline,
    buddyGreeting: christmasGreeting,
    buddyProtests: [
        'Mind the hat!',
        'That’s going on the naughty list!',
        'Ho ho… ow!'
    ]
};
