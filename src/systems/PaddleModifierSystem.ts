import { useGameStore } from '../store/gameStore';
import { GameEntity } from '../types';

export const PaddleModifierSystem = (
    entities: { [key: string]: GameEntity },
    args: any
) => {
    const paddle = entities.paddle;
    
    if (!paddle || !paddle.body.baseWidth) return entities;

    const hasExpandPaddle = useGameStore.getState().hasBrickBreakerPowerUp('expand-paddle');
    const hasShrinkPaddle = useGameStore.getState().hasBrickBreakerPowerUp('shrink-paddle');

    // Apply paddle size modifications
    if (hasExpandPaddle) {
        paddle.body.width = paddle.body.baseWidth * 1.5;
    } else if (hasShrinkPaddle) {
        paddle.body.width = paddle.body.baseWidth * 0.6;
    } else {
        paddle.body.width = paddle.body.baseWidth;
    }

    return entities;
};
