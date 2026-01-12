import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS } from '../constants/game';
import { useGameStore } from '../store/gameStore';

export const LivesHUD: React.FC = () => {
    const lives = useGameStore(state => state.lives);

    return (
        <View style={styles.container}>
            <View style={styles.livesContainer}>
                {Array.from({ length: lives }).map((_, index) => (
                    <Ionicons key={index} name="heart" size={24} color={COLORS.RED} style={styles.heart} />
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 50,
        left: 20,
        zIndex: 10,
    },
    livesContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    heart: {
        marginRight: 8,
    },
});
