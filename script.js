
/* ==========================================================
   NEBULA 3D CYBER CITY — COMPLETE INTERACTIVE ENGINE
   THREE.JS VERSION: 0.172.0

   FEATURES:
   1. Procedural 3D Cyber City
   2. Neon Skyscrapers & Windows
   3. Futuristic Highway
   4. Moving Road Traffic
   5. Flying Vehicles
   6. Holographic Billboards
   7. Neon Street Lights
   8. Cinematic Fog & Stars
   9. Scroll-Based Camera
   10. Mouse Interaction
   11. Interactive 3D Hero Photo
   12. Holographic Photo Parallax
   13. Responsive Rendering
   14. Mobile Performance Optimization
========================================================== */


/* ==========================================================
   1. CONFIGURATION
========================================================== */

// Device detect karna
const isMobile = window.matchMedia("(max-width: 768px)").matches;

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

// 3D performance settings
const CONFIG = {
    cityLength: 420,
    buildingRows: isMobile ? 14 : 22,
    roadWidth: 18,
    cameraTravel: 340,
    pixelRatio: isMobile ? 1.15 : 1.5,
    starCount: isMobile ? 650 : 1400,
    trafficCount: isMobile ? 5 : 9,
    flyingCount: isMobile ? 2 : 4
};


/* ==========================================================
   2. GLOBAL VARIABLES
========================================================== */

let THREE;

let scene;
let camera;
let renderer;
let clock;
let cameraTarget;

let animationFrameId = null;
let isRunning = false;

let scrollProgress = 0;
let currentScrollProgress = 0;

let mouseX = 0;
let mouseY = 0;
let currentMouseX = 0;
let currentMouseY = 0;

let trafficCars = [];
let flyingCars = [];
let cityObjects = [];

// Hero photo interaction variables
let heroVisual = null;
let heroPhotoInner = null;
let heroFloatingCards = [];

let heroMouseX = 0;
let heroMouseY = 0;

let currentHeroMouseX = 0;
let currentHeroMouseY = 0;

let heroInteractionEnabled = false;

// Main HTML elements
const canvas = document.getElementById("world-canvas");
const loader = document.getElementById("loader");


/* ==========================================================
   3. INITIALIZATION
========================================================== */

async function initializePortfolio() {

    try {

        // Three.js CDN se load karna
        THREE = await import("three");

        if (!canvas) {
            throw new Error("3D canvas not found in HTML.");
        }

        if (!window.WebGLRenderingContext) {
            throw new Error("WebGL is not supported.");
        }

        // Main 3D setup
        createScene();
        createCamera();
        createRenderer();

        // City environment
        createLighting();
        createStars();
        createRoad();
        createCity();

        // Extra city elements
        createStreetLights();
        createBillboards();

        // Vehicles
        createTraffic();
        createFlyingVehicles();

        // Website interactions
        setupNavigation();
        setupScrollTracking();
        setupMouseInteraction();
        setupHeroPhotoInteraction();
        setupResize();

        // Animation clock
        clock = new THREE.Clock();

        // Initial camera position
        updateScrollPosition(true);
        updateCamera(0);

        // First frame render
        renderer.render(scene, camera);

        // Loader hide karna
        hideLoader();

        // Animation start
        startAnimation();

        console.log("NEBULA CYBER CITY INITIALIZED");
        console.log("3D CITY: ONLINE");
        console.log("NEON BUILDINGS: ONLINE");
        console.log("HIGHWAY: ONLINE");
        console.log("TRAFFIC: ONLINE");
        console.log("FLYING VEHICLES: ONLINE");
        console.log("HERO PHOTO INTERACTION: ONLINE");

    } catch (error) {

        console.error("NEBULA INITIALIZATION ERROR:", error);

        hideLoader();

        // 3D fail hone par normal website visible rahegi
        document.body.classList.add("three-error");

    }

}


/* ==========================================================
   4. SCENE
========================================================== */

function createScene() {

    scene = new THREE.Scene();

    scene.background = new THREE.Color(0x030611);

    // Door ki buildings fog mein disappear hongi
    scene.fog = new THREE.FogExp2(
        0x050a19,
        0.0035
    );

}


/* ==========================================================
   5. CAMERA
========================================================== */

function createCamera() {

    camera = new THREE.PerspectiveCamera(
        isMobile ? 72 : 65,
        window.innerWidth / window.innerHeight,
        0.1,
        700
    );

    camera.position.set(0, 7, 18);

    camera.lookAt(0, 6, -60);

    // Camera target initialize karna
    cameraTarget = new THREE.Vector3();

}


/* ==========================================================
   6. WEBGL RENDERER
========================================================== */

function createRenderer() {

    renderer = new THREE.WebGLRenderer({

        canvas: canvas,

        antialias: !isMobile && window.devicePixelRatio <= 1.5,

        alpha: false,

        powerPreference: "high-performance"

    });

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(
            window.devicePixelRatio,
            CONFIG.pixelRatio
        )
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 1.25;

    // Performance ke liye real-time shadows off
    renderer.shadowMap.enabled = false;

}


/* ==========================================================
   7. LIGHTING
========================================================== */

function createLighting() {

    const ambientLight = new THREE.AmbientLight(
        0x536caa,
        1.7
    );

    scene.add(ambientLight);


    const moonLight = new THREE.DirectionalLight(
        0x82aaff,
        2.2
    );

    moonLight.position.set(-30, 70, 40);

    scene.add(moonLight);


    const purpleLight = new THREE.PointLight(
        0x802cff,
        45,
        150
    );

    purpleLight.position.set(-20, 25, -70);

    scene.add(purpleLight);


    const cyanLight = new THREE.PointLight(
        0x00cfff,
        40,
        150
    );

    cyanLight.position.set(22, 20, -130);

    scene.add(cyanLight);

}


/* ==========================================================
   8. MATERIAL HELPER
========================================================== */

function createMaterial(color, options = {}) {

    return new THREE.MeshStandardMaterial({

        color: color,

        roughness: options.roughness ?? 0.65,

        metalness: options.metalness ?? 0.5,

        emissive: options.emissive ?? 0x000000,

        emissiveIntensity: options.emissiveIntensity ?? 0

    });

}


/* ==========================================================
   9. STAR FIELD
========================================================== */

function createStars() {

    const starCount = CONFIG.starCount;

    const positions = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {

        const i3 = i * 3;

        positions[i3] =
            (Math.random() - 0.5) * 500;

        positions[i3 + 1] =
            Math.random() * 150 + 15;

        positions[i3 + 2] =
            -Math.random() * 480;

    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
    );

    const material = new THREE.PointsMaterial({

        color: 0x9edfff,

        size: 0.55,

        transparent: true,

        opacity: 0.75,

        sizeAttenuation: true

    });

    const stars = new THREE.Points(
        geometry,
        material
    );

    scene.add(stars);

    cityObjects.push(stars);

}


/* ==========================================================
   10. HIGHWAY
========================================================== */

function createRoad() {

    const roadGeometry = new THREE.PlaneGeometry(
        CONFIG.roadWidth,
        CONFIG.cityLength
    );

    const roadMaterial = createMaterial(
        0x101624,
        {
            roughness: 0.92,
            metalness: 0.25
        }
    );

    const road = new THREE.Mesh(
        roadGeometry,
        roadMaterial
    );

    road.rotation.x = -Math.PI / 2;

    road.position.set(
        0,
        -0.15,
        -CONFIG.cityLength / 2 + 10
    );

    scene.add(road);


    // Road ke dono taraf sidewalks
    const sidewalkGeometry = new THREE.BoxGeometry(
        3,
        0.5,
        CONFIG.cityLength
    );

    const sidewalkMaterial = createMaterial(
        0x17253a,
        {
            roughness: 0.8,
            metalness: 0.3
        }
    );

    for (const side of [-1, 1]) {

        const sidewalk = new THREE.Mesh(
            sidewalkGeometry,
            sidewalkMaterial
        );

        sidewalk.position.set(
            side * 10.5,
            0,
            -CONFIG.cityLength / 2 + 10
        );

        scene.add(sidewalk);

    }

    createRoadStrip(-0.12, 0x00dfff);
    createRoadStrip(0.12, 0x00dfff);

    createLaneMarkings();
    createRoadEdges();

}


function createRoadStrip(x, color) {

    const geometry = new THREE.BoxGeometry(
        0.055,
        0.035,
        CONFIG.cityLength
    );

    const material = new THREE.MeshBasicMaterial({
        color: color
    });

    const strip = new THREE.Mesh(
        geometry,
        material
    );

    strip.position.set(
        x,
        0.025,
        -CONFIG.cityLength / 2 + 10
    );

    scene.add(strip);

}


function createLaneMarkings() {

    const geometry = new THREE.BoxGeometry(
        0.08,
        0.035,
        5
    );

    const material = new THREE.MeshBasicMaterial({
        color: 0x8a9bb5
    });

    for (const x of [-4.5, 4.5]) {

        for (let z = 0; z < CONFIG.cityLength; z += 12) {

            const line = new THREE.Mesh(
                geometry,
                material
            );

            line.position.set(x, 0.04, -z);

            scene.add(line);

        }

    }

}


function createRoadEdges() {

    const geometry = new THREE.BoxGeometry(
        0.12,
        0.08,
        CONFIG.cityLength
    );

    const material = new THREE.MeshBasicMaterial({
        color: 0x00aaff
    });

    for (const x of [-9, 9]) {

        const edge = new THREE.Mesh(
            geometry,
            material
        );

        edge.position.set(
            x,
            0.12,
            -CONFIG.cityLength / 2 + 10
        );

        scene.add(edge);

    }

}


/* ==========================================================
   11. CYBER CITY BUILDINGS
========================================================== */

function createCity() {

    const buildingGeometry = new THREE.BoxGeometry(1, 1, 1);

    const buildingMaterial = createMaterial(
        0x111c34,
        {
            roughness: 0.7,
            metalness: 0.55
        }
    );

    const totalBuildings = CONFIG.buildingRows * 2;

    const buildings = new THREE.InstancedMesh(
        buildingGeometry,
        buildingMaterial,
        totalBuildings
    );

    buildings.instanceMatrix.setUsage(
        THREE.StaticDrawUsage
    );


    // Windows ko InstancedMesh se efficiently render karna
    const windowGeometry = new THREE.BoxGeometry(
        0.78,
        0.48,
        0.07
    );

    const windowMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff
    });

    const maxWindows = totalBuildings * 8 * 7;

    const windows = new THREE.InstancedMesh(
        windowGeometry,
        windowMaterial,
        maxWindows
    );

    windows.instanceMatrix.setUsage(
        THREE.StaticDrawUsage
    );

    const dummy = new THREE.Object3D();

    const windowColors = [
        new THREE.Color(0x00cfff),
        new THREE.Color(0x2488ff),
        new THREE.Color(0x9d4dff),
        new THREE.Color(0xffb45d),
        new THREE.Color(0x4df5ed)
    ];

    let buildingIndex = 0;
    let windowIndex = 0;


    // City ke dono taraf buildings
    for (let row = 0; row < CONFIG.buildingRows; row++) {

        for (const side of [-1, 1]) {

            const width = 7 + Math.random() * 6;
            const depth = 9 + Math.random() * 9;
            const height = 18 + Math.random() * 55;

            const x = side * (
                18 + width / 2 + Math.random() * 2
            );

            const z = -12 - row * 18;

            dummy.position.set(x, height / 2, z);

            dummy.scale.set(width, height, depth);

            dummy.rotation.set(0, 0, 0);

            dummy.updateMatrix();

            buildings.setMatrixAt(
                buildingIndex,
                dummy.matrix
            );

            const buildingColor =
                Math.random() > 0.5
                    ? 0x111c34
                    : 0x17213a;

            buildings.setColorAt(
                buildingIndex,
                new THREE.Color(buildingColor)
            );

            buildingIndex++;


            // Road-facing windows
            const facadeX =
                side === 1
                    ? x - width / 2 - 0.05
                    : x + width / 2 + 0.05;

            for (let floor = 0; floor < 8; floor++) {

                for (let column = 0; column < 7; column++) {

                    const windowY =
                        3 + floor * Math.min(
                            1.15,
                            (height - 4) / 8
                        );

                    const windowZ =
                        z - depth / 2 + 1.2 + column * 1.15;

                    dummy.position.set(
                        facadeX,
                        windowY,
                        windowZ
                    );

                    dummy.rotation.set(
                        0,
                        side === 1
                            ? Math.PI / 2
                            : -Math.PI / 2,
                        0
                    );

                    dummy.scale.set(1, 1, 1);

                    dummy.updateMatrix();

                    windows.setMatrixAt(
                        windowIndex,
                        dummy.matrix
                    );

                    const color = windowColors[
                        Math.floor(
                            Math.random() * windowColors.length
                        )
                    ];

                    windows.setColorAt(
                        windowIndex,
                        color
                    );

                    windowIndex++;

                }

            }

        }

    }

    windows.count = windowIndex;

    scene.add(buildings);
    scene.add(windows);

    createBuildingAccents();

}


/* ==========================================================
   12. ROOFTOP ACCENTS
========================================================== */

function createBuildingAccents() {

    const accentMaterial = new THREE.MeshBasicMaterial({
        color: 0x00dfff
    });

    const purpleMaterial = new THREE.MeshBasicMaterial({
        color: 0x9b4dff
    });

    for (let row = 0; row < CONFIG.buildingRows; row++) {

        for (const side of [-1, 1]) {

            const x = side * (21 + Math.random() * 7);

            const height = 18 + Math.random() * 55;

            const z = -12 - row * 18;

            const antenna = new THREE.Mesh(
                new THREE.BoxGeometry(0.13, 2.5, 0.13),
                accentMaterial
            );

            antenna.position.set(x, height + 1.2, z);

            scene.add(antenna);


            const marker = new THREE.Mesh(
                new THREE.BoxGeometry(1.5, 0.15, 1.5),
                purpleMaterial
            );

            marker.position.set(x, height + 0.2, z);

            scene.add(marker);

        }

    }

}


/* ==========================================================
   13. STREET LIGHTS
========================================================== */

function createStreetLights() {

    const poleMaterial = createMaterial(
        0x26374d,
        {
            metalness: 0.8,
            roughness: 0.4
        }
    );

    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0x00eaff
    });

    const poleGeometry = new THREE.CylinderGeometry(
        0.08,
        0.13,
        8,
        8
    );

    const lampGeometry = new THREE.BoxGeometry(
        1.2,
        0.12,
        0.35
    );

    for (let z = 0; z > -CONFIG.cityLength; z -= 22) {

        for (const side of [-1, 1]) {

            const x = side * 11.5;

            const pole = new THREE.Mesh(
                poleGeometry,
                poleMaterial
            );

            pole.position.set(x, 4, z);

            scene.add(pole);


            const lamp = new THREE.Mesh(
                lampGeometry,
                glowMaterial
            );

            lamp.position.set(x, 8, z);

            scene.add(lamp);

        }

    }

}


/* ==========================================================
   14. HOLOGRAPHIC BILLBOARDS
========================================================== */

function createBillboardTexture(title, subtitle, accent) {

    const canvasElement = document.createElement("canvas");

    canvasElement.width = 1024;
    canvasElement.height = 512;

    const context = canvasElement.getContext("2d");

    context.fillStyle = "#061326";

    context.fillRect(0, 0, 1024, 512);

    const gradient = context.createLinearGradient(
        0, 0, 1024, 512
    );

    gradient.addColorStop(0, "rgba(0,234,255,0.2)");
    gradient.addColorStop(1, "rgba(139,92,246,0.3)");

    context.fillStyle = gradient;

    context.fillRect(0, 0, 1024, 512);

    context.strokeStyle = accent;
    context.lineWidth = 8;

    context.strokeRect(20, 20, 984, 472);

    context.textAlign = "center";

    context.fillStyle = accent;
    context.font = "bold 100px Arial";

    context.fillText(title, 512, 230);

    context.fillStyle = "#ffffff";
    context.font = "35px Arial";

    context.fillText(subtitle, 512, 315);

    context.fillStyle = "#8caacb";
    context.font = "22px Arial";

    context.fillText(
        "DIGITAL WORLD / SYSTEM ONLINE",
        512,
        420
    );

    const texture = new THREE.CanvasTexture(canvasElement);

    texture.colorSpace = THREE.SRGBColorSpace;

    return texture;

}


function createBillboards() {

    const billboardData = [

        {
            title: "NEBULA",
            subtitle: "WELCOME TO THE FUTURE",
            accent: "#00eaff"
        },

        {
            title: "ALOK DEV",
            subtitle: "BUILDING DIGITAL WORLDS",
            accent: "#a855f7"
        },

        {
            title: "TECH CITY",
            subtitle: "INNOVATION NEVER STOPS",
            accent: "#00eaff"
        },

        {
            title: "NEXT GEN",
            subtitle: "EXPLORE THE UNKNOWN",
            accent: "#ff3cac"
        }

    ];

    billboardData.forEach((data, index) => {

        const side = index % 2 === 0 ? -1 : 1;

        const z = -45 - index * 78;

        const x = side * 15;

        const frame = new THREE.Mesh(
            new THREE.BoxGeometry(0.7, 9, 17),
            createMaterial(
                0x142844,
                {
                    metalness: 0.8,
                    roughness: 0.35
                }
            )
        );

        frame.position.set(x, 18, z);

        scene.add(frame);

        const texture = createBillboardTexture(
            data.title,
            data.subtitle,
            data.accent
        );

        const panel = new THREE.Mesh(
            new THREE.PlaneGeometry(15, 7),
            new THREE.MeshBasicMaterial({
                map: texture,
                side: THREE.DoubleSide
            })
        );

        panel.position.set(
            x + (side === -1 ? 0.4 : -0.4),
            18,
            z
        );

        panel.rotation.y =
            side === -1
                ? Math.PI / 2
                : -Math.PI / 2;

        scene.add(panel);

    });

}


/* ==========================================================
   15. VEHICLE CREATION
========================================================== */

function createVehicle(color = 0x00dfff) {

    const vehicle = new THREE.Group();

    const bodyMaterial = new THREE.MeshStandardMaterial({

        color: color,

        metalness: 0.8,

        roughness: 0.24,

        emissive: color,

        emissiveIntensity: 0.15

    });

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.65, 5),
        bodyMaterial
    );

    body.position.y = 0.55;

    vehicle.add(body);


    const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.8, 2.5),
        new THREE.MeshStandardMaterial({
            color: 0x152b48,
            metalness: 0.9,
            roughness: 0.15,
            emissive: 0x062d56,
            emissiveIntensity: 0.4
        })
    );

    cabin.position.set(0, 1.15, -0.15);

    vehicle.add(cabin);


    const headlightMaterial = new THREE.MeshBasicMaterial({
        color: 0x00eaff
    });

    for (const x of [-0.85, 0.85]) {

        const headlight = new THREE.Mesh(
            new THREE.BoxGeometry(0.45, 0.13, 0.1),
            headlightMaterial
        );

        headlight.position.set(x, 0.65, -2.52);

        vehicle.add(headlight);

    }


    const rearMaterial = new THREE.MeshBasicMaterial({
        color: 0xff235c
    });

    for (const x of [-0.85, 0.85]) {

        const rearLight = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 0.12, 0.1),
            rearMaterial
        );

        rearLight.position.set(x, 0.65, 2.52);

        vehicle.add(rearLight);

    }

    return vehicle;

}


/* ==========================================================
   16. MOVING ROAD TRAFFIC
========================================================== */

function createTraffic() {

    const colors = [
        0x00dfff,
        0x9c55ff,
        0xff3c8e,
        0xffb347,
        0x47ffca,
        0x477bff
    ];

    for (let i = 0; i < CONFIG.trafficCount; i++) {

        const color = colors[i % colors.length];

        const car = createVehicle(color);

        const lane = i % 2 === 0 ? -4.5 : 4.5;

        const z = -15 - i * 36;

        car.position.set(lane, 0, z);

        if (i % 3 === 0) {
            car.rotation.y = Math.PI;
        }

        scene.add(car);

        trafficCars.push({

            object: car,

            speed: 9 + Math.random() * 8,

            direction: i % 3 === 0 ? 1 : -1,

            startZ: z

        });

    }

}


/* ==========================================================
   17. FLYING VEHICLES
========================================================== */

function createFlyingVehicles() {

    const colors = [
        0x00eaff,
        0xa855f7,
        0xff3cac
    ];

    for (let i = 0; i < CONFIG.flyingCount; i++) {

        const vehicle = createVehicle(
            colors[i % colors.length]
        );

        vehicle.scale.setScalar(0.72);

        vehicle.position.set(
            i % 2 === 0 ? -15 : 15,
            15 + Math.random() * 8,
            -40 - i * 80
        );

        scene.add(vehicle);

        flyingCars.push({

            object: vehicle,

            baseY: vehicle.position.y,

            speed: 4 + Math.random() * 3,

            direction: i % 2 === 0 ? 1 : -1,

            phase: Math.random() * Math.PI * 2

        });

    }

}


/* ==========================================================
   18. NAVIGATION
========================================================== */

function setupNavigation() {

    const menuButton = document.getElementById("menu-toggle");

    const navigation = document.getElementById("navigation");


    // Mobile navigation open / close
    if (menuButton && navigation) {

        menuButton.addEventListener("click", () => {

            navigation.classList.toggle("open");

            const isOpen = navigation.classList.contains("open");

            menuButton.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

        });

    }


    // Link click par mobile menu close
    document.querySelectorAll(".nav-link").forEach(link => {

        link.addEventListener("click", () => {

            navigation?.classList.remove("open");

            menuButton?.setAttribute(
                "aria-expanded",
                "false"
            );

        });

    });


    // Active section ke hisaab se nav highlight
    const sections = document.querySelectorAll(".scene-section");

    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver(

            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        const sectionId = entry.target.id;

                        document.querySelectorAll(".nav-link").forEach(link => {

                            link.classList.toggle(
                                "active",
                                link.getAttribute("href") === `#${sectionId}`
                            );

                        });

                    }

                });

            },

            {
                threshold: 0.35
            }

        );

        sections.forEach(section => {
            observer.observe(section);
        });

    }

}


/* ==========================================================
   19. SCROLL TRACKING
========================================================== */

function setupScrollTracking() {

    window.addEventListener(
        "scroll",
        updateScrollPosition,
        {
            passive: true
        }
    );

    updateScrollPosition(true);

}


function updateScrollPosition(immediate = false) {

    const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;

    scrollProgress = maxScroll > 0
        ? window.scrollY / maxScroll
        : 0;

    // Scroll value ko 0 se 1 ke beech rakhna
    scrollProgress = THREE.MathUtils.clamp(
        scrollProgress,
        0,
        1
    );

    const progressBar = document.getElementById("scroll-progress");

    if (progressBar) {

        progressBar.style.width =
            `${scrollProgress * 100}%`;

    }

    if (immediate) {

        currentScrollProgress = scrollProgress;

    }

}


/* ==========================================================
   20. GLOBAL MOUSE INTERACTION
========================================================== */

function setupMouseInteraction() {

    if (isMobile || reducedMotion) {
        return;
    }

    window.addEventListener(
        "mousemove",
        event => {

            mouseX =
                (event.clientX / window.innerWidth - 0.5) * 2;

            mouseY =
                (event.clientY / window.innerHeight - 0.5) * 2;

        },
        {
            passive: true
        }
    );

}


/* ==========================================================
   21. HERO PHOTO 3D INTERACTION
========================================================== */

function setupHeroPhotoInteraction() {

    // Home page ke photo elements find karna
    heroVisual = document.querySelector(".hero-visual");

    heroPhotoInner = document.querySelector(".hero-photo-inner");

    heroFloatingCards = document.querySelectorAll(
        ".hero-floating-card"
    );

    // HTML mein photo frame nahi mila to safely return
    if (!heroVisual || !heroPhotoInner) {

        console.warn("Hero photo elements not found.");

        return;

    }

    // Mobile aur reduced motion par interaction disable
    if (isMobile || reducedMotion) {

        heroInteractionEnabled = false;

        return;

    }

    heroInteractionEnabled = true;

    // Smooth 3D movement ke liye browser ko hint
    heroPhotoInner.style.willChange = "transform";

    heroFloatingCards.forEach(card => {

        card.style.willChange = "translate";

    });


    // Mouse photo ke upar move kare to target angle calculate
    heroVisual.addEventListener(
        "pointermove",
        event => {

            if (event.pointerType === "touch") {
                return;
            }

            const bounds = heroVisual.getBoundingClientRect();

            const centerX = bounds.left + bounds.width / 2;

            const centerY = bounds.top + bounds.height / 2;

            // Mouse position ko -1 se +1 range mein convert karna
            const normalizedX =
                (event.clientX - centerX) / (bounds.width / 2);

            const normalizedY =
                (event.clientY - centerY) / (bounds.height / 2);

            // Maximum rotation limited rakhi hai
            heroMouseX = THREE.MathUtils.clamp(
                normalizedX,
                -1,
                1
            );

            heroMouseY = THREE.MathUtils.clamp(
                normalizedY,
                -1,
                1
            );

        },
        {
            passive: true
        }
    );


    // Mouse photo area se bahar jaaye to normal position
    heroVisual.addEventListener(
        "pointerleave",
        () => {

            heroMouseX = 0;

            heroMouseY = 0;

        }
    );

}


/* ==========================================================
   22. HERO PHOTO ANIMATION UPDATE
========================================================== */

function updateHeroPhoto(delta) {

    if (!heroInteractionEnabled || !heroPhotoInner) {
        return;
    }

    // Target mouse position tak smoothly move karna
    currentHeroMouseX = THREE.MathUtils.damp(
        currentHeroMouseX,
        heroMouseX,
        5,
        delta
    );

    currentHeroMouseY = THREE.MathUtils.damp(
        currentHeroMouseY,
        heroMouseY,
        5,
        delta
    );


    // Photo ke liye 3D rotation
    const rotateY = currentHeroMouseX * 13;

    const rotateX = currentHeroMouseY * -11;

    const moveX = currentHeroMouseX * 7;

    const moveY = currentHeroMouseY * 7;


    // Inner image ko rotate karna.
    // Outer frame ki CSS floating animation disturb nahi hogi.
    heroPhotoInner.style.transform = `
        perspective(900px)
        rotateX(${rotateX}deg)
        rotateY(${rotateY}deg)
        translate3d(${moveX}px, ${moveY}px, 12px)
    `;


    // Floating information cards ko alag depth movement dena.
    // CSS translate property use kar rahe hain taaki cardFloat
    // animation ke transform ke saath conflict na ho.
    heroFloatingCards.forEach((card, index) => {

        const direction = index === 0 ? -1 : 1;

        const cardX = currentHeroMouseX * 12 * direction;

        const cardY = currentHeroMouseY * 10 * direction;

        card.style.translate = `${cardX}px ${cardY}px`;

    });

}


/* ==========================================================
   23. CAMERA MOVEMENT
========================================================== */

function updateCamera(delta) {

    const targetProgress = scrollProgress;

    currentScrollProgress = THREE.MathUtils.damp(
        currentScrollProgress,
        targetProgress,
        reducedMotion ? 10 : 3.2,
        delta
    );

    const targetZ =
        18 - currentScrollProgress * CONFIG.cameraTravel;

    const targetX = mouseX * 1.5;

    const targetY =
        7 - currentScrollProgress * 0.8;


    currentMouseX = THREE.MathUtils.damp(
        currentMouseX,
        targetX,
        2.5,
        delta
    );

    currentMouseY = THREE.MathUtils.damp(
        currentMouseY,
        mouseY * 0.7,
        2.5,
        delta
    );


    camera.position.x = currentMouseX;

    camera.position.y = targetY + currentMouseY;

    camera.position.z = targetZ;


    cameraTarget.set(
        currentMouseX * 0.25,
        6.2,
        targetZ - 65
    );

    camera.lookAt(cameraTarget);

}


/* ==========================================================
   24. TRAFFIC ANIMATION
========================================================== */

function updateTraffic(delta, elapsedTime) {

    trafficCars.forEach(car => {

        car.object.position.z +=
            car.speed * car.direction * delta;

        // City ke end par car ko dobara spawn karna
        if (car.object.position.z < -CONFIG.cityLength) {

            car.object.position.z = 10;

        }

        if (car.object.position.z > 20) {

            car.object.position.z = -CONFIG.cityLength;

        }

        // Subtle suspension animation
        car.object.position.y =
            Math.sin(elapsedTime * 2 + car.startZ) * 0.035;

    });

}


/* ==========================================================
   25. FLYING VEHICLE ANIMATION
========================================================== */

function updateFlyingCars(delta, elapsedTime) {

    flyingCars.forEach((car, index) => {

        const vehicle = car.object;

        vehicle.position.x +=
            car.speed * car.direction * delta;

        // City boundary par direction reverse
        if (vehicle.position.x > 25) {
            car.direction = -1;
        }

        if (vehicle.position.x < -25) {
            car.direction = 1;
        }

        // Hover animation
        vehicle.position.y =
            car.baseY +
            Math.sin(elapsedTime * 1.5 + car.phase) * 0.6;

        // Flying vehicle tilt
        vehicle.rotation.z =
            Math.sin(elapsedTime + index) * 0.035;

    });

}


/* ==========================================================
   26. RESPONSIVE RESIZE
========================================================== */

function setupResize() {

    window.addEventListener(
        "resize",
        () => {

            if (!camera || !renderer) {
                return;
            }

            camera.aspect =
                window.innerWidth / window.innerHeight;

            camera.updateProjectionMatrix();

            renderer.setSize(
                window.innerWidth,
                window.innerHeight
            );

            renderer.setPixelRatio(
                Math.min(
                    window.devicePixelRatio,
                    CONFIG.pixelRatio
                )
            );

        },
        {
            passive: true
        }
    );

}


/* ==========================================================
   27. MAIN ANIMATION LOOP
========================================================== */

function animate() {

    if (!isRunning) {
        return;
    }

    animationFrameId = requestAnimationFrame(animate);

    const delta = Math.min(
        clock.getDelta(),
        0.05
    );

    const elapsedTime = clock.elapsedTime;

    // 3D camera update
    updateCamera(delta);

    // Road traffic update
    updateTraffic(delta, elapsedTime);

    // Flying vehicles update
    updateFlyingCars(delta, elapsedTime);

    // Home photo 3D interaction update
    updateHeroPhoto(delta);

    // Final 3D render
    renderer.render(scene, camera);

}


/* ==========================================================
   28. START / STOP ANIMATION
========================================================== */

function startAnimation() {

    if (isRunning || !renderer) {
        return;
    }

    isRunning = true;

    clock.start();

    animate();

}


function stopAnimation() {

    isRunning = false;

    if (animationFrameId !== null) {

        cancelAnimationFrame(animationFrameId);

        animationFrameId = null;

    }

}


// Tab hidden hone par GPU workload stop
document.addEventListener(
    "visibilitychange",
    () => {

        if (document.hidden) {

            stopAnimation();

        } else if (renderer) {

            startAnimation();

        }

    }
);


/* ==========================================================
   29. LOADER MANAGEMENT
========================================================== */

function hideLoader() {

    if (!loader) {
        return;
    }

    loader.classList.add("hide");

}


// Safety timeout: loader screen block nahi karega
window.setTimeout(() => {

    hideLoader();

}, 10000);


/* ==========================================================
   30. START APPLICATION
========================================================== */

initializePortfolio();
