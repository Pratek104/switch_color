import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

interface ColorChangerRendererProps {
    body: {
        position: { x: number; y: number };
        radius: number;
        color: string;
    }
}

export const ColorChangerRenderer: React.FC<ColorChangerRendererProps> = ({ body }) => {
    return (
        <View
            style={[
                styles.container,
                {
                    left: body.position.x - body.radius,
                    top: body.position.y - body.radius,
                    width: body.radius * 2,
                    height: body.radius * 2,
                    borderRadius: body.radius,
                    backgroundColor: body.color,
                }
            ]}
        >
            <MaterialCommunityIcons
                name="palette"
                size={body.radius * 1.2}
                color="rgba(255,255,255,0.9)"
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: 'rgba(255,255,255,0.8)',
        shadowColor: '#fff',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 10,
        elevation: 5,
    },
});
