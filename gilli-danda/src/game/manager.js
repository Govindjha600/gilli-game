export class GameManager {
    constructor(gilli, danda, uiElement) {
        this.gilli = gilli;
        this.danda = danda;
        this.uiElement = uiElement;

        this.state = 'READY'; // READY, LAUNCHED, LANDED
        this.startPosition = { x: 0, y: 0, z: 0 }; // Pit position
        this.dandaLength = 0.6; // Meters

        this.score = 0;
        this.multiplier = 1;

        this.initCollisionListener();
    }

    initCollisionListener() {
        if (this.gilli && this.gilli.body) {
            this.gilli.body.addEventListener('collide', (e) => {
                // Check if collided with Danda
                if (this.danda && e.body === this.danda.body) {
                    console.log("Struck by Danda! Bonus Multiplier Activated!");
                    this.multiplier = 2;
                }
            });
        }
    }

    update() {
        if (!this.gilli || !this.gilli.body) return;

        const velocity = this.gilli.body.velocity.length();
        const height = this.gilli.body.position.y;

        if (this.state === 'READY') {
            // Check if Gilli has moved significantly
            if (velocity > 0.1 || height > 0.2) {
                this.state = 'AIRBORNE';
                console.log('State: AIRBORNE');
            }
        } else if (this.state === 'AIRBORNE') {
            // Check if Gilli has stopped
            if (velocity < 0.05 && height < 0.1) {
                // Wait a bit to confirm it's settled?
                // For now, assume stopped.
                this.state = 'LANDED';
                console.log('State: LANDED');
                this.calculateScore();
            }
        }
    }

    calculateScore() {
        const landingPos = this.gilli.body.position;
        const dx = landingPos.x - this.startPosition.x;
        const dz = landingPos.z - this.startPosition.z;
        const distance = Math.sqrt(dx * dx + dz * dz);

        const dandaLengths = distance / this.dandaLength;
        const points = Math.floor(dandaLengths) * this.multiplier;

        this.score += points;

        console.log(`Distance: ${distance.toFixed(2)}m`);
        console.log(`Danda Lengths: ${dandaLengths.toFixed(2)}`);
        console.log(`Multiplier: ${this.multiplier}`);
        console.log(`Points: ${points}`);

        this.updateUI(`Distance: ${Math.floor(dandaLengths)} Dandas x ${this.multiplier} = ${points} Points! Total: ${this.score}`);

        // Reset after delay
        setTimeout(() => this.reset(), 3000);
    }

    reset() {
        console.log('Resetting...');
        this.multiplier = 1;
        // Reset Gilli position
        this.gilli.body.position.set(0, 0.1, 0);
        this.gilli.body.velocity.set(0, 0, 0);
        this.gilli.body.angularVelocity.set(0, 0, 0);
        this.gilli.body.quaternion.set(0, 0, 0, 1);

        this.state = 'READY';
        this.updateUI('Ready! Click Gilli to Launch, Space to Strike!');
    }

    updateUI(text) {
        if (this.uiElement) {
            this.uiElement.innerText = text;
        }
    }
}
