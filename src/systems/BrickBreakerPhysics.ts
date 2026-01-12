import { Dimensions } from 'react-native';
import { BRICK_BREAKER, COLORS } from '../constants/game';
import { useGameStore } from '../store/gameStore';
import { GameEntity } from '../types';
import { spawnFireBallPowerUp } from './FireBallSystem';
import { spawnMultiballPowerUp } from './MultiballSystem';
import { spawnPaddleExpandPowerUp } from './PaddleExpandSystem';
import { spawnPaddleShrinkPowerUp } from './PaddleShrinkSystem';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const BALL_COLORS = [COLORS.RED, COLORS.BLUE, COLORS.YELLOW, COLORS.PURPLE, COLORS.CYAN];

let brickBreakCounter = 0;
const BRICKS_BEFORE_POWERUP = 5;
let ballIdCounter = 0;

const getRandomBallColor = (currentColor: string): string => {
    const availableColors = BALL_COLORS.filter(c => c !== currentColor);
    return availableColors[Math.floor(Math.random() * availableColors.length)];
};

// Calculate ball speed based on score
const getBallSpeedMultiplier = (score: number): number => {
    if (score >= 500) {
        return 5.0; // 5x speed at 500+ points
    } else if (score >= 400) {
        return 4.0; // 4x speed at 400-499 points
    } else if (score >= 300) {
        return 2.0; // 2x speed at 300-399 points
    }
    // Increase speed by 10% every 50 points up to 300
    const speedIncrease = Math.floor(score / 50) * 0.1;
    return 1 + speedIncrease;
};

export const resetBrickBreakCounter = () => {
    brickBreakCounter = 0;
};

export const spawnExtraBalls = (entities: { [key: string]: GameEntity }, count: number) => {
    // Get all existing balls
    const existingBalls = Object.keys(entities)
        .filter(key => entities[key].type === 'Ball')
        .map(key => entities[key]);

    if (existingBalls.length === 0) return;

    // Get current score for speed calculation
    const currentScore = useGameStore.getState().score;
    const speedMultiplier = getBallSpeedMultiplier(currentScore);

    // For each existing ball, create duplicates
    existingBalls.forEach(sourceBall => {
        for (let i = 0; i < count; i++) {
            const ballId = `ball_${ballIdCounter++}`;
            const angle = -60 + Math.random() * 120;
            const radians = (angle * Math.PI) / 180;
            const speed = BRICK_BREAKER.BALL_SPEED;

            entities[ballId] = {
                id: ballId,
                type: 'Ball',
                body: {
                    position: { 
                        x: sourceBall.body.position.x, 
                        y: sourceBall.body.position.y 
                    },
                    velocity: { 
                        x: speed * Math.sin(radians), 
                        y: -speed * Math.cos(radians) 
                    },
                    radius: BRICK_BREAKER.BALL_RADIUS,
                    color: getRandomBallColor(sourceBall.body.color),
                    launched: true,
                },
                renderer: sourceBall.renderer,
            };
        }
    });
};

export const BrickBreakerPhysics = (
    entities: { [key: string]: GameEntity },
    { touches, time, dispatch }: any
) => {
    const dt = time.delta;

    const paddle = entities.paddle;
    if (!paddle) return entities;

    // Get all balls
    const ballKeys = Object.keys(entities).filter(key => entities[key].type === 'Ball');
    if (ballKeys.length === 0) return entities;

    const hasFireBall = useGameStore.getState().hasBrickBreakerPowerUp('fire-ball');
    
    // Get current score for difficulty scaling
    const currentScore = useGameStore.getState().score;
    const speedMultiplier = getBallSpeedMultiplier(currentScore);

    // Handle paddle movement and main ball launch
    if (touches.length > 0) {
        const touch = touches[0];
        
        if (touch.type === 'move' || touch.type === 'start' || touch.type === 'press') {
            paddle.body.position.x = Math.max(
                paddle.body.width / 2,
                Math.min(SCREEN_WIDTH - paddle.body.width / 2, touch.event.pageX)
            );

            const mainBall = entities.ball;
            if (mainBall && !mainBall.body.launched) {
                mainBall.body.position.x = paddle.body.position.x;
            }
        }

        const mainBall = entities.ball;
        if (mainBall && (touch.type === 'start' || touch.type === 'press') && !mainBall.body.launched) {
            mainBall.body.launched = true;
            const angle = -60 + Math.random() * 60;
            const radians = (angle * Math.PI) / 180;
            mainBall.body.velocity.x = BRICK_BREAKER.BALL_SPEED * Math.sin(radians);
            mainBall.body.velocity.y = -BRICK_BREAKER.BALL_SPEED * Math.cos(radians);
        }
    }

    // Process each ball
    ballKeys.forEach(ballKey => {
        const ball = entities[ballKey];
        if (!ball) return;

        // Update ball position if launched (apply speed multiplier)
        if (ball.body.launched) {
            ball.body.position.x += ball.body.velocity.x * speedMultiplier * dt;
            ball.body.position.y += ball.body.velocity.y * speedMultiplier * dt;

            // Wall collisions
            if (ball.body.position.x - ball.body.radius <= 0) {
                ball.body.position.x = ball.body.radius;
                ball.body.velocity.x = Math.abs(ball.body.velocity.x);
                ball.body.color = getRandomBallColor(ball.body.color);
            }
            if (ball.body.position.x + ball.body.radius >= SCREEN_WIDTH) {
                ball.body.position.x = SCREEN_WIDTH - ball.body.radius;
                ball.body.velocity.x = -Math.abs(ball.body.velocity.x);
                ball.body.color = getRandomBallColor(ball.body.color);
            }
            if (ball.body.position.y - ball.body.radius <= 0) {
                ball.body.position.y = ball.body.radius;
                ball.body.velocity.y = Math.abs(ball.body.velocity.y);
                ball.body.color = getRandomBallColor(ball.body.color);
            }

            // Paddle collision
            if (
                ball.body.position.y + ball.body.radius >= paddle.body.position.y - paddle.body.height / 2 &&
                ball.body.position.y - ball.body.radius <= paddle.body.position.y + paddle.body.height / 2 &&
                ball.body.position.x >= paddle.body.position.x - paddle.body.width / 2 &&
                ball.body.position.x <= paddle.body.position.x + paddle.body.width / 2 &&
                ball.body.velocity.y > 0
            ) {
                ball.body.velocity.y = -Math.abs(ball.body.velocity.y);
                ball.body.color = getRandomBallColor(ball.body.color);
                
                const hitPos = (ball.body.position.x - paddle.body.position.x) / (paddle.body.width / 2);
                ball.body.velocity.x += hitPos * 100;
                
                const speed = Math.sqrt(ball.body.velocity.x ** 2 + ball.body.velocity.y ** 2);
                if (speed > BRICK_BREAKER.BALL_SPEED * 1.5) {
                    ball.body.velocity.x = (ball.body.velocity.x / speed) * BRICK_BREAKER.BALL_SPEED;
                    ball.body.velocity.y = (ball.body.velocity.y / speed) * BRICK_BREAKER.BALL_SPEED;
                }
            }

            // Check if ball fell below paddle
            if (ball.body.position.y > SCREEN_HEIGHT) {
                // Remove extra balls, reset main ball
                if (ballKey === 'ball') {
                    // Check if there are other balls still in play (recount after deletions)
                    const currentBalls = Object.keys(entities).filter(k => entities[k] && entities[k].type === 'Ball' && k !== 'ball');
                    if (currentBalls.length === 0) {
                        // No other balls, lose life
                        ball.body.launched = false;
                        ball.body.position.x = paddle.body.position.x;
                        ball.body.position.y = paddle.body.position.y - paddle.body.height / 2 - ball.body.radius;
                        ball.body.velocity.x = 0;
                        ball.body.velocity.y = 0;
                        
                        if (dispatch) {
                            dispatch({ type: 'LIFE_LOST' });
                        }
                    } else {
                        // Other balls exist, just remove main ball
                        delete entities[ballKey];
                    }
                } else {
                    // Extra ball fell, just remove it
                    delete entities[ballKey];
                    
                    // Check if this was the last ball (including main ball)
                    const remainingBalls = Object.keys(entities).filter(k => entities[k] && entities[k].type === 'Ball');
                    if (remainingBalls.length === 0) {
                        // All balls are gone, lose life and respawn main ball
                        const mainBall = {
                            id: 'ball',
                            type: 'Ball',
                            body: {
                                position: { 
                                    x: paddle.body.position.x, 
                                    y: paddle.body.position.y - paddle.body.height / 2 - BRICK_BREAKER.BALL_RADIUS 
                                },
                                velocity: { x: 0, y: 0 },
                                radius: BRICK_BREAKER.BALL_RADIUS,
                                color: COLORS.YELLOW,
                                launched: false,
                            },
                            renderer: ball.renderer,
                        };
                        entities.ball = mainBall;
                        
                        if (dispatch) {
                            dispatch({ type: 'LIFE_LOST' });
                        }
                    }
                }
                return;
            }

            // Brick collisions
            Object.keys(entities).forEach(key => {
                const entity = entities[key];
                if (entity.type === 'Brick') {
                    const brick = entity.body;
                    
                    if (
                        ball.body.position.x + ball.body.radius > brick.position.x &&
                        ball.body.position.x - ball.body.radius < brick.position.x + brick.width &&
                        ball.body.position.y + ball.body.radius > brick.position.y &&
                        ball.body.position.y - ball.body.radius < brick.position.y + brick.height
                    ) {
                        if (!hasFireBall) {
                            const overlapLeft = ball.body.position.x + ball.body.radius - brick.position.x;
                            const overlapRight = brick.position.x + brick.width - (ball.body.position.x - ball.body.radius);
                            const overlapTop = ball.body.position.y + ball.body.radius - brick.position.y;
                            const overlapBottom = brick.position.y + brick.height - (ball.body.position.y - ball.body.radius);

                            const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

                            if (minOverlap === overlapLeft || minOverlap === overlapRight) {
                                ball.body.velocity.x = -ball.body.velocity.x;
                            } else {
                                ball.body.velocity.y = -ball.body.velocity.y;
                            }
                        }

                        brick.health -= 1;
                        if (brick.health <= 0) {
                            brickBreakCounter++;
                            
                            if (brickBreakCounter >= BRICKS_BEFORE_POWERUP) {
                                const brickCenterX = brick.position.x + brick.width / 2;
                                const brickCenterY = brick.position.y + brick.height / 2;
                                
                                // Count current balls to avoid multi-ball when there are already many balls
                                const currentBallCount = Object.keys(entities).filter(k => entities[k].type === 'Ball').length;
                                
                                const random = Math.random();
                                if (random < 0.25) {
                                    spawnPaddleExpandPowerUp(entities, brickCenterX, brickCenterY);
                                } else if (random < 0.5) {
                                    spawnPaddleShrinkPowerUp(entities, brickCenterX, brickCenterY);
                                } else if (random < 0.75) {
                                    // Only spawn multi-ball if there are 2 or fewer balls
                                    if (currentBallCount <= 2) {
                                        spawnMultiballPowerUp(entities, brickCenterX, brickCenterY);
                                    } else {
                                        // Spawn fire-ball instead
                                        spawnFireBallPowerUp(entities, brickCenterX, brickCenterY);
                                    }
                                } else {
                                    spawnFireBallPowerUp(entities, brickCenterX, brickCenterY);
                                }
                                
                                brickBreakCounter = 0;
                            }
                            
                            delete entities[key];
                            if (dispatch) {
                                dispatch({ type: 'BRICK_BROKEN' });
                            }
                        }
                        
                        ball.body.color = getRandomBallColor(ball.body.color);
                    }
                }
            });
        } else {
            // Ball not launched - keep main ball on paddle
            if (ballKey === 'ball') {
                ball.body.position.x = paddle.body.position.x;
                ball.body.position.y = paddle.body.position.y - paddle.body.height / 2 - ball.body.radius;
            }
        }
    });

    return entities;
};
