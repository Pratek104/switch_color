import React from 'react';
import { View, StyleSheet } from 'react-native';
import { GameEntity } from '../types';
import { COLORS } from '../constants/game';

// Define the precise structure for Obstacles
// We will use a 'segments' array to define collision areas for complex shapes. 
// However, accurate collision for arbitrary rotating shapes usually requires math on the fly.
// For visual simplicity in React Native, we compose shapes from Views.

export interface ObstacleBody {
    position: { x: number; y: number };
    radius: number;
    rotation: number;
    speed: number;
    type: 'Circle' | 'Cross' | 'Line' | 'Square';
    // For moving obstacles:
    velocity?: { x: number; y: number };
}

interface ObstacleProps {
    body: ObstacleBody;
}

const RING_THICKNESS = 20;

// 1. CIRCLE OBSTACLE (The classic ring)
const CircleObstacle = ({ size, radius }: { size: number, radius: number }) => (
    <View
        style={{
            width: size,
            height: size,
            borderRadius: radius,
            borderWidth: RING_THICKNESS,
            borderTopColor: COLORS.RED,
            borderRightColor: COLORS.BLUE,
            borderBottomColor: COLORS.YELLOW,
            borderLeftColor: COLORS.PURPLE,
            position: 'absolute',
        }}
    />
);

// 2. CROSS OBSTACLE (Spinning Plus sign)
const CrossObstacle = ({ size, radius }: { size: number, radius: number }) => {
    const barLength = size;
    const barThickness = RING_THICKNESS;

    return (
        <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
            {/* Horizontal Bar (Red/Blue) */}
            <View style={{ position: 'absolute', flexDirection: 'row', width: barLength, height: barThickness }}>
                <View style={{ flex: 1, backgroundColor: COLORS.RED }} />
                <View style={{ flex: 1, backgroundColor: COLORS.BLUE }} />
            </View>
            {/* Vertical Bar (Yellow/Purple) - Rotated 90 deg visually or just laid out cross */}
            <View style={{ position: 'absolute', flexDirection: 'column', height: barLength, width: barThickness }}>
                <View style={{ flex: 1, backgroundColor: COLORS.YELLOW }} />
                <View style={{ flex: 1, backgroundColor: COLORS.PURPLE }} />
            </View>
        </View>
    );
}

// 3. LINES (Parallel rotating lines or single line)
// Let's make a "Windmill" style line for simplicity of collision
const LineObstacle = ({ size }: { size: number }) => {
    const stripColors = [COLORS.RED, COLORS.BLUE, COLORS.YELLOW, COLORS.PURPLE];
    // Repeat colors for wider lines (MovingLine)
    const segCount = size > 1000 ? 16 : 4;
    const segments = [];
    for (let i = 0; i < segCount; i++) {
        segments.push(stripColors[i % 4]);
    }

    return (
        <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', width: size, height: RING_THICKNESS }}>
                {segments.map((color, i) => (
                    <View key={i} style={{ flex: 1, backgroundColor: color }} />
                ))}
            </View>
        </View>
    );
};


// 4. SQUARE OBSTACLE
const SquareObstacle = ({ size, radius }: { size: number, radius: number }) => (
    <View
        style={{
            width: size,
            height: size,
            borderWidth: RING_THICKNESS,
            borderTopColor: COLORS.RED,
            borderRightColor: COLORS.BLUE,
            borderBottomColor: COLORS.YELLOW,
            borderLeftColor: COLORS.PURPLE,
            position: 'absolute',
        }}
    />
);

const Obstacle: React.FC<ObstacleProps> = ({ body }) => {
    const { position, radius, rotation, type } = body;
    const size = radius * 2;

    let Content = CircleObstacle;
    if (type === 'Cross') Content = CrossObstacle;
    if (type === 'Line') Content = LineObstacle;
    if (type === 'Square') Content = SquareObstacle;

    return (
        <View
            style={[
                styles.container,
                {
                    left: position.x - radius,
                    top: position.y - radius,
                    width: size,
                    height: size,
                    transform: [{ rotate: `${rotation}deg` }],
                },
            ]}
        >
            <Content size={size} radius={radius} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
    },
});

// --- FACTORY FUNCTIONS ---

export const createObstacle = (x: number, y: number, type: ObstacleBody['type'] = 'Circle', radius: number = 100, speed: number = 90, initialRotation: number = 0): GameEntity => {
    return {
        id: `obstacle_${Date.now()}_${Math.random()}`,
        type: 'Obstacle',
        body: {
            position: { x, y },
            radius,
            rotation: initialRotation,
            speed,
            type,
        },
        renderer: Obstacle,
    };
};

export default Obstacle;
