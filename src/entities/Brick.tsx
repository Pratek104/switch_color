import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BRICK_BREAKER } from '../constants/game';
import { GameEntity } from '../types';

interface BrickProps {
    body: {
        position: { x: number; y: number };
        width: number;
        height: number;
        color: string;
        health: number;
    };
}

const Brick: React.FC<BrickProps> = ({ body }) => {
    const { position, width, height, color, health } = body;

    return (
        <View
            style={[
                styles.brick,
                {
                    position: 'absolute',
                    left: position.x,
                    top: position.y,
                    width,
                    height,
                    backgroundColor: color,
                    opacity: health > 1 ? 1 : 0.8,
                },
            ]}
        />
    );
};

const styles = StyleSheet.create({
    brick: {
        borderRadius: 4,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
});

export const createBrick = (
    x: number,
    y: number,
    color: string,
    id: string,
    health: number = 1
): GameEntity => {
    return {
        id,
        type: 'Brick',
        body: {
            position: { x, y },
            width: BRICK_BREAKER.BRICK_WIDTH,
            height: BRICK_BREAKER.BRICK_HEIGHT,
            color,
            health,
        },
        renderer: Brick,
    };
};

export default Brick;
