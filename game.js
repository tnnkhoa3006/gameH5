let canvas;
let gameWorld;

window.onload = () => {
    "use strict";

    canvas = document.getElementById("canvas");
    canvas.width = 800;
    canvas.height = 520;

    gameWorld = new Game(canvas);
    window.gameWorld = gameWorld;
    window.requestAnimationFrame((timeStamp) => gameWorld.gameLoop(timeStamp));
};

const BACKGROUND_COLOR = "#0f172a";
const FLOOR_COLOR = "#1e293b";
const CATCHER_WIDTH = 110;
const CATCHER_HEIGHT = 28;
const START_LIVES = 3;
const FALL_SPEED = 180;
const OBSTACLE_SPEED = 220;
const HEART_SPEED = 170;
const MAX_COMBO = 5;
const SLOW_OBJECT_SPEED = 165;
const SLOW_OBJECT_SPAWN_TIME = 12;
const SLOW_EFFECT_DURATION = 5;
const SLOW_EFFECT_SCALE = 0.45;

class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.context = canvas.getContext("2d");
        this.width = canvas.width;
        this.height = canvas.height;
        this.ui = new GameUI(canvas);

        this.score = 0;
        this.combo = 0;
        this.lives = START_LIVES;
        this.run = false;
        this.gameOver = false;
        this.oldTimeStamp = 0;
        this.spawnTimer = 0;
        this.spawnTime = 1.1;
        this.slowObjectTimer = 0;
        this.slowEffectTimer = 0;

        this.fallingObjects = [];
        this.obstacles = [];
        this.hearts = [];
        this.slowObjects = [];

        this.createActors();
        this.listenForPlayerInput();
        this.draw();
        this.showStart();
    }

    createActors() {
        this.catcher = new Catcher(
            this.context,
            this.width / 2 - CATCHER_WIDTH / 2,
            this.height - 64,
            CATCHER_WIDTH,
            CATCHER_HEIGHT
        );
    }

    listenForPlayerInput() {
        window.addEventListener("keydown", (event) => {
            if (event.code === "ArrowLeft") {
                this.catcher.moveLeft = true;
            } else if (event.code === "ArrowRight") {
                this.catcher.moveRight = true;
            }
        });

        window.addEventListener("keyup", (event) => {
            if (event.code === "ArrowLeft") {
                this.catcher.moveLeft = false;
            } else if (event.code === "ArrowRight") {
                this.catcher.moveRight = false;
            }
        });

        this.canvas.addEventListener("mousemove", (event) => {
            if (!this.run || this.gameOver) {
                return;
            }

            this.catcher.moveToCenter(this.canvasX(event.clientX), this.width);
        });

        this.canvas.addEventListener("touchmove", (event) => {
            if (!this.run || this.gameOver) {
                return;
            }

            let touch = event.targetTouches[0];
            this.catcher.moveToCenter(this.canvasX(touch.clientX), this.width);
        });
    }

    gameLoop(timeStamp) {
        let secondsPassed = (timeStamp - this.oldTimeStamp) / 1000 || 0;
        secondsPassed = Math.min(secondsPassed, 0.05);
        this.oldTimeStamp = timeStamp;

        if (this.run) {
            this.update(secondsPassed);
        }

        this.draw();
        window.requestAnimationFrame((nextTimeStamp) => this.gameLoop(nextTimeStamp));
    }

    update(secondsPassed) {
        this.spawnTime = Math.max(0.36, 1.1 - this.score * 0.02);
        this.catcher.update(secondsPassed, this.width);

        // TODO: Spawn falling objects and obstacles.
        // Hint: call this.spawnItems(secondsPassed).
        this.spawnItems(secondsPassed);
        // TODO: Update falling objects and obstacles.
        // Hint: loop over this.fallingObjects and this.obstacles.
        if (this.slowEffectTimer > 0) {
            this.slowEffectTimer = Math.max(0, this.slowEffectTimer - secondsPassed);
        }

        let objectSecondsPassed = this.slowEffectTimer > 0 ? secondsPassed * SLOW_EFFECT_SCALE : secondsPassed;

        this.fallingObjects.forEach((fallingObject) => fallingObject.update(objectSecondsPassed));
        this.obstacles.forEach((obstacle) => obstacle.update(objectSecondsPassed));
        this.hearts.forEach((heart) => heart.update(objectSecondsPassed));
        this.slowObjects.forEach((slowObject) => slowObject.update(secondsPassed));
        // TODO: Check if catcher touches a falling object.
        // If yes, increase score and remove that object.
        this.fallingObjects = this.fallingObjects.filter((fallingObject) => {
            if (this.catcher.isTouching(fallingObject)) {
                this.combo = Math.min(this.combo + 1, MAX_COMBO);
                this.score += this.combo;
                return false;
            }
            return true;
        })

        // TODO: Check if catcher touches an obstacle.
        // If yes, lose a life and remove that obstacle.
        this.obstacles = this.obstacles.filter((obstacle) => {
            if (this.catcher.isTouching(obstacle)) {
                this.lives -= 1;
                this.combo = 0;
                return false;
            }
            return true;
        })

        this.hearts = this.hearts.filter((heart) => {
            if (this.catcher.isTouching(heart)) {
                this.lives = Math.min(this.lives + 1, 10);;
                return false;
            }
            return true;
        });

        this.slowObjects = this.slowObjects.filter((slowObject) => {
            if (this.catcher.isTouching(slowObject)) {
                this.slowEffectTimer = SLOW_EFFECT_DURATION;
                return false;
            }
            return true;
        });

        // TODO: Remove items that leave the screen.
        // If a falling object reaches the bottom, lose a life.
        this.fallingObjects = this.fallingObjects.filter((fallingObject) => {
            if (fallingObject.isOffScreen(this.height)) {
                this.lives -= 1;
                this.combo = 0;
                return false;
            }
            return true;
        });

        this.obstacles = this.obstacles.filter((obstacle) => {
            return !obstacle.isOffScreen(this.height);
        });

        this.hearts = this.hearts.filter((heart) => {
            return !heart.isOffScreen(this.height);
        });

        this.slowObjects = this.slowObjects.filter((slowObject) => {
            return !slowObject.isOffScreen(this.height);
        });
        // TODO: If lives is 0, set gameOver and show restart UI.
        if (this.lives <= 0) {
            this.showGameOver();
        }
    }

    spawnItems(secondsPassed) {
        let speedBonus = Math.min(this.score * 0.5, 480)
        this.spawnTimer += secondsPassed;
        this.slowObjectTimer += secondsPassed;

        if (this.slowObjectTimer >= SLOW_OBJECT_SPAWN_TIME) {
            this.slowObjectTimer = 0;

            if (Math.random() < 0.7) {
                let slowSpawn = this.getLaneCenterX();
                let size = 42;
                this.slowObjects.push(new SlowObject(this.context, slowSpawn.centerX - size / 2, -42, size, SLOW_OBJECT_SPEED));
            }
        }

        if (this.spawnTimer < this.spawnTime) {
            return;
        }

        this.spawnTimer = 0;

        // TODO: Randomly create either a FallingObject or an Obstacle.
        // Helpful values:
        let spawn = this.getLaneCenterX();
        let columnWidth = spawn.columnWidth;
        let centerX = spawn.centerX;
        let itemType = Math.random();

        if (itemType < 0.07) {
            let size = 55;
            this.hearts.push(new HeartObject(this.context, centerX - size / 2, -34, size, HEART_SPEED + speedBonus));
        } else if (itemType < 0.42) {
            let obstacleWidth = 44;
            this.obstacles.push(new Obstacle(this.context, centerX - obstacleWidth / 2, -36, obstacleWidth, 28, OBSTACLE_SPEED + speedBonus));
        } else {
            let size = columnWidth;
            this.fallingObjects.push(new FallingObject(this.context, centerX - size / 2, -32, size, FALL_SPEED + speedBonus));
        }
    }

    getLaneCenterX() {
        let columns = 19;
        let columnWidth = this.width / columns;
        let columnIndex = Math.floor(Math.random() * columns);

        return {
            columnWidth: columnWidth,
            centerX: columnIndex * columnWidth + columnWidth / 2
        };
    }

    start() {
        this.run = true;
        this.gameOver = false;
        this.oldTimeStamp = performance.now();
        this.ui.hideMessage();
    }

    restart() {
        this.score = 0;
        this.combo = 0;
        this.lives = START_LIVES;
        this.run = true;
        this.gameOver = false;
        this.spawnTimer = 0;
        this.slowObjectTimer = 0;
        this.slowEffectTimer = 0;
        this.fallingObjects = [];
        this.obstacles = [];
        this.hearts = [];
        this.slowObjects = [];
        this.createActors();
        this.oldTimeStamp = performance.now();
        this.ui.hideMessage();
    }

    showStart() {
        this.ui.showMessage("Catch Objects", "Start", () => this.start());
    }

    showGameOver() {
        this.run = false;
        this.gameOver = true;
        this.ui.showMessage("Game Over", "Restart", () => this.restart());
    }

    draw() {
        this.clear();
        this.drawBackground();
        this.fallingObjects.forEach((fallingObject) => fallingObject.draw());
        this.obstacles.forEach((obstacle) => obstacle.draw());
        this.hearts.forEach((heart) => heart.draw());
        this.slowObjects.forEach((slowObject) => slowObject.draw());
        this.catcher.draw();
        this.ui.updateGameInfo(this.score, this.lives, this.combo);
    }

    drawBackground() {
        this.context.fillStyle = BACKGROUND_COLOR;
        this.context.fillRect(0, 0, this.width, this.height);

        this.context.fillStyle = "rgba(125, 211, 252, 0.08)";
        for (let x = 0; x < this.width; x += 42) {
            this.context.fillRect(x, 0, 1, this.height);
        }

        this.context.fillStyle = FLOOR_COLOR;
        this.context.fillRect(0, this.height - 36, this.width, 36);
    }

    clear() {
        this.context.clearRect(0, 0, this.width, this.height);
    }

    canvasX(clientX) {
        let rect = this.canvas.getBoundingClientRect();
        let scaleX = this.canvas.width / rect.width;
        return (clientX - rect.left) * scaleX;
    }
}
