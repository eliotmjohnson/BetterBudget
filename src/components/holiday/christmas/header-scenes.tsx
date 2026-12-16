import { PineTree } from './backdrop';

const nearGreen = '#6fa58c';
const farGreen = '#93bda9';

function Snowbank() {
    return (
        <svg
            className='holiday-header-ground'
            viewBox='0 0 400 14'
            preserveAspectRatio='none'
        >
            <path d='M0 4Q60 0 130 9T270 9T400 2V14H0Z' fill='#b9d4c7' />
        </svg>
    );
}

/** A snowman about 34 units tall, standing on the origin. */
function Snowman() {
    return (
        <>
            <g fill='#fff' stroke='#b4cdc3' strokeWidth='1.4'>
                <circle cy='-9' r='9.5' />
                <circle cy='-24' r='7' />
            </g>
            <path
                d='M-6.5-19Q0-15.5 6.5-19L7-16.5Q0-13-7-16.5ZM3-16 7-9 3.5-8 1-15Z'
                fill='#d2343c'
            />
            <path d='M-6-29H6V-30.5H4V-37H-4V-30.5H-6Z' fill='#4d6f61' />
            <path d='M0-24 6-22.5 0-22Z' fill='#f08a3c' />
            <g fill='#34493f'>
                <circle cx='-2.5' cy='-26' r='.9' />
                <circle cx='2.5' cy='-26' r='.9' />
                <circle cy='-10' r='.9' />
                <circle cy='-6' r='.9' />
            </g>
        </>
    );
}

/** Snowy pines low along the two ends of the main top bar. */
export function ChristmasTopBarScene() {
    return (
        <>
            <Snowbank />
            <svg
                className='holiday-header-art holiday-header-art--start'
                viewBox='0 0 130 48'
            >
                <PineTree
                    snowOutline='#7fa596'
                    pine={{ x: 8, base: 45, height: 30 }}
                    color={farGreen}
                />
                <PineTree
                    snowOutline='#7fa596'
                    pine={{ x: 62, base: 45, height: 36 }}
                    color={nearGreen}
                />
                <PineTree
                    snowOutline='#7fa596'
                    pine={{ x: 78, base: 46, height: 25 }}
                    color={farGreen}
                />
            </svg>
            <svg
                className='holiday-header-art holiday-header-art--end'
                viewBox='0 0 130 48'
            >
                <PineTree
                    snowOutline='#7fa596'
                    pine={{ x: 52, base: 46, height: 24 }}
                    color={farGreen}
                />
                <PineTree
                    snowOutline='#7fa596'
                    pine={{ x: 68, base: 45, height: 35 }}
                    color={nearGreen}
                />
                <PineTree
                    snowOutline='#7fa596'
                    pine={{ x: 122, base: 45, height: 30 }}
                    color={farGreen}
                />
            </svg>
        </>
    );
}

/**
 * A snowy corner for a slide-in page's header. What stands on the ground fits
 * the collapsed header; the star slides off its top.
 */
export function ChristmasPageHeaderScene() {
    return (
        <>
            <Snowbank />
            <svg
                className='holiday-header-art holiday-header-art--end'
                viewBox='0 0 190 100'
            >
                <path
                    d='M98 10Q99.5 24.5 114 26 99.5 27.5 98 42 96.5 27.5 82 26 96.5 24.5 98 10Z'
                    fill='#f0cf82'
                />
                <g fill='#c9ddd3'>
                    <circle cx='62' cy='18' r='2' />
                    <circle cx='74' cy='42' r='1.6' />
                    <circle cx='126' cy='46' r='1.8' />
                    <circle cx='46' cy='36' r='1.4' />
                </g>
                <PineTree
                    snowOutline='#7fa596'
                    pine={{ x: 84, base: 96, height: 34 }}
                    color={farGreen}
                />
                <PineTree
                    snowOutline='#7fa596'
                    pine={{ x: 150, base: 95, height: 58 }}
                    color={farGreen}
                />
                <PineTree
                    snowOutline='#7fa596'
                    pine={{ x: 174, base: 97, height: 42 }}
                    color={nearGreen}
                />
                <g transform='translate(118 98)' opacity='.85'>
                    <Snowman />
                </g>
            </svg>
        </>
    );
}
