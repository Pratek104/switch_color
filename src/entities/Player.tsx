import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS, PHYSICS } from '../constants/game';
import { useGameStore } from '../store/gameStore';
import { GameEntity } from '../types';

interface PlayerProps {
    body: {
        position: { x: number; y: number };
        velocity: { x: number; y: number };
        color: string;
        radius: number;
    };
}

// Map of skin IDs to their icon names
const SKIN_ICONS: Record<string, keyof typeof MaterialCommunityIcons.glyphMap> = {
    'soccer': 'soccer',
    'dog': 'dog',
    'ghost': 'ghost',
    'skull': 'skull',
    'heart': 'heart',
    'flash': 'flash',
    'basketball': 'basketball'
};

const Player: React.FC<PlayerProps> = ({ body }) => {
    const { position, color, radius } = body;
    const hasShield = useGameStore(state => state.hasActivePowerUp('shield'));
    const equippedSkin = useGameStore(state => state.equippedSkin);

    const getSkinStyle = () => {
        switch (equippedSkin) {
            case 'square':
                return { borderRadius: 4 };
            case 'rounded':
                return { borderRadius: 8 };
            case 'diamond':
                return { borderRadius: 4, transform: [{ rotate: '45deg' }] };
            default: // 'default'
                return { borderRadius: radius };
        }
    };

    const iconName = SKIN_ICONS[equippedSkin];

    return (
        <View
            style={{
                position: 'absolute',
                left: position.x - radius,
                top: position.y - radius,
                width: radius * 2,
                height: radius * 2,
                justifyContent: 'center',
                alignItems: 'center',
            }}
        >
            {/* Shield Effect */}
            {hasShield && (
                <View
                    style={[
                        styles.shield,
                        {
                            width: radius * 2.8,
                            height: radius * 2.8,
                            borderRadius: radius * 1.4,
                            // Centered relative to the container (which is radius*2 size)
                            position: 'absolute',
                            // We need to offset it because it's larger
                            left: (radius * 2 - radius * 2.8) / 2,
                            top: (radius * 2 - radius * 2.8) / 2,
                        },
                    ]}
                />
            )}

            {/* Player Rendering */}
            {iconName ? (
                <MaterialCommunityIcons
                    name={iconName}
                    size={radius * 2}
                    color={color}
                />
            ) : (
                <View
                    style={[
                        styles.ball,
                        {
                            backgroundColor: color,
                            width: radius * 2,
                            height: radius * 2,
                            ...getSkinStyle(),
                        },
                    ]}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    ball: {
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    shield: {
        position: 'absolute',
        borderWidth: 3,
        borderColor: COLORS.BLUE,
        backgroundColor: 'rgba(0, 170, 255, 0.15)',
    },
});

// Helper to create the initial player entity state
export const createPlayer = (x: number, y: number): GameEntity => {
    return {
        id: 'player',
        type: 'Player',
        body: {
            position: { x, y },
            velocity: { x: 0, y: 0 },
            color: COLORS.YELLOW, // Start color
            radius: PHYSICS.BALL_RADIUS,
        },
        renderer: Player,
    };
};

export default Player;
