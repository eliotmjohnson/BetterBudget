import { BatShape } from './bats';
import { PumpkinShape } from './pumpkins';
import { BareTree, GhostShape } from './shapes';

function Ground() {
    return (
        <svg
            className='holiday-header-ground'
            viewBox='0 0 400 14'
            preserveAspectRatio='none'
        >
            <path d='M0 4Q60 0 130 9T270 9T400 2V14H0Z' fill='#b39ddb' />
        </svg>
    );
}

/** Pumpkins and bare trees low along the two ends of the main top bar. */
export function HalloweenTopBarScene() {
    return (
        <>
            <Ground />
            <svg
                className='holiday-header-art holiday-header-art--start'
                viewBox='0 0 130 48'
            >
                <g opacity='.92'>
                    <g transform='translate(64 43) scale(.56)'>
                        <BareTree />
                    </g>
                    <g transform='translate(9 45) scale(.62)'>
                        <PumpkinShape />
                    </g>
                    <g transform='translate(79 46) scale(.72)'>
                        <PumpkinShape skin='#ee7a2b' />
                    </g>
                    <g transform='translate(94 46) scale(.52)'>
                        <PumpkinShape skin='#f59f4a' />
                    </g>
                </g>
            </svg>
            <svg
                className='holiday-header-art holiday-header-art--end'
                viewBox='0 0 130 48'
            >
                <g opacity='.92'>
                    <g transform='translate(70 43) scale(-.5 .5)'>
                        <BareTree />
                    </g>
                    <g transform='translate(34 24) scale(.36)' fill='#b9a5de'>
                        <BatShape />
                    </g>
                    <g transform='translate(54 46) scale(.66)'>
                        <PumpkinShape />
                    </g>
                    <g transform='translate(121 45) scale(.66)'>
                        <PumpkinShape skin='#ee7a2b' />
                    </g>
                </g>
            </svg>
        </>
    );
}

/**
 * A moonlit corner for a slide-in page's header. What stands on the ground
 * fits the collapsed header; the moon and bats slide off its top.
 */
export function HalloweenPageHeaderScene() {
    return (
        <>
            <Ground />
            <svg
                className='holiday-header-art holiday-header-art--end'
                viewBox='0 0 190 100'
            >
                <g opacity='.92'>
                    <circle cx='98' cy='26' r='21' fill='#fff6dc' />
                    <circle cx='98' cy='26' r='15' fill='#ffeebd' />
                    <g fill='#b9a5de'>
                        <g transform='translate(62 20) scale(.5)'>
                            <BatShape />
                        </g>
                        <g transform='translate(84 38) scale(.36)'>
                            <BatShape />
                        </g>
                    </g>
                </g>
                <g opacity='.92'>
                    <g transform='translate(168 95) scale(.78)'>
                        <BareTree />
                    </g>
                    <g transform='translate(100 64) scale(.56)' opacity='.68'>
                        <GhostShape />
                    </g>
                    <g transform='translate(92 98) scale(.7)'>
                        <PumpkinShape skin='#f59f4a' />
                    </g>
                    <g transform='translate(138 98) scale(.92)'>
                        <PumpkinShape />
                    </g>
                    <g transform='translate(156 98) scale(.66)'>
                        <PumpkinShape skin='#ee7a2b' />
                    </g>
                </g>
            </svg>
        </>
    );
}
