import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export type GameState = 'START' | 'PLAYING' | 'GAME_OVER' | 'LOADING';

export interface ActivePowerUp {
    type: 'shield' | 'slowmo' | 'doublepoints';
    expiresAt: number; // timestamp
}

interface GameStoreState {
    score: number;
    highScore: number;
    gameState: GameState;
    gameKey: number;
    activePowerUps: ActivePowerUp[];

    // Actions
    incrementScore: () => void;
    startGame: () => void;
    endGame: () => void;
    restartGame: () => void;
    continueGame: () => void;
    isSoundEnabled: boolean;
    toggleSound: () => void;
    isInvincible: boolean;
    toggleInvincible: () => void;
    loadHighScore: () => Promise<void>;
    saveHighScore: () => Promise<void>;
    addPowerUp: (type: 'shield' | 'slowmo' | 'doublepoints', duration: number) => void;
    removePowerUp: (type: 'shield' | 'slowmo' | 'doublepoints') => void;
    hasActivePowerUp: (type: 'shield' | 'slowmo' | 'doublepoints') => boolean;
    getScoreMultiplier: () => number;
}

const HIGH_SCORE_KEY = '@color_switch_high_score';

export const useGameStore = create<GameStoreState>((set, get) => ({
    score: 0,
    highScore: 0,
    gameState: 'START',
    gameKey: 0,
    activePowerUps: [],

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

    startGame: () => {
        set(state => ({ gameState: 'PLAYING', score: 0, gameKey: state.gameKey + 1, activePowerUps: [] }));
    },

    endGame: () => {
        get().saveHighScore();
        set({ gameState: 'GAME_OVER' });
    },

    restartGame: () => {
        // Reset score and increment gameKey to ensure fresh game state
        set(state => ({ gameState: 'START', score: 0, gameKey: state.gameKey + 1, activePowerUps: [] }));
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
}));
