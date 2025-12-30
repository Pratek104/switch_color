import { COLORS } from '../constants/game';

interface Point { x: number; y: number }

// --- COLOR MATH ---

export const getCircleColorAtAngle = (angleDeg: number): string => {
    // Normalize angle to 0-360
    let a = angleDeg % 360;
    if (a < 0) a += 360;

    // Segment 1 (Top / Red): 315 to 45
    // Segment 2 (Right / Blue): 45 to 135
    // Segment 3 (Bottom / Yellow): 135 to 225
    // Segment 4 (Left / Purple): 225 to 315

    if (a >= 315 || a < 45) return COLORS.RED;
    if (a >= 45 && a < 135) return COLORS.BLUE;
    if (a >= 135 && a < 225) return COLORS.YELLOW;
    return COLORS.PURPLE;
};

// Check Collision for a Ring Obstacle
export const checkRingCollision = (
    player: { position: Point, radius: number, color: string },
    obstacle: { position: Point, radius: number, rotation: number }
): boolean => {
    const dx = player.position.x - obstacle.position.x;
    const dy = player.position.y - obstacle.position.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    const RING_THICKNESS = 20;
    const outerRadius = obstacle.radius;
    const innerRadius = obstacle.radius - RING_THICKNESS;

    // Check collision with the Ring Band
    const touchingBand = (dist + player.radius > innerRadius) && (dist - player.radius < outerRadius);

    if (touchingBand) {
        let angleRad = Math.atan2(dy, dx);
        let angleDeg = angleRad * (180 / Math.PI);

        // Convert to visual angle (0=Up)
        let visualAngle = angleDeg + 90;

        // Subtract Obstacle Rotation
        let relativeAngle = visualAngle - obstacle.rotation;

        const colorHit = getCircleColorAtAngle(relativeAngle);

        if (colorHit !== player.color) {
            return true; // COLLISION (Game Over)
        }
    }

    return false;
};

// Helper: Rotate point (x,y) around origin (0,0) by angle in degrees
const rotatePoint = (x: number, y: number, angleDeg: number) => {
    const rad = angleDeg * (Math.PI / 180);
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    return {
        x: x * cos - y * sin,
        y: x * sin + y * cos
    };
};

// Check Collision for a Cross/Line Obstacle
export const checkCrossOrLineCollision = (
    player: { position: Point, radius: number, color: string },
    obstacle: { position: Point, radius: number, rotation: number, type: 'Cross' | 'Line' }
): boolean => {
    // 1. Transform Player Position -> Local Space relative to Obstacle Center
    const dx = player.position.x - obstacle.position.x;
    const dy = player.position.y - obstacle.position.y;

    // Rotate BACKWARDS by obstacle.rotation to align the obstacle axes with logic X/Y
    const localP = rotatePoint(dx, dy, -obstacle.rotation);

    // Now obstacle is axis-aligned. Center is (0,0).
    const THICKNESS = 20;
    const SIZE = obstacle.radius * 2;
    const HALF_SIZE = obstacle.radius;

    const hitTestRect = (px: number, py: number, w: number, h: number) => {
        const pr = player.radius * 0.8;
        return (
            px > -w / 2 - pr && px < w / 2 + pr &&
            py > -h / 2 - pr && py < h / 2 + pr
        );
    };

    // 1. Horizontal Bar Check (Red/Blue) [Used by Cross]
    if (obstacle.type === 'Cross') {
        if (hitTestRect(localP.x, localP.y, SIZE, THICKNESS)) {
            // Hit Horizontal Bar
            // Left=Red, Right=Blue
            const segmentColor = localP.x < 0 ? COLORS.RED : COLORS.BLUE;
            if (segmentColor !== player.color) return true;
        }

        // 2. Vertical Bar Check (Yellow/Purple) [Used by Cross]
        if (hitTestRect(localP.x, localP.y, THICKNESS, SIZE)) {
            // Hit Vertical Bar
            // Top=Yellow, Bottom=Purple (Since Y+ is down, Y<0 is Top)
            const segmentColor = localP.y < 0 ? COLORS.YELLOW : COLORS.PURPLE;
            if (segmentColor !== player.color) return true;
        }
    }

    // 2. Line Collision (Single Bar with 4 colors)
    if (obstacle.type === 'Line') {
        if (hitTestRect(localP.x, localP.y, SIZE, THICKNESS)) {
            // Map local X to segments
            const xStart = -HALF_SIZE;
            const segCount = obstacle.radius > 500 ? 16 : 4;
            const segWidth = SIZE / segCount;

            const relativeX = localP.x - xStart;
            // Support repeating 4-color pattern for wider lines
            const index = Math.floor(relativeX / segWidth);
            const lineColors = [COLORS.RED, COLORS.BLUE, COLORS.YELLOW, COLORS.PURPLE];

            // Use modulo 4 to support any number of repeated segments
            const hitColor = lineColors[((index % 4) + 4) % 4];

            if (hitColor !== player.color) return true;
        }
    }

    return false;
};

// Check Collision for a Square Obstacle
// Logic: Rotate Player to match Square's local axis.
// Check collision with Top, Right, Bottom, Left bars.
export const checkSquareCollision = (
    player: { position: Point, radius: number, color: string },
    obstacle: { position: Point, radius: number, rotation: number }
): boolean => {
    // 1. Transform Player Position -> Local Space
    const dx = player.position.x - obstacle.position.x;
    const dy = player.position.y - obstacle.position.y;
    // Undo rotation
    const localP = rotatePoint(dx, dy, -obstacle.rotation);

    // Square definition:
    // Outer Size: radius * 2
    // Thickness: 20
    // It's a hollow box.
    const SIZE = obstacle.radius * 2;
    const DIST_TO_WALL = obstacle.radius; // Center to Outer Edge
    const THICKNESS = 20;

    // Bounds for walls (Center of wall rect relative to center of square):
    // Top Bar: CenterY = -DIST_TO_WALL + THICKNESS/2?
    // Let's rely on hitTestRect.

    const hitTestRect = (px: number, py: number, cx: number, cy: number, w: number, h: number) => {
        const pr = player.radius * 0.8;
        // Rect bounds: cx-w/2 to cx+w/2
        return (
            px > cx - w / 2 - pr && px < cx + w / 2 + pr &&
            py > cy - h / 2 - pr && py < cy + h / 2 + pr
        );
    };

    // Top Bar (Red): Width=SIZE, Height=THICKNESS. Center=(0, -DIST_TO_WALL + THICKNESS/2)
    // Actually border is usually INSIDE if box-sizing border-box (RN default).
    // So outer edge is at -DIST_TO_WALL.
    const topY = -DIST_TO_WALL + THICKNESS / 2;
    if (hitTestRect(localP.x, localP.y, 0, topY, SIZE, THICKNESS)) {
        if (player.color !== COLORS.RED) return true;
    }

    // Bottom Bar (Yellow): Center=(0, DIST_TO_WALL - THICKNESS/2)
    const botY = DIST_TO_WALL - THICKNESS / 2;
    if (hitTestRect(localP.x, localP.y, 0, botY, SIZE, THICKNESS)) {
        if (player.color !== COLORS.YELLOW) return true;
    }

    // Right Bar (Blue): Width=THICKNESS, Height=SIZE. Center=(DIST_TO_WALL - THICKNESS/2, 0)
    const rightX = DIST_TO_WALL - THICKNESS / 2;
    if (hitTestRect(localP.x, localP.y, rightX, 0, THICKNESS, SIZE)) {
        if (player.color !== COLORS.BLUE) return true;
    }

    // Left Bar (Purple): Center=(-DIST_TO_WALL + THICKNESS/2, 0)
    const leftX = -DIST_TO_WALL + THICKNESS / 2;
    if (hitTestRect(localP.x, localP.y, leftX, 0, THICKNESS, SIZE)) {
        if (player.color !== COLORS.PURPLE) return true;
    }

    return false;
};
