import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BRICK_BREAKER, COLORS } from '../constants/game';
import { GameEntity } from '../types';

interface PaddleProps {
    body: {
        position: { x: number; y: number };
        width: number;
        height: number;
    };
}

const Paddle: React.FC<PaddleProps> = ({ body }) => {
    const { position, width, height } = body;

    return (
        <View
            style={[
                styles.paddle,
                {
                    position: 'absolute',
                    left: position.x - width / 2,
                    top: position.y - height / 2,
                    width,
                    height,
                },
            ]}
        />
    );
};

const styles = StyleSheet.create({
    paddle: {
        backgroundColor: COLORS.WHITE,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: COLORS.PURPLE,
    },
});

export const createPaddle = (x: number, y: number): GameEntity => {
    return {
        id: 'paddle',
        type: 'Paddle',
        body: {
            position: { x, y },
            width: BRICK_BREAKER.PADDLE_WIDTH,
            height: BRICK_BREAKER.PADDLE_HEIGHT,
            baseWidth: BRICK_BREAKER.PADDLE_WIDTH,
        },
        renderer: Paddle,
    };
};

export default Paddle;
