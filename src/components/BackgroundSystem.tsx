import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, View } from 'react-native';
import { useGameStore } from '../store/gameStore';

const { width, height } = Dimensions.get('window');

type Theme = 'NIGHT' | 'DAY';

export const BackgroundSystem: React.FC = () => {
    const score = useGameStore(state => state.score);

    // Determine theme based on score
    // 0-9: Night (moon)
    // 10-19: Day (sun)
    // 20-29: Night...
    // Switch every 10 points
    const bgIndex = Math.floor(score / 10);
    const isNight = bgIndex % 2 === 0;
    const theme: Theme = isNight ? 'NIGHT' : 'DAY';

    // Animation values
    const bgColorAnim = useRef(new Animated.Value(0)).current; // 0 for Night, 1 for Day
    const celestialAnim = useRef(new Animated.Value(0)).current; // Position/Opacity of celestial body

    useEffect(() => {
        Animated.timing(bgColorAnim, {
            toValue: isNight ? 0 : 1,
            duration: 1000,
            useNativeDriver: false, // Color interp needs false
        }).start();

        // Celestial transition (simple fade out/in or slide)
        // Let's create a visual transition
        Animated.sequence([
            Animated.timing(celestialAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
            Animated.timing(celestialAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
        ]).start();

    }, [isNight]);

    const backgroundColor = bgColorAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['#121212', '#87CEEB'] // Dark Night to Sky Blue
    });

    return (
        <Animated.View style={[styles.container, { backgroundColor }]}>
            {/* Stars / Clouds */}
            {isNight ? (
                <View style={styles.starsContainer}>
                    {/* Static stars for performance */}
                    {[...Array(10)].map((_, i) => (
                        <View
                            key={i}
                            style={[
                                styles.star,
                                {
                                    top: Math.random() * height * 0.4,
                                    left: Math.random() * width,
                                    opacity: Math.random()
                                }
                            ]}
                        />
                    ))}
                    <MaterialCommunityIcons name="moon-waning-crescent" size={80} color="#FDFD96" style={styles.celestial} />
                </View>
            ) : (
                <View style={styles.dayContainer}>
                    <MaterialCommunityIcons name="white-balance-sunny" size={80} color="#FFD700" style={styles.celestial} />
                    <MaterialCommunityIcons name="cloud" size={100} color="rgba(255,255,255,0.8)" style={[styles.cloud, { top: 100, left: 50 }]} />
                    <MaterialCommunityIcons name="cloud" size={80} color="rgba(255,255,255,0.6)" style={[styles.cloud, { top: 50, right: 20 }]} />
                </View>
            )}
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
    },
    starsContainer: {
        flex: 1,
    },
    dayContainer: {
        flex: 1,
    },
    star: {
        position: 'absolute',
        width: 3,
        height: 3,
        backgroundColor: '#FFF',
        borderRadius: 1.5,
    },
    celestial: {
        position: 'absolute',
        top: 60,
        right: 40,
        shadowColor: '#fff',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 20,
    },
    cloud: {
        position: 'absolute',
    }
});
