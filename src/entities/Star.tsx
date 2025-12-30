import React from 'react';
import { View, StyleSheet } from 'react-native';
import { GameEntity } from '../types';

interface StarProps {
    body: {
        position: { x: number; y: number };
        radius: number;
        isCollected: boolean;
    };
}

const Star: React.FC<StarProps> = ({ body }) => {
    const { position, radius } = body;
    const size = radius * 2;

    // Create a 4-pointed star shape using rotated squares
    return (
        <View
            style={[
                styles.container,
                {
                    left: position.x - radius,
                    top: position.y - radius,
                    width: size,
                    height: size,
                },
            ]}
        >
            {/* Diamond shape */}
            <View style={[styles.diamond, { width: size * 0.6, height: size * 0.6 }]} />
            {/* Rotated diamond */}
            <View
                style={[
                    styles.diamond,
                    {
                        width: size * 0.6,
                        height: size * 0.6,
                        transform: [{ rotate: '45deg' }],
                        position: 'absolute',
                    }
                ]}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
    },
    diamond: {
        backgroundColor: '#FFD700', // Gold color
        transform: [{ rotate: '45deg' }],
        borderRadius: 2,
    },
});

export const createStar = (x: number, y: number): GameEntity => {
    return {
        id: `star_${Date.now()}_${Math.random()}`,
        type: 'Star',
        body: {
            position: { x, y },
            radius: 12,
            isCollected: false,
        },
        renderer: Star,
    };
};

export default Star;
