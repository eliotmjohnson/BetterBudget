const glowGroups = ['pumpkins', 'ghosts', 'candy'];

/** A string of pumpkins, ghosts, and candy corn that take turns glowing. */
export function HalloweenBunting() {
    return (
        <div className='halloween-bunting'>
            {glowGroups.map((group) => (
                <span
                    key={group}
                    className={`halloween-glow halloween-glow--${group}`}
                />
            ))}
        </div>
    );
}
