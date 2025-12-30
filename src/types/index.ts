export interface GameEntity {
    id: string;
    type: string;
    [key: string]: any;
}

export interface GameEngineSystem {
    (entities: { [key: string]: GameEntity }, args: any): { [key: string]: GameEntity };
}

export interface GameEngineProps {
    systems: GameEngineSystem[];
    entities: { [key: string]: GameEntity };
    running: boolean;
    children?: React.ReactNode;
    onEvent?: (e: any) => void;
}
