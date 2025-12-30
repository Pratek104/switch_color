import { useGameStore } from '../store/gameStore';
import { GameEntity } from '../types';

export const MoveSystem = (entities: { [key: string]: GameEntity }, args: any) => {
    const { time } = args;
    let dt = time ? time.delta : 0.016;
    
    // Apply slow-motion effect to obstacles (not player)
    const hasSlowMo = useGameStore.getState().hasActivePowerUp('slowmo');
    if (hasSlowMo) {
        dt *= 0.3; // Slow down obstacles by 70%
    }

    Object.keys(entities).forEach(key => {
        const entity = entities[key];

        // Handle Obstacle Rotation & Movement
        if (entity.type === 'Obstacle') {
            const body = entity.body as any; // Cast for TS if needed

            // Rotation
            body.rotation += body.speed * dt;
            if (body.rotation >= 360) body.rotation -= 360;
            if (body.rotation < 0) body.rotation += 360;

            // Position (for Moving Obstacles)
            if (body.velocity) {
                body.position.x += body.velocity.x * dt;
                body.position.y += body.velocity.y * dt;

                // Endless horizontal wrapping for very long lines
                // With radius 800 (width 1600), the line covers 0-400 screen if X is in [-400, 800]
                if (body.type === 'Line' && body.radius >= 800) {
                    if (body.position.x > 800) body.position.x -= 1200; // Snap back by 3 pattern cycles
                    if (body.position.x < -400) body.position.x += 1200;
                }
            }
        }
    });

    return entities;
};
