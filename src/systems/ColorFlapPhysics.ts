import { Dimensions } from 'react-native';
import { COLORS } from '../constants/game';

const SCREEN_HEIGHT = Dimensions.get('window').height;

const GAME_COLORS = [
    COLORS.RED,
    COLORS.BLUE,
    COLORS.YELLOW,
    COLORS.PURPLE,
    COLORS.CYAN,
    COLORS.GREEN,
    COLORS.PINK,
];

const FLAP_FORCE = -400;
const GRAVITY = 1200;
const PIPE_SPEED = 200;

export const ColorFlapPhysics = (entities: any, { time, dispatch }: any) => {
    const player = entities.player;
    if (!player) return entities;

    // GameEngine passes delta in seconds, capped at 0.05
    const deltaTime = time.delta;

    // Apply Gravity
    player.body.velocity.y += GRAVITY * deltaTime;
    player.body.position.y += player.body.velocity.y * deltaTime;

    // Calculate Rotation
    // -400 velocity => -25 degrees
    // 400 velocity => +90 degrees
    let rotation = 0;
    if (player.body.velocity.y < 0) {
        rotation = -25;
    } else if (player.body.velocity.y > 0) {
        rotation = Math.min(90, player.body.velocity.y * 0.2);
    }
    player.body.rotation = rotation;

    // Move Pipes & Collision
    Object.keys(entities).forEach(key => {
        if (key.startsWith('obstacle_')) {
            const pipe = entities[key];
            pipe.body.position.x -= PIPE_SPEED * deltaTime;

            // Remove off-screen pipes
            if (pipe.body.position.x < -100) {
                delete entities[key];
            }

            // Scoring
            // Check if passed player. Player X is usually fixed-ish or relative.
            if (key.includes('bottom') && !pipe.scored) {
                if (pipe.body.position.x + pipe.body.width < player.body.position.x) {
                    dispatch({ type: 'SCORE' });
                    pipe.scored = true;
                }
            }

            // Collision
            if (checkCollision(player.body, pipe.body)) {
                // Feature: Ghost through same color
                if (player.body.color !== pipe.body.color) {
                    dispatch({ type: 'GAME_OVER' });
                }
            }
        }

        // Handle Color Changers
        if (key.startsWith('colorchanger_')) {
            const changer = entities[key];
            changer.body.position.x -= PIPE_SPEED * deltaTime;

            // Remove off-screen
            if (changer.body.position.x < -50) {
                delete entities[key];
            }

            // Check circle-circle collision
            if (checkCircleCollision(player.body, changer.body)) {
                // Change player color to a random game color
                const newColor = GAME_COLORS[Math.floor(Math.random() * GAME_COLORS.length)];
                player.body.color = newColor;
                // Remove the changer
                delete entities[key];
                // Dispatch event for sound/visual feedback
                dispatch({ type: 'COLOR_CHANGE', color: newColor });
            }
        }
    });

    // Floor collision - add buffer for safe area
    if (player.body.position.y + player.body.radius > SCREEN_HEIGHT + 100) {
        dispatch({ type: 'GAME_OVER' });
    }
    // Ceiling collision
    if (player.body.position.y < 0) {
        player.body.position.y = 0;
        player.body.velocity.y = 0;
    }

    return entities;
};

// Circle vs Rectangle collision
const checkCollision = (circle: any, rect: any) => {
    // Circle Position is CENTER
    const circleX = circle.position.x;
    const circleY = circle.position.y;
    const radius = circle.radius;

    // Rect is Top-Left based
    const rectX = rect.position.x;
    const rectY = rect.position.y;
    const rectW = rect.width;
    const rectH = rect.height;

    // Find closest point on rect to circle center
    const closestX = Math.max(rectX, Math.min(circleX, rectX + rectW));
    const closestY = Math.max(rectY, Math.min(circleY, rectY + rectH));

    const dx = circleX - closestX;
    const dy = circleY - closestY;

    return (dx * dx + dy * dy) < (radius * radius);
};

// Circle vs Circle collision
const checkCircleCollision = (circle1: any, circle2: any) => {
    const dx = circle1.position.x - circle2.position.x;
    const dy = circle1.position.y - circle2.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < (circle1.radius + circle2.radius);
};

export const flap = (entities: any) => {
    const player = entities.player;
    if (player) {
        player.body.velocity.y = FLAP_FORCE;
    }
    return entities;
}
