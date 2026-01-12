import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BRICK_BREAKER, COLORS } from '../constants/game';
import { GameEntity } from '../types';

interface BallProps {
    body: {
        position: { x: number; y: number };
        velocity: { x: number; y: number };
        radius: number;
        color: string;
        launched: boolean;
    };
}

const Ball: React.FC<BallProps> = ({ body }) => {
    const { position, radius, color } = body;

    return (
        <View
            style={[
                styles.ball,
                {
                    position: 'absolute',
                    left: position.x - radius,
                    top: position.y - radius,
                    width: radius * 2,
                    height: radius * 2,
                    borderRadius: radius,
                    backgroundColor: color,
                },
            ]}
        />
    );
};

const styles = StyleSheet.create({
    ball: {
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.3)',
    },
});

export const createBall = (x: number, y: number, color: string = COLORS.YELLOW): GameEntity => {
    return {
        id: 'ball',
        type: 'Ball',
        body: {
            position: { x, y },
            velocity: { x: 0, y: 0 },
            radius: BRICK_BREAKER.BALL_RADIUS,
            color,
            launched: false,
        },
        renderer: Ball,
    };
};

export default Ball;
