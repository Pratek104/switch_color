import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS } from '../constants/game';
import { GameEntity } from '../types';

interface MultiballPowerUpProps {
    body: {
        position: { x: number; y: number };
        velocity: { y: number };
        size: number;
    };
}

const MultiballPowerUp: React.FC<MultiballPowerUpProps> = ({ body }) => {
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
            <Ionicons name="baseball-outline" size={size * 0.6} color={COLORS.WHITE} />
        </View>
    );
};

const styles = StyleSheet.create({
    powerUp: {
        backgroundColor: COLORS.PURPLE,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.5)',
    },
});

export const createMultiballPowerUp = (
    x: number,
    y: number,
    id: string
): GameEntity => {
    return {
        id,
        type: 'MultiballPowerUp',
        body: {
            position: { x, y },
            velocity: { y: 100 }, // Falls down
            size: 30,
        },
        renderer: MultiballPowerUp,
    };
};

export default MultiballPowerUp;
