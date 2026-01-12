import { Dimensions } from 'react-native';
import { createFireBallPowerUp } from '../entities/FireBallPowerUp';
import { GameEntity } from '../types';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

let powerUpIdCounter = 0;

export const FireBallSystem = (
    entities: { [key: string]: GameEntity },
    { time, dispatch }: any
) => {
    const dt = time.delta;
    const paddle = entities.paddle;

    if (!paddle) return entities;

    // Update power-up positions (falling down)
    Object.keys(entities).forEach(key => {
        const entity = entities[key];
        if (entity.type === 'FireBallPowerUp') {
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
                    dispatch({ type: 'POWERUP_COLLECTED', powerUpType: 'fire-ball' });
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

export const spawnFireBallPowerUp = (
    entities: { [key: string]: GameEntity },
    x: number,
    y: number
) => {
    const powerUpId = `powerup_fireball_${powerUpIdCounter++}`;
    entities[powerUpId] = createFireBallPowerUp(x, y, powerUpId);
};
