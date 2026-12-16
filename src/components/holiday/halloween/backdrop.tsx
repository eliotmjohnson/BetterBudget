import { PumpkinPatch } from './pumpkins';
import { BareTree, GhostShape } from './shapes';

const windows = [
    { x: -19, y: -46 },
    { x: 7, y: -46 },
    { x: -6, y: -80 }
];
const trees = [
    { x: 60, base: 224, scale: 0.9 },
    { x: 214, base: 206, scale: 1.1 },
    { x: 410, base: 212, scale: 0.85 },
    { x: 560, base: 216, scale: 0.8 },
    { x: 876, base: 208, scale: 1 },
    { x: 1060, base: 212, scale: 0.86 },
    { x: 1236, base: 216, scale: 1.1 },
    { x: 1386, base: 208, scale: 0.9 }
];

function HauntedHouse({ x, base }: { x: number; base: number }) {
    return (
        <g transform={`translate(${x} ${base})`}>
            <g
                fill='#c4b4e4'
                stroke='#c4b4e4'
                strokeWidth='3'
                strokeLinejoin='round'
            >
                <path d='M-28 6V-54H28V6ZM-36-52-22-70H22L36-52Z' />
                <path d='M-15-68V-94H15V-68ZM-20-93 1-124 20-93Z' />
                <path d='M18-68V-84H25V-64Z' />
            </g>
            <g fill='#ffd27a'>
                {windows.map((window) => (
                    <rect
                        key={`${window.x}:${window.y}`}
                        x={window.x}
                        y={window.y}
                        width='12'
                        height='15'
                        rx='5'
                    />
                ))}
            </g>
            <path d='M-8 6V-14a8 8 0 0 1 16 0V6Z' fill='#a78fd4' />
        </g>
    );
}

/** One of the smiling ghosts that bob over the hills. */
function FriendlyGhost({ side }: { side: 'left' | 'right' }) {
    return (
        <svg
            className={`halloween-ghost halloween-ghost--${side}`}
            viewBox='0 0 48 56'
        >
            <GhostShape />
        </svg>
    );
}

/** Drifting leaves and bobbing ghosts over a moonlit hill of pumpkins. */
export function HalloweenBackdrop() {
    return (
        <>
            <span className='halloween-leaves halloween-leaves--far' />
            <svg
                className='halloween-hills'
                viewBox='0 0 1440 300'
                preserveAspectRatio='xMidYMax slice'
            >
                <circle cx='800' cy='66' r='46' fill='#fff6dc' opacity='.6' />
                <circle cx='800' cy='66' r='34' fill='#ffeebd' />
                <g fill='#f8dfa0'>
                    <circle cx='790' cy='56' r='6' />
                    <circle cx='812' cy='74' r='8' />
                    <circle cx='792' cy='82' r='4' />
                </g>
                {trees.map(({ x, base, scale }) => (
                    <g
                        key={x}
                        transform={`translate(${x} ${base}) scale(${scale})`}
                    >
                        <BareTree />
                    </g>
                ))}
                <path
                    d='M0 222Q180 192 400 212T800 208T1180 214T1440 204V300H0Z'
                    fill='#dfd5f2'
                />
                <HauntedHouse x={648} base={214} />
                <path
                    d='M0 246Q220 222 470 242T940 236T1440 242V300H0Z'
                    fill='#d3c6ec'
                />
                <PumpkinPatch x={740} y={248} />
            </svg>
            <FriendlyGhost side='left' />
            <FriendlyGhost side='right' />
            <span className='halloween-leaves halloween-leaves--near' />
        </>
    );
}
