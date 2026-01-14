import React from 'react';
import { StyleSheet, View } from 'react-native';

interface PipeRendererProps {
    body: {
        position: { x: number; y: number };
        width: number;
        height: number;
        color: string;
        isTop?: boolean; // To determine cap position
    }
}

const CAP_HEIGHT = 30;
const CAP_OVERHANG = 8;

export const PipeRenderer: React.FC<PipeRendererProps> = ({ body }) => {
    const isTop = body.position.y === 0; // Top pipe starts at y=0

    // Darker shade for 3D effect
    const darkerColor = adjustColor(body.color, -30);
    const lighterColor = adjustColor(body.color, 30);

    return (
        <View
            style={{
                position: 'absolute',
                left: body.position.x,
                top: body.position.y,
                width: body.width,
                height: body.height,
            }}
        >
            {/* Main Pipe Body */}
            <View style={[styles.pipeBody, {
                backgroundColor: body.color,
                flex: 1,
                marginTop: isTop ? 0 : CAP_HEIGHT,
                marginBottom: isTop ? CAP_HEIGHT : 0,
            }]}>
                {/* Left highlight */}
                <View style={[styles.highlight, { backgroundColor: lighterColor }]} />
                {/* Right shadow */}
                <View style={[styles.shadow, { backgroundColor: darkerColor }]} />
            </View>

            {/* Pipe Cap */}
            <View style={[
                styles.pipeCap,
                {
                    backgroundColor: body.color,
                    position: 'absolute',
                    left: -CAP_OVERHANG,
                    width: body.width + CAP_OVERHANG * 2,
                    height: CAP_HEIGHT,
                    ...(isTop ? { bottom: 0 } : { top: 0 }),
                }
            ]}>
                {/* Cap highlight */}
                <View style={[styles.capHighlight, { backgroundColor: lighterColor }]} />
                {/* Cap shadow */}
                <View style={[styles.capShadow, { backgroundColor: darkerColor }]} />
            </View>
        </View>
    );
};

// Helper function to adjust color brightness
const adjustColor = (color: string, amount: number): string => {
    // Simple hex color adjustment
    const hex = color.replace('#', '');
    const r = Math.max(0, Math.min(255, parseInt(hex.substring(0, 2), 16) + amount));
    const g = Math.max(0, Math.min(255, parseInt(hex.substring(2, 4), 16) + amount));
    const b = Math.max(0, Math.min(255, parseInt(hex.substring(4, 6), 16) + amount));
    return `rgb(${r}, ${g}, ${b})`;
};

const styles = StyleSheet.create({
    pipeBody: {
        borderRadius: 4,
        overflow: 'hidden',
        flexDirection: 'row',
    },
    highlight: {
        width: 8,
        height: '100%',
        opacity: 0.4,
    },
    shadow: {
        position: 'absolute',
        right: 0,
        width: 8,
        height: '100%',
        opacity: 0.4,
    },
    pipeCap: {
        borderRadius: 6,
        borderWidth: 3,
        borderColor: 'rgba(0,0,0,0.2)',
        overflow: 'hidden',
        flexDirection: 'row',
    },
    capHighlight: {
        width: 10,
        height: '100%',
        opacity: 0.5,
    },
    capShadow: {
        position: 'absolute',
        right: 0,
        width: 10,
        height: '100%',
        opacity: 0.4,
    },
});
