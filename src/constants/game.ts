export const COLORS = {
    RED: '#FF0055',
    BLUE: '#00AAFF',
    YELLOW: '#FFCC00',
    PURPLE: '#8800FF',
    WHITE: '#FFFFFF',
    BACKGROUND: '#121212',
    CYAN: '#00FFFF',
    GREEN: '#00FF88',
    PINK: '#FF00CC',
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

// Brick Breaker Constants
export const BRICK_BREAKER = {
    PADDLE_WIDTH: 100,
    PADDLE_HEIGHT: 15,
    PADDLE_Y: 700,
    BALL_SPEED: 300,
    BALL_RADIUS: 10,
    BRICK_WIDTH: 75,
    BRICK_HEIGHT: 30,
    BRICK_ROWS: 5,
    BRICK_COLS: 5,
    BRICK_PADDING: 2,
    BRICK_OFFSET_TOP: 80,
    BRICK_OFFSET_LEFT: 20,
};
