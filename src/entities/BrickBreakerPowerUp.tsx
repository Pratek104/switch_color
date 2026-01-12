import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS } from '../constants/game';
import { GameEntity } from '../types';

export type BrickBreakerPowerUpType = 
    | 'expand-paddle'
    | 'shrink-paddle'
    | 'multi-ball'
    | 'fire-ball'
    | 'slow-ball'
    | 'fast-ball'
    | 'extra-life'
    | 'laser-paddle'
    | 'paddle-magnet';

interface BrickBreakerPowerUpProps {
    body: {
        position: { x: number; y: number };
        velocity: { y: number };
        powerUpType: BrickBreakerPowerUpType;
        size: number;
    };
}

const POWERUP_COLORS: Record<BrickBreakerPowerUpType, string> = {
    'expand-paddle': COLORS.GREEN,
    'shrink-paddle': COLORS.RED,
    'multi-ball': COLORS.PURPLE,
    'fire-ball': '#FF6600',
    'slow-ball': COLORS.BLUE,
    'fast-ball': COLORS.RED,
    'extra-life': '#FF1493',
    'laser-paddle': COLORS.YELLOW,
    'paddle-magnet': COLORS.CYAN,
};

const POWERUP_ICONS: Record<BrickBreakerPowerUpType, { name: string; library: 'ionicons' | 'material' }> = {
    'expand-paddle': { name: 'resize-outline', library: 'ionicons' },
    'shrink-paddle': { name: 'contract-outline', library: 'ionicons' },
    'multi-ball': { name: 'baseball-outline', library: 'ionicons' },
    'fire-ball': { name: 'flame-outline', library: 'ionicons' },
    'slow-ball': { name: 'speedometer-slow', library: 'material' },
    'fast-ball': { name: 'speedometer', library: 'material' },
    'extra-life': { name: 'heart', library: 'ionicons' },
    'laser-paddle': { name: 'flash-outline', library: 'ionicons' },
    'paddle-magnet': { name: 'magnet-outline', library: 'ionicons' },
};

const BrickBreakerPowerUp: React.FC<BrickBreakerPowerUpProps> = ({ body }) => {
    const { position, powerUpType, size } = body;
    const color = POWERUP_COLORS[powerUpType];
    const icon = POWERUP_ICONS[powerUpType];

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
                    backgroundColor: color,
                },
            ]}
        >
            {icon.library === 'ionicons' ? (
                <Ionicons name={icon.name as any} size={size * 0.6} color={COLORS.WHITE} />
            ) : (
                <MaterialCommunityIcons name={icon.name as any} size={size * 0.6} color={COLORS.WHITE} />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    powerUp: {
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.5)',
    },
});

export const createBrickBreakerPowerUp = (
    x: number,
    y: number,
    powerUpType: BrickBreakerPowerUpType,
    id: string
): GameEntity => {
    return {
        id,
        type: 'BrickBreakerPowerUp',
        body: {
            position: { x, y },
            velocity: { y: 100 }, // Falls down
            powerUpType,
            size: 30,
        },
        renderer: BrickBreakerPowerUp,
    };
};

export default BrickBreakerPowerUp;
