import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../constants/game';
import { useGameStore } from '../store/gameStore';

export const PowerUpHUD: React.FC = () => {
    const { activePowerUps } = useGameStore();
    const [, setTick] = useState(0);

    // Update every 100ms to show countdown
    useEffect(() => {
        const interval = setInterval(() => {
            setTick(t => t + 1);
        }, 100);
        return () => clearInterval(interval);
    }, []);

    if (activePowerUps.length === 0) return null;

    const getPowerUpConfig = (type: string) => {
        switch (type) {
            case 'shield':
                return { icon: 'shield', color: COLORS.BLUE, label: 'SHIELD' };
            case 'slowmo':
                return { icon: 'clock-outline', color: COLORS.PURPLE, label: 'SLOW-MO' };
            case 'doublepoints':
                return { icon: 'star-four-points', color: COLORS.YELLOW, label: '2X POINTS' };
            default:
                return { icon: 'star', color: COLORS.WHITE, label: 'POWER' };
        }
    };

    const now = Date.now();

    return (
        <View style={styles.container}>
            {activePowerUps.map((powerUp, index) => {
                const config = getPowerUpConfig(powerUp.type);
                const timeLeft = Math.max(0, powerUp.expiresAt - now);
                const secondsLeft = Math.ceil(timeLeft / 1000);

                return (
                    <View
                        key={`${powerUp.type}_${index}`}
                        style={[
                            styles.powerUpBadge,
                            { borderColor: config.color, backgroundColor: `${config.color}20` }
                        ]}
                    >
                        <MaterialCommunityIcons name={config.icon as any} size={20} color={config.color} />
                        <View style={styles.textContainer}>
                            <Text style={[styles.label, { color: config.color }]}>{config.label}</Text>
                            <Text style={[styles.timer, { color: config.color }]}>{secondsLeft}s</Text>
                        </View>
                    </View>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 180,
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 100,
        gap: 8,
    },
    powerUpBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 2,
        gap: 8,
    },
    textContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    label: {
        fontSize: 12,
        fontWeight: '800',
        letterSpacing: 1,
    },
    timer: {
        fontSize: 12,
        fontWeight: '700',
    },
});
