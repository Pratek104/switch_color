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

const Player: React.FC<PlayerProps> = ({ body }) => {
    const { position, color, radius } = body;
    const hasShield = useGameStore(state => state.hasActivePowerUp('shield'));

    return (
        <View
            style={{
                position: 'absolute',
                left: position.x - radius,
                top: position.y - radius,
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
                            left: -radius * 0.4,
                            top: -radius * 0.4,
                        },
                    ]}
                />
            )}
            
            {/* Player Ball */}
            <View
                style={[
                    styles.ball,
                    {
                        backgroundColor: color,
                        width: radius * 2,
                        height: radius * 2,
                        borderRadius: radius,
                    },
                ]}
            />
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
