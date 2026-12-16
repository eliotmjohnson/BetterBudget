import { Ghost } from 'lucide-react';
import type { HolidayTheme } from '../theme';
import { HalloweenBackdrop } from './backdrop';
import { BatFlyby } from './bats';
import { HalloweenBunting } from './bunting';
import { CandyCornPattern, HalloweenCelebration } from './candy';
import { BuddyCauldron } from './cauldron';
import { halloweenHeadline, isHalloween } from './dates';
import {
    HalloweenPageHeaderScene,
    HalloweenTopBarScene
} from './header-scenes';
import { PumpkinDial } from './pumpkin-dial';
import { BuddyWitchOutfit, LogoWitchHat } from './witch-outfit';

export const halloweenTheme: HolidayTheme = {
    id: 'halloween',
    settings: {
        title: 'Halloween mode',
        description: 'Pumpkins, friendly ghosts, and candy',
        Icon: Ghost
    },
    slots: {
        Backdrop: HalloweenBackdrop,
        HeaderTrim: HalloweenBunting,
        TopBarScene: HalloweenTopBarScene,
        PageHeaderScene: HalloweenPageHeaderScene,
        LogoAccessory: LogoWitchHat,
        SummaryScene: BatFlyby,
        BuddyOutfit: BuddyWitchOutfit,
        BuddyCraft: BuddyCauldron,
        PullDial: PumpkinDial
    },
    ArcPaint: CandyCornPattern,
    Celebration: HalloweenCelebration,
    celebratesArrival: isHalloween,
    headline: halloweenHeadline,
    buddyGreeting: () => 'Happy Halloween!',
    buddyProtests: [
        'Mind the hat!',
        'That’s a trick, not a treat!',
        'You nearly scared my bolts off!'
    ]
};
