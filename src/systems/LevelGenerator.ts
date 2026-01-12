import { SPAWN } from '../constants/game';
import { createColorChanger } from '../entities/ColorChanger';
import { createObstacle } from '../entities/Obstacle';
import { createStar } from '../entities/Star';
import { GameEntity } from '../types';

export const LEVEL_CONFIG = {
    SPAWN_DISTANCE: 400,
    START_Y: SPAWN.FIRST_OBSTACLE_Y,
};

export const generateObstaclePattern = (yPos: number, difficulty: number): { [key: string]: GameEntity } => {
    const timestamp = Date.now() + Math.random();
    const entities: { [key: string]: GameEntity } = {};

    // Cap difficulty at 40 for speed calculations
    const cappedDifficulty = Math.min(difficulty, 40);

    let patternType: 'Circle' | 'ConcentricCircle' | 'Cross' | 'DoubleCross' | 'DoubleCircle' | 'Line' | 'MovingLine' | 'Square' | 'SquareCircle';

    // BOSS LEVEL EVERY 10 OBSTACLES (index 9, 19, 29...)
    // +1 because difficulty is 0-indexed count of generated obstacles
    // We want the 10th generated obstacle to be a boss
    if ((difficulty + 1) % 10 === 0) {
        // Alternate between ConcentricCircle and SquareCircle boss patterns
        const bossType = Math.floor((difficulty + 1) / 10) % 2;
        patternType = bossType === 0 ? 'ConcentricCircle' : 'SquareCircle';
    } else {
        // Standard Patterns (No ConcentricCircle here)
        // Equal frequency (~14% each)
        const rand = Math.random();
        if (rand < 0.14) {
            patternType = 'Circle';
        } else if (rand < 0.28) {
            patternType = 'Cross';
        } else if (rand < 0.42) {
            patternType = 'DoubleCross';
        } else if (rand < 0.56) {
            patternType = 'DoubleCircle';
        } else if (rand < 0.70) {
            patternType = 'Line';
        } else if (rand < 0.84) {
            patternType = 'MovingLine';
        } else {
            patternType = 'Square';
        }
    }

    // Speed scales with difficulty, capped at 40
    const baseSpeed = 80;
    let speed = (baseSpeed + cappedDifficulty * 5) * (Math.random() > 0.5 ? 1 : -1);

    const obsId = `obs_${timestamp}`;

    // === MOVING LINE ===
    if (patternType === 'MovingLine') {
        const lineRadius = 800; // Extra long for perfect seamless wrapping
        // Start centered to ensure screen is covered immediately
        const obstacle = createObstacle(200, yPos, 'Line', lineRadius, 0, 0);

        // Horizontal move speed (capped)
        const moveSpeed = (70 + cappedDifficulty * 5) * (speed > 0 ? 1 : -1);
        (obstacle.body as any).velocity = { x: moveSpeed, y: 0 };

        entities[obsId] = obstacle;
        entities[`star_${timestamp}`] = createStar(200, yPos);
        entities[`changer_${timestamp}`] = createColorChanger(200, yPos + 120);
        return entities;
    }

    // === CONCENTRIC CIRCLE (Circle inside a Circle) ===
    if (patternType === 'ConcentricCircle') {
        // Constant speed after difficulty 25
        let currentBaseSpeed = baseSpeed;
        if (cappedDifficulty >= 25) currentBaseSpeed = baseSpeed * 1.5;

        // Outer Circle - Large radius (140), rotates one way (slower)
        const idOuter = `obs_${timestamp}_Outer`;
        const outerSpeed = currentBaseSpeed * 0.6; // Keep the 'slow' boss feel relative to base
        entities[idOuter] = createObstacle(200, yPos, 'Circle', 140, outerSpeed, 0);

        // Inner Circle - Small radius (110), rotates OPPOSITE way (also slower)
        const idInner = `obs_${timestamp}_Inner`;
        const innerSpeed = -(outerSpeed + 10) * (speed > 0 ? 1 : -1);
        entities[idInner] = createObstacle(200, yPos, 'Circle', 110, innerSpeed, 0);

        // Star at center
        entities[`star_${timestamp}`] = createStar(200, yPos);

        // Changer inside the center? No, too crowded. Put below.
        entities[`changer_${timestamp}`] = createColorChanger(200, yPos + 180);
        return entities;
    }

    // === SQUARE with CIRCLE inside (Boss Pattern) ===
    if (patternType === 'SquareCircle') {
        // Constant speed after difficulty 25
        let currentBaseSpeed = baseSpeed;
        if (cappedDifficulty >= 25) currentBaseSpeed = baseSpeed * 1.5;

        // Outer Square - Large radius (145), rotates one way
        const idOuter = `obs_${timestamp}_OuterSquare`;
        const outerSpeed = currentBaseSpeed * 0.5; // Slightly slower than circle
        entities[idOuter] = createObstacle(200, yPos, 'Square', 145, outerSpeed, 0);

        // Inner Circle - radius (140), rotates OPPOSITE way at 40% of square speed
        const idInner = `obs_${timestamp}_InnerCircle`;
        const innerSpeed = -(outerSpeed * 0.4) * (speed > 0 ? 1 : -1);
        entities[idInner] = createObstacle(200, yPos, 'Circle', 140, innerSpeed, 0);

        // Star at center
        entities[`star_${timestamp}`] = createStar(200, yPos);

        // Changer below
        entities[`changer_${timestamp}`] = createColorChanger(200, yPos + 180);
        return entities;
    }

    // === DOUBLE CIRCLE ===
    if (patternType === 'DoubleCircle') {
        // Constant speed after difficulty 25
        let currentBaseSpeed = baseSpeed;
        if (cappedDifficulty >= 25) currentBaseSpeed = baseSpeed * 1.5;

        // Half speed for double circle pattern
        const syncSpeed = currentBaseSpeed * 0.5;

        // Both circles rotate in the same direction (anticlockwise for left visual)
        // Left circle starts at 0°
        const id1 = `obs_${timestamp}_L`;
        entities[id1] = createObstacle(85, yPos, 'Circle', 115, -syncSpeed, 0);

        // Right circle starts at 180° offset - rotating same direction keeps intersection colors synced
        const id2 = `obs_${timestamp}_R`;
        entities[id2] = createObstacle(315, yPos, 'Circle', 115, -syncSpeed, 180);

        // Star in the center gap
        entities[`star_${timestamp}`] = createStar(200, yPos);
        // Changer below
        entities[`changer_${timestamp}`] = createColorChanger(200, yPos + 120);
        return entities;
    }

    // === DOUBLE CROSS ===
    if (patternType === 'DoubleCross') {
        const syncSpeed = Math.abs(speed) * (Math.random() > 0.5 ? 1 : -1);

        // Spawn Left at 0°
        const id1 = `obs_${timestamp}_L`;
        entities[id1] = createObstacle(100, yPos, 'Cross', 100, syncSpeed, 0);

        // Spawn Right at 180° (mirrored for sync)
        const id2 = `obs_${timestamp}_R`;
        entities[id2] = createObstacle(300, yPos, 'Cross', 100, syncSpeed, 180);

        // Star at center
        entities[`star_${timestamp}`] = createStar(200, yPos);
        // Changer below
        entities[`changer_${timestamp}`] = createColorChanger(200, yPos + 120);
        return entities;
    }

    // === SINGLE CROSS ===
    if (patternType === 'Cross') {
        let xPos = Math.random() > 0.5 ? 120 : 280;
        if (xPos === 120 && speed > 0) speed = -speed;
        if (xPos === 280 && speed < 0) speed = -speed;

        entities[obsId] = createObstacle(xPos, yPos, 'Cross', 100, speed, 0);
        entities[`star_${timestamp}`] = createStar(200, yPos);
        entities[`changer_${timestamp}`] = createColorChanger(200, yPos + 120);
        return entities;
    }

    // === LINE ===
    if (patternType === 'Line') {
        let xPos = Math.random() > 0.5 ? 120 : 280;
        if (xPos === 120 && speed > 0) speed = -speed;
        if (xPos === 280 && speed < 0) speed = -speed;

        entities[obsId] = createObstacle(xPos, yPos, 'Line', 100, speed, 0);
        entities[`star_${timestamp}`] = createStar(200, yPos);
        entities[`changer_${timestamp}`] = createColorChanger(200, yPos + 120);
        return entities;
    }

    // === CIRCLE or SQUARE (centered) ===
    const singleRadius = patternType === 'Circle' ? 120 : 130; // Larger circles and bigger squares
    const obstacle = createObstacle(200, yPos, patternType as 'Circle' | 'Square', singleRadius, speed, 0);

    // 30% Chance to be a MOVING obstacle (Left-Right) - speed capped
    if (Math.random() < 0.3) {
        // Random start direction (left or right)
        const moveSpeed = 60 + cappedDifficulty * 10;
        const direction = Math.random() > 0.5 ? 1 : -1;
        (obstacle.body as any).velocity = { x: moveSpeed * direction, y: 0 };
    }

    entities[obsId] = obstacle;

    // Star at center
    entities[`star_${timestamp}`] = createStar(200, yPos);

    // Changer at center for Circle/Square
    if (Math.random() > 0.3) {
        entities[`changer_${timestamp}`] = createColorChanger(200, yPos);
    }

    return entities;
};
