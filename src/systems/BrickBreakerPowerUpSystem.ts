import { Dimensions } from 'react-native';
import { BrickBreakerPowerUpType, createBrickBreakerPowerUp } from '../entities/BrickBreakerPowerUp';
import { GameEntity } from '../types';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

let powerUpIdCounter = 0;

const POWERUP_TYPES: BrickBreakerPowerUpType[] = [
    'expand-paddle',
    'shrink-paddle',
    'multi-ball',
    'fire-ball',
    'slow-ball',
    'fast-ball',
    'extra-life',
    'laser-paddle',
    'paddle-magnet',
];

const POWERUP_DROP_CHANCE = 0.3; // 30% chance to drop power-up from brick

export const BrickBreakerPowerUpSystem = (
    entities: { [key: string]: GameEntity },
    { time, dispatch }: any
) => {
    const dt = time.delta;
    const paddle = entities.paddle;

    if (!paddle) return entities;

    // Update power-up positions (falling down)
    Object.keys(entities).forEach(key => {
        const entity = entities[key];
        if (entity.type === 'BrickBreakerPowerUp') {
            entity.body.position.y += entity.body.velocity.y * dt;

            // Check collision with paddle
            if (
                entity.body.position.y + entity.body.size / 2 >= paddle.body.position.y - paddle.body.height / 2 &&
                entity.body.position.y - entity.body.size / 2 <= paddle.body.position.y + paddle.body.height / 2 &&
                entity.body.position.x >= paddle.body.position.x - paddle.body.width / 2 &&
                entity.body.position.x <= paddle.body.position.x + paddle.body.width / 2
            ) {
                // Power-up collected
                if (dispatch) {
                    dispatch({ 
                        type: 'POWERUP_COLLECTED', 
                        powerUpType: entity.body.powerUpType 
                    });
                }
                delete entities[key];
            }

            // Remove if off screen
            if (entity.body.position.y > SCREEN_HEIGHT + 50) {
                delete entities[key];
            }
        }
    });

    return entities;
};

export const spawnPowerUpAtPosition = (
    entities: { [key: string]: GameEntity },
    x: number,
    y: number
) => {
    if (Math.random() > POWERUP_DROP_CHANCE) return;

    const powerUpType = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
    const powerUpId = `powerup_${powerUpIdCounter++}`;
    entities[powerUpId] = createBrickBreakerPowerUp(x, y, powerUpType, powerUpId);
};
