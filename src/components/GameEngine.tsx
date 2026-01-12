import React, { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { useGameLoop } from '../hooks/useGameLoop';
import { GameEngineSystem, GameEntity } from '../types';

interface InternalGameEngineProps {
    systems: GameEngineSystem[];
    createEntities: () => { [key: string]: GameEntity }; // Factory function instead of object
    running: boolean;
    onEvent?: (event: any) => void;
    renderer: (entities: { [key: string]: GameEntity }, screen: { width: number, height: number }) => React.ReactNode;
}

export const GameEngine: React.FC<InternalGameEngineProps> = ({
    systems,
    createEntities,
    running,
    onEvent,
    renderer,
}) => {
    // Create fresh entities on mount using the factory function
    const [entities, setEntities] = useState<{ [key: string]: GameEntity }>(() => {
        console.log('GameEngine: Creating fresh entities on mount');
        return createEntities();
    });

    const entitiesRef = useRef(entities);
    const [screen, setScreen] = useState({ width: 0, height: 0 });
    const [, setTick] = useState(0);

    // Sync ref with state
    useEffect(() => {
        entitiesRef.current = entities;
    }, [entities]);

    // Mounted flag to prevent events after unmount
    const isMounted = useRef(true);
    // Startup immunity - ignore collisions for first few frames
    const frameCount = useRef(0);
    const IMMUNITY_FRAMES = 30;

    useEffect(() => {
        isMounted.current = true;
        frameCount.current = 0;
        console.log('GameEngine: Mounted, player Y:', entities.player?.body?.position?.y);
        return () => {
            isMounted.current = false;
            console.log('GameEngine: Unmounting');
        };
    }, []);

    const dispatch = (event: any) => {
        if (!isMounted.current) return;
        if (event.type === 'GAME_OVER' && frameCount.current < IMMUNITY_FRAMES) return;
        if (onEvent) onEvent(event);
    };

    const touchEvents = useRef<any[]>([]);

    const update = (deltaTime: number) => {
        if (!isMounted.current) return;

        frameCount.current++;

        // Cap deltaTime to prevent physics explosions
        const dt = Math.min(deltaTime, 0.05);

        const args = {
            time: { 
                delta: dt,
                current: Date.now(),
            },
            touches: touchEvents.current,
            dispatch: dispatch,
        };

        systems.forEach(system => {
            const result = system(entitiesRef.current, args);
            if (result) entitiesRef.current = result;
        });

        touchEvents.current = [];
        setTick(t => t + 1);
    };

    const dispatchEvent = (event: any) => {
        touchEvents.current.push(event);
    };

    useGameLoop(update, running);

    const onLayout = (e: LayoutChangeEvent) => {
        const { width, height } = e.nativeEvent.layout;
        setScreen({ width, height });
    };

    return (
        <View
            style={styles.container}
            onLayout={onLayout}
            onTouchStart={(e) => dispatchEvent({ type: 'start', event: e.nativeEvent })}
            onTouchMove={(e) => dispatchEvent({ type: 'move', event: e.nativeEvent })}
            onTouchEnd={(e) => dispatchEvent({ type: 'press', event: e.nativeEvent })}
        >
            {screen.width > 0 && renderer(entitiesRef.current, screen)}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'transparent',
    },
});
