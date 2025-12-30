import { GameEntity } from '../types';
import { generateObstaclePattern, LEVEL_CONFIG } from './LevelGenerator';

// State to track generation
let highestObstacleY = LEVEL_CONFIG.START_Y;
let levelIndex = 0;

export const resetCameraSystem = () => {
    highestObstacleY = LEVEL_CONFIG.START_Y;
    levelIndex = 0;
};

export const CameraSystem = (entities: { [key: string]: GameEntity }, args: any) => {
    const player = entities.player;
    if (!player) return entities;

    // --- 1. CAMERA FOLLOW (SCROLLING) ---
    // If player goes above 50% of screen height (let's say y < 400),
    // move everything DOWN.
    // Coordinate system: 0 is top. Smaller Y is higher up.

    // Threshold: Center of screen (approx 400px for typical phone)
    const CAMERA_THRESHOLD = 400;

    if (player.body.position.y < CAMERA_THRESHOLD) {
        const panY = CAMERA_THRESHOLD - player.body.position.y;

        // Move ALL entities down by panY
        Object.keys(entities).forEach(key => {
            entities[key].body.position.y += panY;
        });

        // "Highest" obstacle Y also moves down (increases)
        highestObstacleY += panY;
    }

    // --- 2. PROCEDURAL GENERATION ---
    // If the highest obstacle is lower than a spawn threshold (meaning we have empty space at top),
    // spawn a new one ABOVE the screen (negative Y relative to camera/player view).

    // We want to spawn ahead so the user never sees empty space.
    // Let's keep highestObstacleY tracking the "Game World Y" or relative?
    // Actually, since we shift everything, 'highestObstacleY' in screen coords keeps getting pushed down.
    // If the TOPMOST obstacle (smallest Y) is visible ( > -100), spawn another one at -500.

    // Let's find the current topmost obstacle entity Y
    let minY = 99999;
    Object.keys(entities).forEach(key => {
        if (entities[key].type === 'Obstacle') {
            if (entities[key].body.position.y < minY) {
                minY = entities[key].body.position.y;
            }
        }
    });

    // If topmost is entering screen (e.g. > -200), spawn new one at minY - SPAWN_DISTANCE
    if (minY > -200) {
        // Determine spawn distance
        // Boss levels (every 10th) need more space - both before and after
        const isBossLevel = (levelIndex + 1) % 10 === 0; // Next spawn is boss
        const wasBossLevel = levelIndex > 0 && levelIndex % 10 === 0; // Previous was boss

        // Use larger distance for boss levels
        const BOSS_SPAWN_DISTANCE = 650; // More room for concentration
        const spawnDistance = (isBossLevel || wasBossLevel)
            ? BOSS_SPAWN_DISTANCE
            : LEVEL_CONFIG.SPAWN_DISTANCE;

        const newY = minY - spawnDistance;
        const newEntities = generateObstaclePattern(newY, levelIndex++);

        // Merge
        Object.assign(entities, newEntities);
    }

    // --- 3. CLEANUP (GC) ---
    // Remove entities that fall off the bottom (> screen Height + buffer)
    const REMOVE_THRESHOLD = 1000;
    Object.keys(entities).forEach(key => {
        if (key === 'player') return; // Don't delete player

        if (entities[key].body.position.y > REMOVE_THRESHOLD) {
            delete entities[key];
        }
    });

    return entities;
};
