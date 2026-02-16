import './style.css';
import * as THREE from 'three';
import { PhysicsWorld } from './physics/world.js';
import { Gilli } from './objects/gilli.js';
import { Danda } from './objects/danda.js';
import { InputManager } from './game/input.js';
import { GameManager } from './game/manager.js';

class Game {
  constructor() {
    this.initThree();
    this.initPhysics();
    this.addObjects();
    this.initEvents();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  initThree() {
    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xFFD700); // Gold/Orange Sunset
    this.scene.fog = new THREE.Fog(0xFFD700, 10, 50); // Dusty fog

    // Camera
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 5, 10);
    this.camera.lookAt(0, 0, 0);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Softer shadows
    document.querySelector('#app').appendChild(this.renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffccaa, 0.6); // Warm ambient
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffaa00, 1.0); // Orange sun
    dirLight.position.set(-10, 10, -10); // Low angle
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    this.scene.add(dirLight);
  }

  initPhysics() {
    this.physicsWorld = new PhysicsWorld();
  }

  addObjects() {
    // Visual Ground
    const groundGeo = new THREE.PlaneGeometry(100, 100);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x8B4513, // SaddleBrown/Dirt
      roughness: 1,
      metalness: 0
    });
    this.ground = new THREE.Mesh(groundGeo, groundMat);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    // Gilli
    this.gilli = new Gilli(this.scene, this.physicsWorld, { x: 0, y: 0.1, z: 0 });

    // Danda
    this.danda = new Danda(this.scene, this.physicsWorld, { x: 0.5, y: 1, z: 0 });
  }

  initEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    this.inputManager = new InputManager(this.scene, this.camera, this.renderer.domElement);
    this.inputManager.on('click', (raycaster) => {
      if (!this.gilli) return;

      // Check if Gilli is clicked
      // We need to raycast against the visual mesh group
      // Since Gilli.mesh is a Group, we need to check its children
      const intersects = raycaster.intersectObjects(this.gilli.mesh.children, true);

      if (intersects.length > 0) {
        const point = intersects[0].point;
        console.log('Hit Gilli at', point);

        // Calculate impulse based on hit point relative to center
        // Simple mechanic: Hit end -> Pop up
        // We apply a downward force at the hit point?
        // Or just a fixed "pop up" force for now to test

        // For a flip, we want to hit the tapered end. 
        // Let's apply a force that pushes the point DOWN, which should lever the other end UP.
        // Magnitude of force
        const forceMagnitude = 5;
        const impulse = new THREE.Vector3(0, -forceMagnitude, 0); // Downward force

        // Add some noise or slight adjustment based on exact position

        this.gilli.hit(point, impulse);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        if (this.danda) this.danda.swing();
      }
    });

    // Simple UI
    const ui = document.createElement('div');
    ui.id = 'game-ui';
    ui.style.position = 'absolute';
    ui.style.top = '20px';
    ui.style.left = '50%';
    ui.style.transform = 'translateX(-50%)';
    ui.style.color = 'white';
    ui.style.fontSize = '24px';
    ui.style.fontFamily = 'sans-serif';
    ui.style.textShadow = '2px 2px 4px #000';
    ui.innerText = 'Ready! Click Gilli to Launch, Space to Strike!';
    document.body.appendChild(ui);

    this.gameManager = new GameManager(this.gilli, this.danda, ui);
  }

  animate(time) {
    requestAnimationFrame(this.animate);

    const dt = 1 / 60; // Fixed time step for now
    this.physicsWorld.update(dt);

    if (this.gilli) this.gilli.update();
    if (this.danda) this.danda.update();
    if (this.gameManager) this.gameManager.update();

    this.renderer.render(this.scene, this.camera);
  }
}

new Game();
