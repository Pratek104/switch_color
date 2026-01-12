import { Dimensions } from 'react-native';
import { BRICK_BREAKER, COLORS } from '../constants/game';
import { createBrick } from '../entities/Brick';
import { GameEntity } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const BRICK_COLORS = [COLORS.RED, COLORS.BLUE, COLORS.YELLOW, COLORS.PURPLE, COLORS.CYAN];

let lastSpawnTime = 0;
const SPAWN_INTERVAL = 5000; // Spawn new row every 5 seconds
let brickIdCounter = 0;

export const BrickSpawner = (
    entities: { [key: string]: GameEntity },
    { time }: any
) => {
    if (!time || !time.current) return entities;
    
    const currentTime = time.current;

    // Count existing bricks and calculate rows
    const brickKeys = Object.keys(entities).filter(key => entities[key].type === 'Brick');
    const brickCount = brickKeys.length;
    const totalBricksPerRow = BRICK_BREAKER.BRICK_COLS;
    const currentRows = Math.ceil(brickCount / totalBricksPerRow);

    // Spawn initial bricks if none exist
    if (brickCount === 0) {
        if (currentTime - lastSpawnTime > 1000) { // 1 second cooldown
            spawnBrickRows(entities, 5);
            lastSpawnTime = currentTime;
        }
        return entities;
    }

    // If only 2 or fewer rows remain, add 3 more rows
    if (currentRows <= 2) {
        // Check if we haven't spawned recently to avoid multiple spawns
        if (currentTime - lastSpawnTime > 1000) { // 1 second cooldown
            spawnBrickRows(entities, 3);
            lastSpawnTime = currentTime;
        }
    }

    return entities;
};

function spawnBrickRows(entities: { [key: string]: GameEntity }, rows: number) {
    const totalWidth = BRICK_BREAKER.BRICK_COLS * (BRICK_BREAKER.BRICK_WIDTH + BRICK_BREAKER.BRICK_PADDING);
    const startX = (SCREEN_WIDTH - totalWidth) / 2;

    // Always spawn from the top
    const startY = BRICK_BREAKER.BRICK_OFFSET_TOP;

    // First, shift all existing bricks down
    const rowHeight = BRICK_BREAKER.BRICK_HEIGHT + BRICK_BREAKER.BRICK_PADDING;
    const shiftAmount = rows * rowHeight;
    
    Object.keys(entities).forEach(key => {
        if (entities[key].type === 'Brick') {
            entities[key].body.position.y += shiftAmount;
        }
    });

    // Now spawn new bricks at the top
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < BRICK_BREAKER.BRICK_COLS; col++) {
            const x = startX + col * (BRICK_BREAKER.BRICK_WIDTH + BRICK_BREAKER.BRICK_PADDING);
            const y = startY + row * rowHeight;
            
            const color = BRICK_COLORS[Math.floor(Math.random() * BRICK_COLORS.length)];
            const health = 1; // All bricks have 1 health for now
            
            const brickId = `brick_${brickIdCounter++}`;
            entities[brickId] = createBrick(x, y, color, brickId, health);
        }
    }
}

export const resetBrickSpawner = () => {
    lastSpawnTime = 0;
    brickIdCounter = 0;
};
