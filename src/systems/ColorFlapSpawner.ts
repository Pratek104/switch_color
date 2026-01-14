import { Dimensions } from 'react-native';
import { PipeRenderer } from '../components/PipeRenderer';
import { COLORS } from '../constants/game';
import ColorChanger from '../entities/ColorChanger';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const SPAWN_RATE = 2000; // ms
const PIPE_WIDTH = 70;
const GAP_HEIGHT = 200;
const COLOR_CHANGER_SPAWN_CHANCE = 0.3; // 30% chance to spawn a color changer

// All game colors for pipes (excluding WHITE and BACKGROUND)
const PIPE_COLORS = [
    COLORS.RED,
    COLORS.BLUE,
    COLORS.YELLOW,
    COLORS.PURPLE,
    COLORS.CYAN,
    COLORS.GREEN,
    COLORS.PINK,
];

let lastSpawnTime = 0;
let pipeCount = 0;
let colorChangerCount = 0;

export const resetFlapSpawner = () => {
    lastSpawnTime = 0;
    pipeCount = 0;
    colorChangerCount = 0;
};

const getRandomColor = () => {
    return PIPE_COLORS[Math.floor(Math.random() * PIPE_COLORS.length)];
};

export const ColorFlapSpawner = (entities: any, { time }: any) => {
    const now = time.current;

    if (now - lastSpawnTime > SPAWN_RATE) {
        lastSpawnTime = now;
        pipeCount++;

        const gapY = Math.random() * (SCREEN_HEIGHT - 400) + 150;
        const color = getRandomColor();

        // Top Pipe
        entities[`obstacle_top_${pipeCount}`] = {
            id: `obstacle_top_${pipeCount}`,
            type: 'Obstacle',
            body: {
                position: { x: SCREEN_WIDTH + 50, y: 0 },
                width: PIPE_WIDTH,
                height: gapY,
                color: color,
                isStatic: true
            },
            renderer: PipeRenderer
        };

        // Bottom Pipe
        entities[`obstacle_bottom_${pipeCount}`] = {
            id: `obstacle_bottom_${pipeCount}`,
            type: 'Obstacle',
            body: {
                position: { x: SCREEN_WIDTH + 50, y: gapY + GAP_HEIGHT },
                width: PIPE_WIDTH,
                height: SCREEN_HEIGHT - (gapY + GAP_HEIGHT),
                color: color,
                isStatic: true
            },
            renderer: PipeRenderer
        };

        // Spawn color changer sometimes in the gap
        if (Math.random() < COLOR_CHANGER_SPAWN_CHANCE) {
            colorChangerCount++;
            entities[`colorchanger_${colorChangerCount}`] = {
                id: `colorchanger_${colorChangerCount}`,
                type: 'ColorChanger',
                body: {
                    position: {
                        x: SCREEN_WIDTH + 50 + PIPE_WIDTH / 2,
                        y: gapY + GAP_HEIGHT / 2
                    },
                    radius: 20,
                },
                renderer: ColorChanger
            };
        }
    }

    return entities;
};
