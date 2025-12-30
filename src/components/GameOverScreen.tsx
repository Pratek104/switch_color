import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants/game';
import { useGameStore } from '../store/gameStore';

export const GameOverScreen: React.FC = () => {
    const { score, startGame, highScore, restartGame, continueGame } = useGameStore();
    const isNewHighScore = score >= highScore && score > 0;



    return (
        <View style={styles.container}>
            {/* Game Over Header with Icon */}
            <View style={styles.headerContainer}>
                <MaterialCommunityIcons name="skull" size={52} color={COLORS.RED} />
                <Text style={styles.gameOverText}>GAME OVER</Text>
            </View>

            {/* Score Display Card */}
            <View style={styles.scoreCard}>
                <Text style={styles.scoreLabel}>YOUR SCORE</Text>
                <Text style={styles.scoreValue}>{score}</Text>
                
                {isNewHighScore && (
                    <View style={styles.newHighScoreBanner}>
                        <MaterialCommunityIcons name="party-popper" size={20} color={COLORS.YELLOW} />
                        <Text style={styles.newHighScore}>NEW RECORD!</Text>
                        <MaterialCommunityIcons name="party-popper" size={20} color={COLORS.YELLOW} />
                    </View>
                )}
            </View>

            {/* Best Score Display */}
            <View style={styles.highScoreContainer}>
                <MaterialCommunityIcons name="crown" size={36} color={COLORS.YELLOW} />
                <View style={styles.highScoreTextContainer}>
                    <Text style={styles.highScoreLabel}>BEST SCORE</Text>
                    <Text style={styles.highScoreValue}>{highScore}</Text>
                </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
                <TouchableOpacity 
                    style={[styles.button, styles.continueButton]} 
                    onPress={continueGame}
                    activeOpacity={0.8}
                >
                    <View style={[styles.buttonGlow, { backgroundColor: COLORS.PURPLE }]} />
                    <View style={[styles.buttonInner, { backgroundColor: COLORS.PURPLE }]}>
                        <Ionicons name="play" size={40} color={COLORS.WHITE} />
                        <Text style={styles.buttonLabel}>CONTINUE</Text>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={[styles.button, styles.menuButton]} 
                    onPress={restartGame}
                    activeOpacity={0.8}
                >
                    <View style={[styles.buttonGlow, { backgroundColor: COLORS.BLUE }]} />
                    <View style={[styles.buttonInner, { backgroundColor: COLORS.BLUE }]}>
                        <Ionicons name="home" size={40} color={COLORS.WHITE} />
                        <Text style={styles.buttonLabel}>MENU</Text>
                    </View>
                </TouchableOpacity>
            </View>

            {/* Info Hint */}
            <View style={styles.hintContainer}>
                <Ionicons name="information-circle" size={18} color="rgba(255, 255, 255, 0.5)" />
                <Text style={styles.hint}>Continue from where you left off</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(18, 18, 18, 0.98)',
        paddingHorizontal: 20,
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: 40,
        gap: 12,
    },
    gameOverText: {
        fontSize: 42,
        fontWeight: '900',
        color: COLORS.RED,
        letterSpacing: 6,
        textShadowColor: COLORS.RED,
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 20,
    },
    scoreCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 24,
        paddingVertical: 32,
        paddingHorizontal: 48,
        alignItems: 'center',
        marginBottom: 30,
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        minWidth: 280,
    },
    scoreLabel: {
        fontSize: 13,
        fontWeight: '700',
        color: 'rgba(255, 255, 255, 0.5)',
        letterSpacing: 3,
        marginBottom: 8,
    },
    scoreValue: {
        fontSize: 80,
        fontWeight: '900',
        color: COLORS.WHITE,
        textShadowColor: 'rgba(255, 255, 255, 0.3)',
        textShadowOffset: { width: 0, height: 4 },
        textShadowRadius: 8,
    },
    newHighScoreBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 204, 0, 0.15)',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        marginTop: 16,
        borderWidth: 2,
        borderColor: 'rgba(255, 204, 0, 0.4)',
        gap: 8,
    },
    newHighScore: {
        fontSize: 16,
        fontWeight: '900',
        color: COLORS.YELLOW,
        letterSpacing: 2,
    },
    highScoreContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 204, 0, 0.08)',
        paddingHorizontal: 24,
        paddingVertical: 16,
        borderRadius: 20,
        marginBottom: 50,
        borderWidth: 2,
        borderColor: 'rgba(255, 204, 0, 0.2)',
        gap: 12,
    },
    highScoreTextContainer: {
        alignItems: 'flex-start',
    },
    highScoreLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: 'rgba(255, 204, 0, 0.7)',
        letterSpacing: 2,
        marginBottom: 2,
    },
    highScoreValue: {
        fontSize: 28,
        fontWeight: '900',
        color: COLORS.YELLOW,
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: 24,
        marginBottom: 40,
    },
    button: {
        width: 110,
        height: 110,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonGlow: {
        position: 'absolute',
        width: 110,
        height: 110,
        borderRadius: 55,
        opacity: 0.3,
        transform: [{ scale: 1.15 }],
    },
    buttonInner: {
        width: 110,
        height: 110,
        borderRadius: 55,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 10,
        gap: 4,
    },
    continueButton: {
        // Purple glow for continue
    },
    menuButton: {
        // Blue glow for menu
    },
    buttonLabel: {
        fontSize: 11,
        color: COLORS.WHITE,
        fontWeight: '800',
        letterSpacing: 1,
    },
    hintContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        gap: 8,
    },
    hint: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.5)',
        fontWeight: '600',
    },
});
