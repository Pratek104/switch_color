import React, { useCallback, useEffect, useMemo } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { COLORS } from '../constants/game';
import { createBall } from '../entities/Ball';
import { useGameStore } from '../store/gameStore';
import { ColorFlapPhysics, flap } from '../systems/ColorFlapPhysics';
import { ColorFlapSpawner, resetFlapSpawner } from '../systems/ColorFlapSpawner';
import { BackgroundSystem } from './BackgroundSystem';
import { GameEngine } from './GameEngine'; // Make sure this path is correct
import { GameOverScreen } from './GameOverScreen';
import { ScoreHUD } from './ScoreHUD';
import { StartScreen } from './StartScreen';

// We need a system to handle input specifically for this mode if we want to keep it decoupled
const InputSystem = (entities: any, { touches }: any) => {
    touches.filter((t: any) => t.type === 'press').forEach((t: any) => {
        flap(entities);
    });
    return entities;
};

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const ColorFlapGame: React.FC = () => {
    const { gameState, gameKey, incrementScore, endGame, addCurrency } = useGameStore();

    useEffect(() => {
        resetFlapSpawner();
    }, [gameKey]);

    const systems = useMemo(() => [InputSystem, ColorFlapPhysics, ColorFlapSpawner], []);

    const createEntities = useCallback(() => {
        resetFlapSpawner();
        // Create a larger ball for flappy bird style gameplay
        const ball = createBall(SCREEN_WIDTH / 4, SCREEN_HEIGHT / 2, COLORS.PINK);
        // Override the radius to make it bigger and more visible
        ball.body.radius = 25;

        return {
            player: ball, // Using 'player' key for physics
        };
    }, []);

    const handleEvent = useCallback((event: any) => {
        if (event.type === 'GAME_OVER') {
            endGame();
        }
        if (event.type === 'SCORE') {
            incrementScore();
            addCurrency(1);
        }
    }, [endGame, incrementScore, addCurrency]);

    if (gameState === 'LOADING') return <View style={styles.container} />;
    if (gameState === 'START') return <StartScreen />;
    if (gameState === 'GAME_OVER') return <GameOverScreen />;

    const renderer = useCallback((entities: any) => {
        return Object.keys(entities).map(key => {
            const entity = entities[key];
            if (entity.renderer) {
                return <entity.renderer key={entity.id} body={entity.body} />;
            }
            return null;
        });
    }, []);

    return (
        <View style={styles.container}>
            <BackgroundSystem />
            <ScoreHUD />
            <GameEngine
                key={gameKey}
                systems={systems}
                createEntities={createEntities}
                running={gameState === 'PLAYING'}
                renderer={renderer}
                onEvent={handleEvent}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'transparent',
    },
});
