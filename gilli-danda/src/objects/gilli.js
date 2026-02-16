import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Gilli {
    constructor(scene, physicsWorld, position = { x: 0, y: 1, z: 0 }) {
        this.scene = scene;
        this.physicsWorld = physicsWorld;
        this.position = position;

        // Dimensions from reference
        this.length = 0.07; // Main cylinder length (total 11cm - tapers)
        this.radius = 0.0125; // 2.5cm width -> 1.25cm radius
        this.taperLength = 0.02; // 2cm taper at each end -> Total length = 7 + 2 + 2 = 11cm

        this.mesh = this.createVisuals();
        this.body = this.createPhysics();

        this.scene.add(this.mesh);
        this.physicsWorld.world.addBody(this.body);
    }

    createVisuals() {
        const group = new THREE.Group();

        // Materials
        const woodMat = new THREE.MeshStandardMaterial({ color: 0xF5DEB3, roughness: 0.6 }); // Cream/Wood
        const redMat = new THREE.MeshStandardMaterial({ color: 0xD32F2F, roughness: 0.4 });
        const greenMat = new THREE.MeshStandardMaterial({ color: 0x388E3C, roughness: 0.4 });

        // Center Segment (Wood/Striped)
        const cylinderGeo = new THREE.CylinderGeometry(this.radius, this.radius, this.length, 16);
        const cylinder = new THREE.Mesh(cylinderGeo, redMat); // Main body red based on image
        group.add(cylinder);

        // Decor bands on cylinder?
        // Let's keep it simple: Red body, Green/Wood tapered ends.

        // Top Cone (Taper) - Painted Green with stripes
        const coneGeo = new THREE.ConeGeometry(this.radius, this.taperLength, 16);
        const topCone = new THREE.Mesh(coneGeo, greenMat);
        topCone.position.y = this.length / 2 + this.taperLength / 2;
        group.add(topCone);

        // Bottom Cone (Taper) - Painted Green/Red
        const bottomCone = new THREE.Mesh(coneGeo, greenMat);
        bottomCone.position.y = -(this.length / 2 + this.taperLength / 2);
        bottomCone.rotation.z = Math.PI;
        group.add(bottomCone);

        group.position.set(this.position.x, this.position.y, this.position.z);
        group.castShadow = true;
        return group;
    }

    createPhysics() {
        const shape = new CANNON.Cylinder(this.radius, this.radius, this.length + 2 * this.taperLength, 16);
        // Cannon cylinder is Z-aligned? No, it's Y-aligned by default logic usually, but let's check docs or experiment. 
        // Cannon.Cylinder is actually different from Three.Cylinder.
        // Three.Cylinder is Y-aligned. Cannon.Cylinder is... well, let's assume Y aligned for now.

        // Actually, simpler approximation for physics: A single cylinder or capsule.
        // The tapered ends are important for the "flip" mechanic.
        // Let's use a cylinder shape but maybe composed of multiple shapes if needed for tapering.
        // For now, simple cylinder body interacting with the ground.

        const body = new CANNON.Body({
            mass: 0.1, // 100g
            position: new CANNON.Vec3(this.position.x, this.position.y, this.position.z),
            shape: shape
        });

        // Cannon cylinders need rotation to match Three cylinders if we are not careful
        // Cannon.Cylinder arguments are radiusTop, radiusBottom, height, numSegments

        // Add damping to simulate air resistance
        body.linearDamping = 0.1;
        body.angularDamping = 0.1;

        return body;
    }

    update() {
        // Sync visual mesh with physics body
        this.mesh.position.copy(this.body.position);
        this.mesh.quaternion.copy(this.body.quaternion);
    }

    hit(point, impulse) {
        // Apply impulse at value (world point)
        const worldPoint = new CANNON.Vec3(point.x, point.y, point.z);
        const impulseVec = new CANNON.Vec3(impulse.x, impulse.y, impulse.z);
        this.body.applyImpulse(impulseVec, worldPoint);
    }
}
