import * as THREE from 'three';

export class InputManager {
    constructor(scene, camera, canvas) {
        this.scene = scene;
        this.camera = camera;
        this.canvas = canvas;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.callbacks = {};

        this.initEvents();
    }

    initEvents() {
        window.addEventListener('click', (event) => {
            this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

            this.raycaster.setFromCamera(this.mouse, this.camera);

            if (this.callbacks['click']) {
                this.callbacks['click'](this.raycaster);
            }
        });
    }

    on(event, callback) {
        this.callbacks[event] = callback;
    }
}
