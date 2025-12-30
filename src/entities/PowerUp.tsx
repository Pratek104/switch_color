import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS } from '../constants/game';
import { GameEntity } from '../types';

export type PowerUpType = 'shield' | 'slowmo' | 'doublepoints';

interface PowerUpProps {
    body: {
        position: { x: number; y: number };
        radius: number;
        powerUpType: PowerUpType;
        isCollected?: boolean;
    };
}

const PowerUp: React.FC<PowerUpProps> = ({ body }) => {
    const { position, radius, powerUpType } = body;

    const getPowerUpConfig = () => {
        switch (powerUpType) {
            case 'shield':
                return { icon: 'shield', color: COLORS.BLUE, bgColor: 'rgba(0, 170, 255, 0.2)' };
            case 'slowmo':
                return { icon: 'clock-outline', color: COLORS.PURPLE, bgColor: 'rgba(136, 0, 255, 0.2)' };
            case 'doublepoints':
                return { icon: 'star-four-points', color: COLORS.YELLOW, bgColor: 'rgba(255, 204, 0, 0.2)' };
        }
    };

    const config = getPowerUpConfig();

    return (
        <View
            style={[
                styles.container,
                {
                    width: radius * 2,
                    height: radius * 2,
                    borderRadius: radius,
                    left: position.x - radius,
                    top: position.y - radius,
                    backgroundColor: config.bgColor,
                    borderColor: config.color,
                },
            ]}
        >
            <MaterialCommunityIcons name={config.icon as any} size={radius * 1.2} color={config.color} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
    },
});

export const createPowerUp = (x: number, y: number, type: PowerUpType): GameEntity => {
    return {
        id: `powerup_${Date.now()}_${Math.random()}`,
        type: 'PowerUp',
        body: {
            position: { x, y },
            radius: 20,
            powerUpType: type,
            isCollected: false,
        },
        renderer: PowerUp,
    };
};

export default PowerUp;
