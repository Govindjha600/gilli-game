import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Danda {
    constructor(scene, physicsWorld, position = { x: 0, y: 1, z: 0 }) {
        this.scene = scene;
        this.physicsWorld = physicsWorld;
        this.position = position;

        // Dimensions from reference
        this.length = 0.435; // 43.5cm
        this.radius = 0.01016; // 2.032cm width / 2 = 1.016cm radius

        this.mesh = this.createVisuals();
        this.body = this.createPhysics();

        this.scene.add(this.mesh);
        this.physicsWorld.world.addBody(this.body);
    }

    createVisuals() {
        // Group for multi-colored stick
        const group = new THREE.Group();

        // Materials
        const greenMat = new THREE.MeshStandardMaterial({ color: 0x388E3C, roughness: 0.5 });
        const redMat = new THREE.MeshStandardMaterial({ color: 0xD32F2F, roughness: 0.5 });
        const blueMat = new THREE.MeshStandardMaterial({ color: 0x1976D2, roughness: 0.5 });
        const yellowMat = new THREE.MeshStandardMaterial({ color: 0xFBC02D, roughness: 0.5 });

        const segmentGeo = (len) => new THREE.CylinderGeometry(this.radius, this.radius, len, 16);

        // Construct from Top to Bottom (0 to -Length?) or Centered?
        // Centered is easier for physics sync. Total length 0.435.
        // Sections: Green (Top), Ring, Red (Middle), Ring, Blue (Handle).

        const totalLen = this.length;
        // Arbitrary split based on image visual ratio:
        // Top (Green): 20%
        // Middle (Red): 50%
        // Bottom (Blue): 30%

        const topLen = totalLen * 0.25;
        const midLen = totalLen * 0.45;
        const botLen = totalLen * 0.30;

        // Offsets
        let currentY = totalLen / 2; // Start at top

        // Top Green Segment
        const topMesh = new THREE.Mesh(segmentGeo(topLen), greenMat);
        topMesh.position.y = currentY - topLen / 2;
        group.add(topMesh);
        currentY -= topLen;

        // Yellow Band
        const bandLen = 0.01;
        const band1 = new THREE.Mesh(segmentGeo(bandLen), yellowMat);
        band1.position.y = currentY;
        // Overlap slightly to avoid gaps? Or just place.
        group.add(band1);

        // Middle Red Segment
        const midMesh = new THREE.Mesh(segmentGeo(midLen), redMat);
        midMesh.position.y = currentY - midLen / 2;
        group.add(midMesh);
        currentY -= midLen;

        // Yellow Band
        const band2 = new THREE.Mesh(segmentGeo(bandLen), yellowMat);
        band2.position.y = currentY;
        group.add(band2);

        // Bottom Blue Segment
        const botMesh = new THREE.Mesh(segmentGeo(botLen), blueMat);
        botMesh.position.y = currentY - botLen / 2;
        group.add(botMesh);

        group.position.set(this.position.x, this.position.y, this.position.z);
        group.castShadow = true;

        return group;
    }

    createPhysics() {
        const shape = new CANNON.Cylinder(this.radius, this.radius, this.length, 16);
        const body = new CANNON.Body({
            mass: 0, // Kinematic
            type: CANNON.Body.KINEMATIC,
            position: new CANNON.Vec3(this.position.x, this.position.y, this.position.z),
            shape: shape
        });
        return body;
    }

    swing() {
        if (this.isSwinging) return;
        this.isSwinging = true;
        this.swingStartTime = performance.now();

        // Initial swing setup
        // Rotate danda to start position? Or assume it's in hand.

        console.log("Swinging Danda!");
    }

    update() {
        if (this.isSwinging) {
            const now = performance.now();
            const duration = 200; // ms
            const progress = (now - this.swingStartTime) / duration;

            if (progress >= 1) {
                this.isSwinging = false;
                // Reset velocities
                this.body.velocity.set(0, 0, 0);
                this.body.angularVelocity.set(0, 0, 0);
            } else {
                // Simple swing: Rotate around X axis (chopping motion) or Y (batting)?
                // Let's do a horizontal swing around Y-ish axis centered at hand.
                // Actually, let's spin it around its center for now to test collision.

                // Set high angular velocity to simulate impact
                this.body.angularVelocity.set(20, 0, 0); // Spin around X

                // We also need to update the quaternion for visual sync, 
                // but since it's kinematic, does physics engine update quaternion from angularVelocity?
                // No, for Kinematic bodies, you usually set position/quaternion.

                // Strategy: Animate Quaternion, calculate Velocity from it?
                // Or set Velocity, let Physics move it? (Works for Dynamic, not sure for Kinematic without flags)

                // Cannon-es Kinematic bodies need explicit movement.
                // Let's just rotate the body manually.
                const angle = Math.PI * 2 * progress; // Full spin?
                // Rotate around X
                // this.body.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), angle);

                // Check if we can impart force.
                // Kinematic bodies colliding with Dynamic bodies DO impart force based on their velocity.
                // So we MUST set velocity/angularVelocity.
                this.body.angularVelocity.set(40, 0, 0); // Very fast spin

                // Also update visual immediately to match what physics *should* be doing?
                // Actually, if we set angularVelocity, we should step the physics.
                // But for pure Kinematic control, we set the position/rotation explicitly.
                // And we set velocity properties ONLY for the collision solver to know how hard it hit.

                // So:
                // 1. Move Body (change quaternion)
                // 2. Set Velocity (match the movement)

                // Let's try just setting angularVelocity and seeing if it hits.
                // Wait, if I don't move the body, it won't hit anything unless the Gilli flies INTO it.
                // I need to move the Danda to intercept the Gilli.
                // Or I leave the Danda where it is and rely on the Gilli being near it?
                // Phase 2: "While the gilli is airborne... striker attempts to hit it".
                // Usually the player moves the Danda to the Gilli.

                // Creating a full VR-like swing is hard with just Spacebar.
                // Let's make the Danda do a fixed "Swing" animation at its current location.
                // The player has to launch the Gilli such that it falls near the Danda?
                // Or the Danda is large?

                // Let's just rotate the Danda 180 degrees around a pivot.
                const currentRot = this.body.quaternion;
                const addedRot = new CANNON.Quaternion();
                addedRot.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), 0.5); // fast rotation
                this.body.quaternion = currentRot.mult(addedRot);
                this.body.angularVelocity.set(50, 0, 0);
            }
        }

        this.mesh.position.copy(this.body.position);
        this.mesh.quaternion.copy(this.body.quaternion);
    }
}
