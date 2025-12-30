import { PHYSICS } from '../constants/game';
import { GameEntity } from '../types';
import { audioManager } from '../utils/AudioManager';

interface PhysicsSystemPayload {
    touches?: { type: string }[];
}

export const PhysicsSystem = (entities: { [key: string]: GameEntity }, { touches }: PhysicsSystemPayload) => {
    const player = entities.player;

    if (player) {
        // 1. Handle Input (Jump)
        const jumpPressed = touches && touches.find(t => t.type === 'press');
        if (jumpPressed) {
            player.body.velocity.y = PHYSICS.JUMP_IMPULSE;
        }

        // 2. Apply Gravity -> changes Velocity
        // We assume the system is run with a fixed or calculated deltaTime. 
        // In our GameEngine setup we need to pass deltaTime.
        // Hack: We'll attach deltaTime to the dispatch payload or access it differently.
        // Ideally, the system signature should be (entities, { time: { delta } })
        // Let's modify the GameEngine to pass extra args or we access a global time. 
        // For now, let's assume standard roughly 16ms (0.016s) if not provided, 
        // BUT our game loop provides it. Let's fix the System signature in types next.
    }
    return entities;
};


// RE-DEFINING the System Logic to work properly with Delta Time
// We need to inject deltaTime into the system call.
export const PhysicsSystemV2 = (entities: { [key: string]: GameEntity }, args: any) => {
    const { time, touches } = args;
    const dt = time ? time.delta : 0.016; // Default to 16ms if missing
    
    const player = entities.player;

    if (player) {
        // --- GRAVITY ---
        // v = v0 + a * t
        player.body.velocity.y += PHYSICS.GRAVITY * dt;

        // Cap terminal velocity (optional but good for stability)
        if (player.body.velocity.y > PHYSICS.MAX_VELOCITY) {
            player.body.velocity.y = PHYSICS.MAX_VELOCITY;
        }




        // --- INPUT (JUMP) ---
        // Single tap detection
        // touches is an array of events like [{ type: 'start', event: ... }]
        const jumpAction = touches.find((t: any) => t.type === 'start');
        if (jumpAction) {
            player.body.velocity.y = PHYSICS.JUMP_IMPULSE;
            audioManager.playJump();
        }


        // --- MOVEMENT ---
        // p = p0 + v * t
        player.body.position.y += player.body.velocity.y * dt;

        // NOTE: We don't change X position for now (vertical game)
    }

    return entities;
};
