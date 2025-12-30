import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants/game';
import { useGameStore } from '../store/gameStore';

export const ScoreHUD: React.FC = () => {
    const { score, highScore, isInvincible, toggleInvincible } = useGameStore();

    return (
        <View style={styles.container}>
            {/* Main Score Display */}
            <View style={styles.scoreContainer}>
                <Text style={styles.scoreText}>{score}</Text>
                <View style={styles.scorePulse} />
            </View>

            {/* Best Score Badge */}
            <View style={styles.bestScoreBadge}>
                <MaterialCommunityIcons name="crown" size={20} color={COLORS.YELLOW} />
                <Text style={styles.highScoreText}>{highScore}</Text>
            </View>

            {/* Debug button - Invincibility Toggle */}
            <TouchableOpacity
                style={[styles.debugButton, isInvincible && styles.debugButtonActive]}
                onPress={toggleInvincible}
                activeOpacity={0.7}
            >
                <MaterialCommunityIcons 
                    name={isInvincible ? "shield-check" : "lightning-bolt"} 
                    size={20} 
                    color={COLORS.WHITE} 
                />
                <Text style={styles.debugButtonText}>
                    {isInvincible ? 'GOD MODE' : 'NORMAL'}
                </Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 50,
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 100,
    },
    scoreContainer: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    scorePulse: {
        position: 'absolute',
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: COLORS.WHITE,
        opacity: 0.1,
    },
    scoreText: {
        fontSize: 76,
        fontWeight: '900',
        color: COLORS.WHITE,
        textShadowColor: 'rgba(0, 0, 0, 0.6)',
        textShadowOffset: { width: 0, height: 4 },
        textShadowRadius: 8,
        letterSpacing: 2,
    },
    bestScoreBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 204, 0, 0.12)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: 'rgba(255, 204, 0, 0.3)',
        gap: 6,
    },
    highScoreText: {
        fontSize: 18,
        fontWeight: '800',
        color: COLORS.YELLOW,
        letterSpacing: 1,
    },
    debugButton: {
        marginTop: 20,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 18,
        paddingVertical: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: 25,
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 3,
        gap: 8,
    },
    debugButtonActive: {
        backgroundColor: 'rgba(136, 0, 255, 0.25)',
        borderColor: COLORS.PURPLE,
        shadowColor: COLORS.PURPLE,
        shadowOpacity: 0.5,
    },
    debugButtonText: {
        fontSize: 13,
        color: COLORS.WHITE,
        fontWeight: '800',
        letterSpacing: 1,
    },
});
