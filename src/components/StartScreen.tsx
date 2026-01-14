import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants/game';
import { useGameStore } from '../store/gameStore';

export const StartScreen: React.FC = () => {
    const router = useRouter();
    const { startGame, highScore, isSoundEnabled, toggleSound } = useGameStore();
    const { audioManager } = require('../utils/AudioManager');

    // Sync audio manager with store state
    React.useEffect(() => {
        const { audioManager } = require('../utils/AudioManager');
        audioManager.setSoundEnabled(isSoundEnabled);
    }, [isSoundEnabled]);

    const handleClassicalMode = () => {
        startGame('CLASSICAL');
    };

    const handleBlockMode = () => {
        startGame('BRICK_BREAKER');
    };

    return (
        <View style={styles.container}>
            {/* Settings Button */}
            {/* Settings Button */}
            <TouchableOpacity style={styles.settingsButton} onPress={() => router.push('/modal')}>
                <View style={styles.iconButtonContainer}>
                    <Ionicons
                        name="settings-sharp"
                        size={28}
                        color={COLORS.WHITE}
                    />
                </View>
            </TouchableOpacity>

            {/* Shop Button */}
            <TouchableOpacity style={styles.shopButton} onPress={() => router.push('/shop')}>
                <View style={[styles.iconButtonContainer, { borderColor: COLORS.YELLOW }]}>
                    <MaterialCommunityIcons
                        name="store"
                        size={28}
                        color={COLORS.YELLOW}
                    />
                </View>
            </TouchableOpacity>



            {/* Game Mode Selection */}
            <View style={styles.modesContainer}>
                <Text style={styles.selectModeText}>SELECT MODE</Text>

                {/* Classical Mode Card */}
                <TouchableOpacity
                    style={styles.modeCard}
                    onPress={handleClassicalMode}
                    activeOpacity={0.8}
                >
                    <View style={[styles.modeCardGlow, { backgroundColor: COLORS.PURPLE }]} />
                    <View style={[styles.modeCardInner, { borderColor: COLORS.PURPLE }]}>
                        <View style={[styles.modeIcon, { backgroundColor: `${COLORS.PURPLE}33` }]}>
                            <Ionicons name="infinite" size={32} color={COLORS.PURPLE} />
                        </View>
                        <Text style={styles.modeTitle}>CLASSICAL</Text>
                        <Text style={styles.modeDescription}>Endless obstacles, endless fun</Text>
                    </View>
                </TouchableOpacity>

                {/* Block Mode Card */}
                <TouchableOpacity
                    style={styles.modeCard}
                    onPress={handleBlockMode}
                    activeOpacity={0.8}
                >
                    <View style={[styles.modeCardGlow, { backgroundColor: COLORS.CYAN }]} />
                    <View style={[styles.modeCardInner, { borderColor: COLORS.CYAN }]}>
                        <View style={[styles.modeIcon, { backgroundColor: `${COLORS.CYAN}33` }]}>
                            <MaterialCommunityIcons name="cube-outline" size={32} color={COLORS.CYAN} />
                        </View>
                        <Text style={styles.modeTitle}>BRICK BREAKER</Text>
                        <Text style={styles.modeDescription}>Break bricks with the ball</Text>
                    </View>
                </TouchableOpacity>

                {/* Color Flap Mode Card */}
                <TouchableOpacity
                    style={styles.modeCard}
                    onPress={() => startGame('COLOR_FLAP')}
                    activeOpacity={0.8}
                >
                    <View style={[styles.modeCardGlow, { backgroundColor: COLORS.PINK }]} />
                    <View style={[styles.modeCardInner, { borderColor: COLORS.PINK }]}>
                        <View style={[styles.modeIcon, { backgroundColor: `${COLORS.PINK}33` }]}>
                            <MaterialCommunityIcons name="feather" size={32} color={COLORS.PINK} />
                        </View>
                        <Text style={styles.modeTitle}>COLOR FLAP</Text>
                        <Text style={styles.modeDescription}>Flap your way through colors</Text>
                    </View>
                </TouchableOpacity>
            </View>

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
    settingsButton: {
        position: 'absolute',
        top: 50,
        right: 20,
        zIndex: 10,
    },
    shopButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        zIndex: 10,
    },
    iconButtonContainer: {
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
    modesContainer: {
        alignItems: 'center',
        marginBottom: 30,
    },
    selectModeText: {
        fontSize: 14,
        fontWeight: '700',
        color: 'rgba(255, 255, 255, 0.5)',
        letterSpacing: 2,
        marginBottom: 20,
    },
    modeCard: {
        width: 280,
        marginBottom: 16,
        position: 'relative',
    },
    modeCardGlow: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        borderRadius: 20,
        opacity: 0.2,
        transform: [{ scale: 1.05 }],
    },
    modeCardInner: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 20,
        borderWidth: 2,
        padding: 20,
        alignItems: 'center',
    },
    modeIcon: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    modeTitle: {
        fontSize: 24,
        fontWeight: '900',
        color: COLORS.WHITE,
        letterSpacing: 2,
        marginBottom: 6,
    },
    modeDescription: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.6)',
        textAlign: 'center',
        fontWeight: '500',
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
        marginBottom: 20,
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
