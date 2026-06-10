const SLOW_OBJECT_COLOR = "#22d3ee";
const SLOW_OBJECT_DARK_COLOR = "#0e7490";

class SlowObject extends GameObject {
    constructor(context, x, y, size, speed) {
        super(context, x, y, size, size, 0, speed);
    }

    update(secondsPassed) {
        super.update(secondsPassed);
    }

    draw() {
        let centerX = this.x + this.width / 2;
        let centerY = this.y + this.height / 2;
        let radius = this.width / 2;

        this.context.fillStyle = SLOW_OBJECT_COLOR;
        this.context.beginPath();
        this.context.arc(centerX, centerY, radius, 0, Math.PI * 2);
        this.context.fill();

        this.context.strokeStyle = SLOW_OBJECT_DARK_COLOR;
        this.context.lineWidth = 4;
        this.context.beginPath();
        this.context.arc(centerX, centerY, radius * 0.65, 0, Math.PI * 2);
        this.context.stroke();

        this.context.beginPath();
        this.context.moveTo(centerX, centerY);
        this.context.lineTo(centerX, centerY - radius * 0.42);
        this.context.moveTo(centerX, centerY);
        this.context.lineTo(centerX + radius * 0.34, centerY + radius * 0.2);
        this.context.stroke();
    }

    isOffScreen(boardHeight) {
        return this.y > boardHeight;
    }
}
