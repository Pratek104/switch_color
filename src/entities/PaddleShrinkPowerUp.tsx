import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS } from '../constants/game';
import { GameEntity } from '../types';

interface PaddleShrinkPowerUpProps {
    body: {
        position: { x: number; y: number };
        velocity: { y: number };
        size: number;
    };
}

const PaddleShrinkPowerUp: React.FC<PaddleShrinkPowerUpProps> = ({ body }) => {
    const { position, size } = body;

    return (
        <View
            style={[
                styles.powerUp,
                {
                    position: 'absolute',
                    left: position.x - size / 2,
                    top: position.y - size / 2,
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                },
            ]}
        >
            <Ionicons name="contract-outline" size={size * 0.6} color={COLORS.WHITE} />
        </View>
    );
};

const styles = StyleSheet.create({
    powerUp: {
        backgroundColor: COLORS.RED,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.5)',
    },
});

export const createPaddleShrinkPowerUp = (
    x: number,
    y: number,
    id: string
): GameEntity => {
    return {
        id,
        type: 'PaddleShrinkPowerUp',
        body: {
            position: { x, y },
            velocity: { y: 100 }, // Falls down
            size: 30,
        },
        renderer: PaddleShrinkPowerUp,
    };
};

export default PaddleShrinkPowerUp;
