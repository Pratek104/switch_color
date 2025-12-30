import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants/game';
import { useGameStore } from '../store/gameStore';

export const StartScreen: React.FC = () => {
    const { startGame, highScore, isSoundEnabled, toggleSound } = useGameStore();
    const { audioManager } = require('../utils/AudioManager'); // Lazy require or import at top? Ideally import at top but let's stick to consistent style.

    // Sync audio manager with store state
    React.useEffect(() => {
        const { audioManager } = require('../utils/AudioManager');
        audioManager.setSoundEnabled(isSoundEnabled);
    }, [isSoundEnabled]);

    return (
        <View style={styles.container}>
            {/* Sound Toggle Button */}
            <TouchableOpacity style={styles.soundButton} onPress={toggleSound}>
                <View style={styles.soundIconContainer}>
                    <Ionicons 
                        name={isSoundEnabled ? "volume-high" : "volume-mute"} 
                        size={28} 
                        color={COLORS.WHITE} 
                    />
                </View>
            </TouchableOpacity>

            {/* Animated Title with Gradient Effect */}
            <View style={styles.titleContainer}>
                <View style={styles.titleWrapper}>
                    <Text style={styles.title}>COLOR</Text>
                    <View style={styles.titleUnderline} />
                </View>
                <Text style={styles.titleAccent}>SWITCH</Text>
            </View>

            {/* Play Button with Glow Effect */}
            <TouchableOpacity 
                style={styles.playButton} 
                onPress={startGame}
                activeOpacity={0.8}
            >
                <View style={styles.playButtonGlow} />
                <View style={styles.playButtonInner}>
                    <Ionicons name="play" size={44} color={COLORS.WHITE} style={styles.playIcon} />
                </View>
            </TouchableOpacity>

            {/* High Score Badge */}
            {highScore > 0 && (
                <View style={styles.highScoreBadge}>
                    <View style={styles.badgeIcon}>
                        <MaterialCommunityIcons name="crown" size={28} color={COLORS.YELLOW} />
                    </View>
                    <View style={styles.badgeContent}>
                        <Text style={styles.badgeLabel}>BEST SCORE</Text>
                        <Text style={styles.highScoreValue}>{highScore}</Text>
                    </View>
                </View>
            )}

            {/* Hint with Icon */}
            <View style={styles.hintContainer}>
                <Ionicons name="hand-left" size={20} color="rgba(255, 255, 255, 0.6)" />
                <Text style={styles.hint}>Tap anywhere to jump</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.BACKGROUND,
    },
    soundButton: {
        position: 'absolute',
        top: 50,
        right: 20,
        zIndex: 10,
    },
    soundIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.PURPLE,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    titleContainer: {
        alignItems: 'center',
        marginBottom: 80,
    },
    titleWrapper: {
        alignItems: 'center',
    },
    title: {
        fontSize: 56,
        fontWeight: '900',
        color: COLORS.WHITE,
        letterSpacing: 12,
        textShadowColor: 'rgba(255, 255, 255, 0.3)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 10,
    },
    titleUnderline: {
        width: 120,
        height: 4,
        backgroundColor: COLORS.PURPLE,
        marginTop: 8,
        borderRadius: 2,
    },
    titleAccent: {
        fontSize: 56,
        fontWeight: '900',
        color: COLORS.YELLOW,
        letterSpacing: 12,
        marginTop: 4,
        textShadowColor: COLORS.YELLOW,
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 20,
    },
    playButton: {
        width: 100,
        height: 100,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 50,
    },
    playButtonGlow: {
        position: 'absolute',
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: COLORS.PURPLE,
        opacity: 0.4,
        transform: [{ scale: 1.2 }],
    },
    playButtonInner: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: COLORS.PURPLE,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        shadowColor: COLORS.PURPLE,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.6,
        shadowRadius: 16,
        elevation: 12,
    },
    playIcon: {
        marginLeft: 4,
    },
    highScoreBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 204, 0, 0.1)',
        paddingHorizontal: 24,
        paddingVertical: 16,
        borderRadius: 30,
        borderWidth: 2,
        borderColor: 'rgba(255, 204, 0, 0.3)',
        marginBottom: 30,
    },
    badgeIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255, 204, 0, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    badgeContent: {
        alignItems: 'flex-start',
    },
    badgeLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: 'rgba(255, 204, 0, 0.8)',
        letterSpacing: 1.5,
        marginBottom: 2,
    },
    highScoreValue: {
        fontSize: 28,
        fontWeight: '900',
        color: COLORS.YELLOW,
    },
    hintContainer: {
        position: 'absolute',
        bottom: 60,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        gap: 8,
    },
    hint: {
        fontSize: 15,
        color: 'rgba(255, 255, 255, 0.6)',
        fontWeight: '600',
    },
});
