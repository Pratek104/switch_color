import React, { useCallback, useEffect, useMemo } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { BRICK_BREAKER, COLORS } from '../constants/game';
import { createBall } from '../entities/Ball';
import { createPaddle } from '../entities/Paddle';
import { useGameStore } from '../store/gameStore';
import { BrickBreakerPhysics, resetBrickBreakCounter, spawnExtraBalls } from '../systems/BrickBreakerPhysics';
import { BrickSpawner, resetBrickSpawner } from '../systems/BrickSpawner';
import { FireBallSystem } from '../systems/FireBallSystem';
import { MultiballSystem } from '../systems/MultiballSystem';
import { PaddleExpandSystem } from '../systems/PaddleExpandSystem';
import { PaddleShrinkSystem } from '../systems/PaddleShrinkSystem';
import { GameEngine } from './GameEngine';
import { GameOverScreen } from './GameOverScreen';
import { LivesHUD } from './LivesHUD';
import { ScoreHUD } from './ScoreHUD';
import { StartScreen } from './StartScreen';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const BrickBreakerGame: React.FC = () => {
    const { 
        gameState, 
        gameKey, 
        incrementScore, 
        loseLife,
        addBrickBreakerPowerUp,
        removeBrickBreakerPowerUp,
    } = useGameStore();

    useEffect(() => {
        resetBrickSpawner();
        resetBrickBreakCounter();
    }, [gameKey]);

    const systems = useMemo(() => [BrickSpawner, PaddleExpandSystem, PaddleShrinkSystem, MultiballSystem, FireBallSystem, BrickBreakerPhysics], []);

    const createEntities = useCallback(() => {
        resetBrickSpawner();
        console.log('Creating Brick Breaker entities');

        const paddleX = SCREEN_WIDTH / 2;
        const paddle = createPaddle(paddleX, BRICK_BREAKER.PADDLE_Y);
        const ball = createBall(
            paddleX,
            BRICK_BREAKER.PADDLE_Y - BRICK_BREAKER.PADDLE_HEIGHT / 2 - BRICK_BREAKER.BALL_RADIUS,
            COLORS.YELLOW
        );

        return {
            paddle,
            ball,
        };
    }, []);

    const renderer = useCallback((entities: any) => {
        return Object.keys(entities).map(key => {
            const entity = entities[key];
            if (entity.renderer) {
                return <entity.renderer key={entity.id} body={entity.body} />;
            }
            return null;
        });
    }, []);

    const handleEvent = useCallback((event: any) => {
        if (event.type === 'BRICK_BROKEN') {
            incrementScore();
        }
        if (event.type === 'LIFE_LOST') {
            loseLife();
        }
        if (event.type === 'POWERUP_COLLECTED') {
            if (event.powerUpType === 'expand-paddle') {
                addBrickBreakerPowerUp('expand-paddle', 10000); // 10 seconds
                setTimeout(() => {
                    removeBrickBreakerPowerUp('expand-paddle');
                }, 10000);
            } else if (event.powerUpType === 'shrink-paddle') {
                addBrickBreakerPowerUp('shrink-paddle', 8000); // 8 seconds
                setTimeout(() => {
                    removeBrickBreakerPowerUp('shrink-paddle');
                }, 8000);
            } else if (event.powerUpType === 'multi-ball') {
                // Duplicate each existing ball (spawn 1-2 copies per ball)
                if (event.entities) {
                    const numCopiesPerBall = 1 + Math.floor(Math.random() * 2); // 1-2 copies per ball
                    spawnExtraBalls(event.entities, numCopiesPerBall);
                }
            } else if (event.powerUpType === 'fire-ball') {
                addBrickBreakerPowerUp('fire-ball', 10000); // 10 seconds
                setTimeout(() => {
                    removeBrickBreakerPowerUp('fire-ball');
                }, 10000);
            }
        }
    }, [incrementScore, loseLife, addBrickBreakerPowerUp, removeBrickBreakerPowerUp]);

    if (gameState === 'LOADING') {
        return <View style={styles.container} />;
    }

    if (gameState === 'START') {
        return <StartScreen />;
    }

    if (gameState === 'GAME_OVER') {
        return <GameOverScreen />;
    }

    return (
        <View style={styles.container}>
            <ScoreHUD />
            <LivesHUD />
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
        backgroundColor: COLORS.BACKGROUND,
    },
});
