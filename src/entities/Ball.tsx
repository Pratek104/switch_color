import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BRICK_BREAKER, COLORS } from '../constants/game';
import { useGameStore } from '../store/gameStore';
import { GameEntity } from '../types';

interface BallProps {
    body: {
        position: { x: number; y: number };
        velocity: { x: number; y: number };
        radius: number;
        color: string;
        launched: boolean;
        rotation?: number; // Added rotation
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
    'basketball': 'basketball',
    'bird': 'bird'
};

const Ball: React.FC<BallProps> = ({ body }) => {
    const { position, radius, color, rotation = 0 } = body;
    const equippedSkin = useGameStore(state => state.equippedSkin);

    const getSkinStyle = () => {
        switch (equippedSkin) {
            case 'square':
                return { borderRadius: 4 };
            case 'rounded':
                return { borderRadius: 8 };
            case 'diamond':
                // Rotation is handled by the parent container now, but 
                // diamond has inherent 45deg. 
                // To support both, we might just rely on parent rotation OR
                // add 45 to rotation if needed. But for physics rotation, 
                // usually we rotate the whole thing.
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
                transform: [{ rotate: `${rotation}deg` }], // Apply physics rotation
            }}
        >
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
                            width: radius * 2,
                            height: radius * 2,
                            backgroundColor: color,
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
            rotation: 0,
        },
        renderer: Ball,
    };
};

export default Ball;
