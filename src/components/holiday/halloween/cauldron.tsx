/**
 * The cauldron Better Buddy flies home in. It fills his spaceship's box, with
 * its underside where the ship's beam begins.
 */
export function BuddyCauldron() {
    return (
        <svg
            className='buddy-ship-hull'
            viewBox='0 0 384 376'
            stroke='#1b1633'
            strokeWidth='5'
            strokeLinejoin='round'
            strokeLinecap='round'
        >
            <path
                d='M92 232 76 262M292 232l16 30'
                fill='none'
                strokeWidth='20'
            />
            <path
                d='M62 104C-4 196 78 258 192 258S388 196 322 104Z'
                fill='#54408a'
            />
            <path
                d='M70 138q-16 52 22 78'
                fill='none'
                stroke='#8a74c4'
                strokeWidth='10'
            />
            <ellipse cx='192' cy='98' rx='156' ry='34' fill='#6d56a8' />
            <ellipse cx='192' cy='94' rx='130' ry='23' fill='#9bd65b' />
            <g fill='#b8e986'>
                <circle cx='142' cy='76' r='21' />
                <circle cx='186' cy='58' r='14' />
                <circle cx='232' cy='78' r='25' />
                <circle cx='214' cy='26' r='9' />
            </g>
            <g fill='#ffc94d' strokeWidth='4'>
                <path d='m128 178 20-30 20 30ZM216 178l20-30 20 30Z' />
                <path d='M122 198q70 48 140 0-18 4-28 3l-8 12-12-9q-22 4-44 0l-12 9-8-12q-10 1-28-3Z' />
            </g>
        </svg>
    );
}
