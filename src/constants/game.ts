export const COLORS = {
    RED: '#FF0055',
    BLUE: '#00AAFF',
    YELLOW: '#FFCC00',
    PURPLE: '#8800FF',
    WHITE: '#FFFFFF',
    BACKGROUND: '#121212',
};

// Physics Constants
// These values might need tuning depending on the feel we want
export const PHYSICS = {
    GRAVITY: 800,      // Pixels per second squared
    JUMP_IMPULSE: -350,   // Pixels per second (Negative because 'up' is negative Y in screen coords)
    MAX_VELOCITY: 600, // Terminal velocity
    BALL_RADIUS: 15,
};

// Spawn Position (fixed starting point)
export const SPAWN = {
    PLAYER_X: 200,
    PLAYER_Y: 600,
    FIRST_OBSTACLE_Y: 300,
};
