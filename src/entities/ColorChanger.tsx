import React from 'react';
import { View, StyleSheet } from 'react-native';
import { GameEntity } from '../types';
import { COLORS } from '../constants/game';

interface ColorChangerProps {
    body: {
        position: { x: number; y: number };
        radius: number;
        rotation?: number;
    };
}

const ColorChanger: React.FC<ColorChangerProps> = ({ body }) => {
    const { position, radius } = body;
    const size = radius * 2;

    // Visual representation: A multi-colored orb/icon
    // For simplicity, we can render 4 quadrants or a gradient icon.
    // Using a simple 4-quadrant View for now.

    return (
        <View
            style={[
                styles.container,
                {
                    width: size,
                    height: size,
                    left: position.x - radius,
                    top: position.y - radius,
                    borderRadius: radius,
                },
            ]}
        >
            <View style={[styles.quad, { backgroundColor: COLORS.RED, borderTopLeftRadius: radius }]} />
            <View style={[styles.quad, { backgroundColor: COLORS.BLUE, borderTopRightRadius: radius }]} />
            <View style={[styles.quad, { backgroundColor: COLORS.YELLOW, borderBottomLeftRadius: radius }]} />
            <View style={[styles.quad, { backgroundColor: COLORS.PURPLE, borderBottomRightRadius: radius }]} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        flexDirection: 'row',
        flexWrap: 'wrap',
        overflow: 'hidden',
        // Rotate 45deg to look more like a diamond if desired, or keep square.
        // transform: [{ rotate: '45deg' }]
    },
    quad: {
        width: '50%',
        height: '50%',
    }
});

export const createColorChanger = (x: number, y: number): GameEntity => {
    return {
        id: `changer_${Date.now()}_${Math.random()}`,
        type: 'ColorChanger',
        body: {
            position: { x, y },
            radius: 15,
            isCollected: false, // Flag to mark for removal
        },
        renderer: ColorChanger,
    };
};

export default ColorChanger;
