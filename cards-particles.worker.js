importScripts("https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js");

let particleSystem;
let particleScanner;

self.onmessage = function(e) {
    const { type, particleCanvas, scannerCanvas, width, height, active } = e.data;

    if (type === "init") {
        particleSystem = new ParticleSystem(particleCanvas, width, height);
        particleScanner = new ParticleScanner(scannerCanvas, width, height);
    } else if (type === "setScanning") {
        if (particleScanner) {
            particleScanner.setScanningActive(active);
        }
    }
};

class ParticleSystem {
    constructor(canvas, width, height) {
        this.canvas = canvas;
        this.width = width;
        this.height = height;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.particles = null;
        this.particleCount = 400;

        this.init();
    }

    init() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.OrthographicCamera(-this.width / 2, this.width / 2, this.height / 2, -this.height / 2, 1, 1000);
        this.camera.position.z = 100;
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true });
        this.renderer.setSize(this.width, this.height);
        this.createParticles();
        this.animate();
    }

    createParticles() {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(this.particleCount * 3);
        const velocities = new Float32Array(this.particleCount * 3);
        const colors = new Float32Array(this.particleCount * 3);

        for (let i = 0; i < this.particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * this.width;
            positions[i * 3 + 1] = (Math.random() - 0.5) * this.height;
            positions[i * 3 + 2] = 0;

            velocities[i * 3] = (Math.random() - 0.5) * 0.5;
            velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
            velocities[i * 3 + 2] = 0;

            colors[i * 3] = 1;
            colors[i * 3 + 1] = 1;
            colors[i * 3 + 2] = 1;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 2,
            vertexColors: true,
            transparent: true,
            opacity: 0.7
        });

        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
    }

    animate() {
        const positions = this.particles.geometry.attributes.position.array;
        const velocities = this.particles.geometry.attributes.velocity.array;

        for (let i = 0; i < this.particleCount; i++) {
            positions[i * 3] += velocities[i * 3];
            positions[i * 3 + 1] += velocities[i * 3 + 1];

            if (positions[i * 3] > this.width / 2 || positions[i * 3] < -this.width / 2) {
                velocities[i * 3] *= -1;
            }
            if (positions[i * 3 + 1] > this.height / 2 || positions[i * 3 + 1] < -this.height / 2) {
                velocities[i * 3 + 1] *= -1;
            }
        }

        this.particles.geometry.attributes.position.needsUpdate = true;
        this.renderer.render(this.scene, this.camera);
        requestAnimationFrame(() => this.animate());
    }
}

class ParticleScanner {
    constructor(canvas, width, height) {
        this.canvas = canvas;
        this.ctx = this.canvas.getContext("2d");
        this.width = width;
        this.height = height;
        this.particles = [];
        this.scanningActive = false;
        this.init();
    }

    init() {
        this.animate();
    }

    setScanningActive(active) {
        this.scanningActive = active;
    }

    animate() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        if (this.scanningActive) {
            this.createParticle();
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= 0.01;

            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
            } else {
                this.drawParticle(p);
            }
        }

        requestAnimationFrame(() => this.animate());
    }

    createParticle() {
        const p = {
            x: this.width / 2,
            y: Math.random() * this.height,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            alpha: 1,
            color: `rgba(255, 255, 255, ${Math.random()})`
        };
        this.particles.push(p);
    }

    drawParticle(p) {
        this.ctx.globalAlpha = p.alpha;
        this.ctx.fillStyle = p.color;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        this.ctx.fill();
    }
}