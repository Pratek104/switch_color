import { createPowerUp, PowerUpType } from '../entities/PowerUp';
import { useGameStore } from '../store/gameStore';
import { GameEntity } from '../types';
import { audioManager } from '../utils/AudioManager';
import { checkCrossOrLineCollision, checkRingCollision, checkSquareCollision } from '../utils/collisionMath';
import { checkCircleCollision, getRandomColor } from '../utils/gameUtils';

// We just need a simple way to access collision logic. Use a System.
export const CollisionSystem = (entities: { [key: string]: GameEntity }, args: any) => {
    const player = entities.player;
    if (!player) return entities;

    // Check invincibility (debug mode or shield power-up)
    const isInvincible = useGameStore.getState().isInvincible || useGameStore.getState().hasActivePowerUp('shield');

    // 0. Fallback Death (Fall off screen)
    if (player.body.position.y > 1000 && !isInvincible) {
        if (args.dispatch) {
            args.dispatch({ type: 'GAME_OVER' });
        }
        return entities;
    }

    Object.keys(entities).forEach(key => {
        if (key === 'player') return;

        const entity = entities[key];

        // 1. Color Changer Collision
        if (entity.type === 'ColorChanger' && !entity.body.isCollected) {
            const body = entity.body as any;
            if (checkCircleCollision(player.body, body)) {
                const newColor = getRandomColor(player.body.color);
                player.body = { ...player.body, color: newColor };
                body.isCollected = true;
                audioManager.playStar();
            }
        }

        // 2. Star Collision (Score)
        if (entity.type === 'Star' && !entity.body.isCollected) {
            const body = entity.body as any;
            if (checkCircleCollision(player.body, body)) {
                body.isCollected = true;
                
                // Get current score before incrementing
                const currentScore = useGameStore.getState().score;
                const multiplier = useGameStore.getState().getScoreMultiplier();
                const newScore = currentScore + multiplier;
                
                // Spawn power-up every 5 points (at 5, 10, 15, 20...)
                // Check if we're crossing a 5-point milestone
                const prevMilestone = Math.floor(currentScore / 5);
                const newMilestone = Math.floor(newScore / 5);
                
                if (newMilestone > prevMilestone) {
                    // Spawn power-up above the player
                    const powerUpTypes: PowerUpType[] = ['shield', 'slowmo', 'doublepoints'];
                    const randomType = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
                    const powerUpY = player.body.position.y - 300; // Spawn above player
                    const powerUp = createPowerUp(200, powerUpY, randomType);
                    entities[powerUp.id] = powerUp;
                }
                
                // Dispatch score event
                if (args.dispatch) {
                    args.dispatch({ type: 'SCORE' });
                    audioManager.playStar();
                }
            }
        }

        // 2.5. Power-Up Collision
        if (entity.type === 'PowerUp' && !entity.body.isCollected) {
            const body = entity.body as any;
            if (checkCircleCollision(player.body, body)) {
                body.isCollected = true;
                // Dispatch power-up event
                if (args.dispatch) {
                    args.dispatch({ type: 'POWERUP', powerUpType: body.powerUpType });
                    audioManager.playStar();
                }
            }
        }

        // 3. Obstacle Collision
        if (entity.type === 'Obstacle') {
            const body = entity.body as any;
            let collision = false;

            if (body.type === 'Circle') {
                collision = checkRingCollision(player.body, body);
            } else if (body.type === 'Square') {
                collision = checkSquareCollision(player.body, body);
            } else if (body.type === 'Cross' || body.type === 'Line') {
                collision = checkCrossOrLineCollision(player.body, body);
            }

            if (collision && args.dispatch && !isInvincible) {
                args.dispatch({ type: 'GAME_OVER' });
            }
        }
    });

    // Cleanup collected entities
    Object.keys(entities).forEach(key => {
        if (entities[key]?.body?.isCollected) {
            delete entities[key];
        }
    });

    return entities;
};
