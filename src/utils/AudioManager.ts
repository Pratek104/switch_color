import { Audio } from 'expo-av';

class AudioManager {
    private sounds: { [key: string]: Audio.Sound } = {};
    private isEnabled: boolean = true;

    async loadSounds() {
        try {
            // Preload sounds for low latency
            const { sound: jumpSound } = await Audio.Sound.createAsync(
                require('../../assets/sounds/jump.mp3')
            );
            this.sounds.jump = jumpSound;

            const { sound: starSound } = await Audio.Sound.createAsync(
                require('../../assets/sounds/star.mp3')
            );
            this.sounds.star = starSound;

            const { sound: deadSound } = await Audio.Sound.createAsync(
                require('../../assets/sounds/gameover.mp3')
            );
            this.sounds.dead = deadSound;

            // Optional: Background music
            // const { sound: bgm } = await Audio.Sound.createAsync(
            //    require('../../assets/sounds/bgm.mp3'),
            //    { isLooping: true }
            // );
            // this.sounds.bgm = bgm;

        } catch (error) {
            console.log('Error loading sounds. Make sure assets/sounds/ exists.', error);
        }
    }

    setSoundEnabled(enabled: boolean) {
        this.isEnabled = enabled;
    }

    async play(name: string) {
        if (!this.isEnabled || !this.sounds[name]) return;
        try {
            // Stop and reset position before playing
            await this.sounds[name].stopAsync();
            await this.sounds[name].setPositionAsync(0);
            await this.sounds[name].playAsync();
        } catch (error) {
            console.log('Error playing sound:', name, error);
        }
    }

    async playJump() { await this.play('jump'); }
    async playStar() { await this.play('star'); }
    async playGameOver() { await this.play('dead'); }
}

export const audioManager = new AudioManager();
