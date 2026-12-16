const arm =
    'M0 0V-10M0-6.500-3-9M0-6.500 3-9M0-3.500-2.200-5.500M0-3.500 2.200-5.500';

/** A six-armed snowflake centered on the origin, about 20 units across. */
export function SnowflakeShape() {
    return [0, 60, 120, 180, 240, 300].map((angle) => (
        <path key={angle} d={arm} transform={`rotate(${angle})`} />
    ));
}

/** The pull-to-refresh snowflake, which turns with the pull and then spins. */
export function SnowflakeDial() {
    return (
        <svg className='christmas-dial' viewBox='-12 -12 24 24'>
            <SnowflakeShape />
        </svg>
    );
}
