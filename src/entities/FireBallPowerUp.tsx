import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { GameEntity } from '../types';

interface FireBallPowerUpProps {
    body: {
        position: { x: number; y: number };
        velocity: { y: number };
        size: number;
    };
}

const FireBallPowerUp: React.FC<FireBallPowerUpProps> = ({ body }) => {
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
            <Ionicons name="flame-outline" size={size * 0.6} color="#FFFFFF" />
        </View>
    );
};

const styles = StyleSheet.create({
    powerUp: {
        backgroundColor: '#FF6600',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.5)',
    },
});

export const createFireBallPowerUp = (
    x: number,
    y: number,
    id: string
): GameEntity => {
    return {
        id,
        type: 'FireBallPowerUp',
        body: {
            position: { x, y },
            velocity: { y: 100 }, // Falls down
            size: 30,
        },
        renderer: FireBallPowerUp,
    };
};

export default FireBallPowerUp;
