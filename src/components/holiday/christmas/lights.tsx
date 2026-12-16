const bulbGroups = ['a', 'b', 'c', 'd'];

/** String lights: an unlit strand under four groups of bulbs that twinkle. */
export function ChristmasLights() {
    return (
        <div className='christmas-lights'>
            {bulbGroups.map((group) => (
                <span
                    key={group}
                    className={`christmas-bulbs christmas-bulbs--${group}`}
                />
            ))}
        </div>
    );
}
