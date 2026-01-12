import { Dimensions } from 'react-native';
import { BRICK_BREAKER } from '../constants/game';
import { createPaddleExpandPowerUp } from '../entities/PaddleExpandPowerUp';
import { useGameStore } from '../store/gameStore';
import { GameEntity } from '../types';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

let powerUpIdCounter = 0;

export const PaddleExpandSystem = (
    entities: { [key: string]: GameEntity },
    { time, dispatch }: any
) => {
    const dt = time.delta;
    const paddle = entities.paddle;

    if (!paddle) return entities;

    // Apply paddle size modifications based on active power-ups
    const hasExpandPaddle = useGameStore.getState().hasBrickBreakerPowerUp('expand-paddle');
    const hasShrinkPaddle = useGameStore.getState().hasBrickBreakerPowerUp('shrink-paddle');
    
    if (!paddle.body.baseWidth) {
        paddle.body.baseWidth = BRICK_BREAKER.PADDLE_WIDTH;
    }

    // Apply size modifications (shrink takes priority if both are active)
    if (hasShrinkPaddle) {
        paddle.body.width = paddle.body.baseWidth * 0.5;
    } else if (hasExpandPaddle) {
        paddle.body.width = paddle.body.baseWidth * 1.8;
    } else {
        paddle.body.width = paddle.body.baseWidth;
    }

    // Update power-up positions (falling down)
    Object.keys(entities).forEach(key => {
        const entity = entities[key];
        if (entity.type === 'PaddleExpandPowerUp') {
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
                    dispatch({ type: 'POWERUP_COLLECTED', powerUpType: 'expand-paddle' });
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

export const spawnPaddleExpandPowerUp = (
    entities: { [key: string]: GameEntity },
    x: number,
    y: number
) => {
    const powerUpId = `powerup_expand_${powerUpIdCounter++}`;
    entities[powerUpId] = createPaddleExpandPowerUp(x, y, powerUpId);
};
