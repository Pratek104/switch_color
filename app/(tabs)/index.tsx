import { GameEngine } from '@/src/components/GameEngine';
import { COLORS, SPAWN } from '@/src/constants/game';
import { createPlayer } from '@/src/entities/Player';
import { PhysicsSystemV2 } from '@/src/systems/PhysicsSystem';
import React, { useCallback, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { BrickBreakerGame } from '@/src/components/BrickBreakerGame';
import { ColorFlapGame } from '@/src/components/ColorFlapGame';
import { GameOverScreen } from '@/src/components/GameOverScreen';
import { PowerUpHUD } from '@/src/components/PowerUpHUD';
import { ScoreHUD } from '@/src/components/ScoreHUD';
import { StartScreen } from '@/src/components/StartScreen';
import { createColorChanger } from '@/src/entities/ColorChanger';
import { createObstacle } from '@/src/entities/Obstacle';
import { createStar } from '@/src/entities/Star';
import { useGameStore } from '@/src/store/gameStore';
import { CameraSystem, resetCameraSystem } from '@/src/systems/CameraSystem';
import { CollisionSystem } from '@/src/systems/CollisionSystem';
import { MoveSystem } from '@/src/systems/MoveSystem';
import { audioManager } from '@/src/utils/AudioManager';

export default function GameScreen() {
  const { gameState, gameMode, gameKey, incrementScore, endGame, loadProgress, addCurrency } = useGameStore();

  useEffect(() => {
    loadProgress();
    audioManager.loadSounds();
  }, []);


  // If brick breaker mode, use dedicated component
  if (gameMode === 'BRICK_BREAKER') {
    return <BrickBreakerGame />;
  }

  // If color flap mode, use dedicated component
  if (gameMode === 'COLOR_FLAP') {
    return <ColorFlapGame />;
  }

  // Classical mode below
  const systems = useMemo(() => [PhysicsSystemV2, MoveSystem, CameraSystem, CollisionSystem], []);

  // Factory function to create fresh entities - called by GameEngine on mount
  const createEntities = useCallback(() => {
    resetCameraSystem(); // Reset camera/level state
    console.log('Factory: Creating fresh entities at SPAWN position');
    console.log('Player will be at:', SPAWN.PLAYER_X, SPAWN.PLAYER_Y);

    return {
      player: createPlayer(SPAWN.PLAYER_X, SPAWN.PLAYER_Y),
      obstacle1: createObstacle(200, SPAWN.FIRST_OBSTACLE_Y, 'Circle', 100, 90, 0),
      star1: createStar(200, SPAWN.FIRST_OBSTACLE_Y),
      changer1: createColorChanger(200, SPAWN.FIRST_OBSTACLE_Y),
    };
  }, []);

  const renderer = useCallback((entities: any, screen: { width: number, height: number }) => {
    return Object.keys(entities).map(key => {
      const entity = entities[key];
      if (entity.renderer) {
        return <entity.renderer key={entity.id} body={entity.body} />;
      }
      return null;
    });
  }, []);

  const handleEvent = useCallback((event: any) => {
    if (event.type === 'SCORE') {
      incrementScore();
      addCurrency(1); // 1 Star = 1 Currency
    }
    if (event.type === 'GAME_OVER') {
      audioManager.playGameOver();
      endGame();
    }
    if (event.type === 'POWERUP') {
      const { addPowerUp } = useGameStore.getState();
      const duration = event.powerUpType === 'doublepoints' ? 10000 : 8000; // 10s for double points, 8s for others
      addPowerUp(event.powerUpType, duration);


      // Auto-remove after duration
      setTimeout(() => {
        const { removePowerUp } = useGameStore.getState();
        removePowerUp(event.powerUpType);
      }, duration);
    }
  }, [incrementScore, endGame, addCurrency]);

  // Render based on game state
  if (gameState === 'LOADING') {
    return <View style={styles.container} />;
  }

  if (gameState === 'START') {
    return <StartScreen />;
  }

  if (gameState === 'GAME_OVER') {
    return <GameOverScreen />;
  }

  // Playing state - key={gameKey} forces remount, createEntities called fresh
  return (
    <View style={styles.container}>
      <ScoreHUD />
      <PowerUpHUD />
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
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
});
