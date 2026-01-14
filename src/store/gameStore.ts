import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export type GameState = 'START' | 'PLAYING' | 'GAME_OVER' | 'LOADING';
export type GameMode = 'CLASSICAL' | 'BRICK_BREAKER' | 'COLOR_FLAP';

export interface ActivePowerUp {
    type: 'shield' | 'slowmo' | 'doublepoints';
    expiresAt: number; // timestamp
}

export interface BrickBreakerPowerUp {
    type: 'expand-paddle' | 'shrink-paddle' | 'multi-ball' | 'fire-ball';
    expiresAt: number;
}

interface GameStoreState {
    score: number;
    highScore: number;
    gameState: GameState;
    gameMode: GameMode;
    gameKey: number;
    activePowerUps: ActivePowerUp[];
    lives: number; // For brick breaker mode
    brickBreakerPowerUps: BrickBreakerPowerUp[];

    // Actions
    incrementScore: () => void;
    startGame: (mode?: GameMode) => void;
    endGame: () => void;
    restartGame: () => void;
    continueGame: () => void;
    isSoundEnabled: boolean;
    toggleSound: () => void;
    isInvincible: boolean;
    toggleInvincible: () => void;
    loadHighScore: () => Promise<void>;
    saveHighScore: () => Promise<void>;
    resetHighScore: () => Promise<void>;
    isVibrationEnabled: boolean;
    toggleVibration: () => void;
    addPowerUp: (type: 'shield' | 'slowmo' | 'doublepoints', duration: number) => void;
    removePowerUp: (type: 'shield' | 'slowmo' | 'doublepoints') => void;
    hasActivePowerUp: (type: 'shield' | 'slowmo' | 'doublepoints') => boolean;
    getScoreMultiplier: () => number;
    loseLife: () => void;
    resetLives: () => void;
    addBrickBreakerPowerUp: (type: BrickBreakerPowerUp['type'], duration: number) => void;
    removeBrickBreakerPowerUp: (type: BrickBreakerPowerUp['type']) => void;
    hasBrickBreakerPowerUp: (type: BrickBreakerPowerUp['type']) => boolean;

    // Shop & Progress
    totalStars: number;
    unlockedSkins: string[];
    equippedSkin: string;
    addCurrency: (amount: number) => void;
    unlockSkin: (skinId: string, cost: number) => boolean;
    equipSkin: (skinId: string) => void;
    loadProgress: () => Promise<void>;
}

const HIGH_SCORE_KEY = '@color_switch_high_score';

export const useGameStore = create<GameStoreState>((set, get) => ({
    score: 0,
    highScore: 0,
    gameState: 'START',
    gameMode: 'CLASSICAL',
    gameKey: 0,
    activePowerUps: [],
    lives: 3,
    brickBreakerPowerUps: [],

    incrementScore: () => {
        set(state => {
            const multiplier = get().getScoreMultiplier();
            const newScore = state.score + multiplier;
            if (newScore > state.highScore) {
                return { score: newScore, highScore: newScore };
            }
            return { score: newScore };
        });
    },

    startGame: (mode: GameMode = 'CLASSICAL') => {
        set(state => ({
            gameState: 'PLAYING',
            gameMode: mode,
            score: 0,
            gameKey: state.gameKey + 1,
            activePowerUps: [],
            brickBreakerPowerUps: [],
            lives: mode === 'BRICK_BREAKER' ? 3 : 0,
        }));
    },

    endGame: () => {
        get().saveHighScore();
        set({ gameState: 'GAME_OVER' });
    },

    restartGame: () => {
        // Reset score and increment gameKey to ensure fresh game state
        const currentMode = get().gameMode;
        set(state => ({
            gameState: 'START',
            score: 0,
            gameKey: state.gameKey + 1,
            activePowerUps: [],
            brickBreakerPowerUps: [],
            lives: currentMode === 'BRICK_BREAKER' ? 3 : 0,
        }));
    },

    // Audio Settings
    isSoundEnabled: true,
    toggleSound: () => {
        set(state => ({ isSoundEnabled: !state.isSoundEnabled }));
    },

    continueGame: () => {
        // Just switch back to PLAYING without resetting score or key
        // This resumes the existing game engine
        set({ gameState: 'PLAYING' });
    },

    // Debug mode - invincibility
    isInvincible: false,
    toggleInvincible: () => {
        set(state => ({ isInvincible: !state.isInvincible }));
    },

    loadHighScore: async () => {
        try {
            const stored = await AsyncStorage.getItem(HIGH_SCORE_KEY);
            if (stored) {
                set({ highScore: parseInt(stored, 10) });
            }
        } catch (error) {
            console.log('Error loading high score:', error);
        }
    },

    saveHighScore: async () => {
        try {
            const { highScore } = get();
            await AsyncStorage.setItem(HIGH_SCORE_KEY, highScore.toString());
        } catch (error) {
            console.log('Error saving high score:', error);
        }
    },

    resetHighScore: async () => {
        try {
            set({ highScore: 0 });
            await AsyncStorage.setItem(HIGH_SCORE_KEY, '0');
        } catch (error) {
            console.log('Error resetting high score:', error);
        }
    },

    // Vibration Settings
    isVibrationEnabled: true,
    toggleVibration: () => {
        set(state => ({ isVibrationEnabled: !state.isVibrationEnabled }));
    },

    // Power-up management
    addPowerUp: (type: 'shield' | 'slowmo' | 'doublepoints', duration: number) => {
        const expiresAt = Date.now() + duration;
        set(state => ({
            activePowerUps: [...state.activePowerUps.filter(p => p.type !== type), { type, expiresAt }]
        }));
    },

    removePowerUp: (type: 'shield' | 'slowmo' | 'doublepoints') => {
        set(state => ({
            activePowerUps: state.activePowerUps.filter(p => p.type !== type)
        }));
    },

    hasActivePowerUp: (type: 'shield' | 'slowmo' | 'doublepoints') => {
        const now = Date.now();
        return get().activePowerUps.some(p => p.type === type && p.expiresAt > now);
    },

    getScoreMultiplier: () => {
        return get().hasActivePowerUp('doublepoints') ? 2 : 1;
    },

    loseLife: () => {
        set(state => {
            const newLives = state.lives - 1;
            if (newLives <= 0) {
                get().endGame();
            }
            return { lives: newLives };
        });
    },

    resetLives: () => {
        set({ lives: 3 });
    },

    // Brick Breaker Power-ups
    addBrickBreakerPowerUp: (type: BrickBreakerPowerUp['type'], duration: number) => {
        const expiresAt = Date.now() + duration;
        set(state => ({
            brickBreakerPowerUps: [...state.brickBreakerPowerUps.filter(p => p.type !== type), { type, expiresAt }]
        }));
    },

    removeBrickBreakerPowerUp: (type: BrickBreakerPowerUp['type']) => {
        set(state => ({
            brickBreakerPowerUps: state.brickBreakerPowerUps.filter(p => p.type !== type)
        }));
    },

    hasBrickBreakerPowerUp: (type: BrickBreakerPowerUp['type']) => {
        const now = Date.now();
        return get().brickBreakerPowerUps.some(p => p.type === type && p.expiresAt > now);
    },

    // Currency & Shop
    totalStars: 0,
    unlockedSkins: ['default'],
    equippedSkin: 'default',

    addCurrency: (amount: number) => {
        set(state => {
            const newTotal = state.totalStars + amount;
            AsyncStorage.setItem('@color_switch_currency', newTotal.toString());
            return { totalStars: newTotal };
        });
    },

    unlockSkin: (skinId: string, cost: number) => {
        const state = get();
        if (state.totalStars >= cost && !state.unlockedSkins.includes(skinId)) {
            set(prevState => {
                const newStars = prevState.totalStars - cost;
                const newSkins = [...prevState.unlockedSkins, skinId];

                AsyncStorage.setItem('@color_switch_currency', newStars.toString());
                AsyncStorage.setItem('@color_switch_skins', JSON.stringify(newSkins));

                return {
                    totalStars: newStars,
                    unlockedSkins: newSkins
                };
            });
            return true;
        }
        return false;
    },

    equipSkin: (skinId: string) => {
        set({ equippedSkin: skinId });
        AsyncStorage.setItem('@color_switch_equipped_skin', skinId);
    },

    loadProgress: async () => {
        try {
            const [score, currency, skins, equipped] = await Promise.all([
                AsyncStorage.getItem(HIGH_SCORE_KEY),
                AsyncStorage.getItem('@color_switch_currency'),
                AsyncStorage.getItem('@color_switch_skins'),
                AsyncStorage.getItem('@color_switch_equipped_skin')
            ]);

            set({
                highScore: score ? parseInt(score, 10) : 0,
                totalStars: currency ? parseInt(currency, 10) : 0,
                unlockedSkins: skins ? JSON.parse(skins) : ['default'],
                equippedSkin: equipped || 'default'
            });
        } catch (error) {
            console.log('Error loading progress:', error);
        }
    },
}));
