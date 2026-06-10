const HEART_COLOR = "#f43f5e";
const HEART_DARK_COLOR = "#be123c";

class HeartObject extends GameObject {
    constructor(context, x, y, size, speed) {
        super(context, x, y, size, size, 0, speed);
    }

    update(secondsPassed) {
        super.update(secondsPassed);
    }

    draw() {
        let centerX = this.x + this.width / 2;
        let centerY = this.y + this.height / 2;
        let size = this.width;

        this.context.fillStyle = HEART_COLOR;
        this.context.beginPath();
        this.context.moveTo(centerX, centerY + size * 0.32);
        this.context.bezierCurveTo(
            centerX - size * 0.5,
            centerY,
            centerX - size * 0.35,
            centerY - size * 0.42,
            centerX,
            centerY - size * 0.15
        );
        this.context.bezierCurveTo(
            centerX + size * 0.35,
            centerY - size * 0.42,
            centerX + size * 0.5,
            centerY,
            centerX,
            centerY + size * 0.32
        );
        this.context.fill();

        this.context.fillStyle = HEART_DARK_COLOR;
        this.context.beginPath();
        this.context.arc(centerX + size * 0.14, centerY - size * 0.12, size * 0.08, 0, Math.PI * 2);
        this.context.fill();
    }

    isOffScreen(boardHeight) {
        return this.y > boardHeight;
    }
}
