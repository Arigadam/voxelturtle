// VoxelTurtle 3D - Main Application

// ============================================================================
// Three.js Scene Setup
// ============================================================================

let scene, camera, renderer, controls;
let gridHelper, axesHelper;
let voxels = [];
let turtleMesh;
let turtlePosition = { x: 0, y: 0, z: 0 };
let turtleRotation = { yaw: 0, pitch: 0 }; // yaw: horizontal, pitch: vertical
let penDown = true;
let currentColor = { r: 0, g: 245, b: 212 }; // Accent color

function initThreeJS() {
    const container = document.getElementById('canvas-container');
    const rect = container.getBoundingClientRect();

    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0e17);
    scene.fog = new THREE.Fog(0x0a0e17, 50, 150);

    // Camera
    camera = new THREE.PerspectiveCamera(60, rect.width / rect.height, 0.1, 1000);
    camera.position.set(25, 20, 25);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(rect.width, rect.height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Controls
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.target.set(0, 5, 0);
    controls.update();

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(20, 40, 20);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 100;
    directionalLight.shadow.camera.left = -30;
    directionalLight.shadow.camera.right = 30;
    directionalLight.shadow.camera.top = 30;
    directionalLight.shadow.camera.bottom = -30;
    scene.add(directionalLight);

    // Add subtle point lights for ambiance
    const pointLight1 = new THREE.PointLight(0x00f5d4, 0.3, 50);
    pointLight1.position.set(-10, 15, -10);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x7b2cbf, 0.2, 50);
    pointLight2.position.set(10, 10, 10);
    scene.add(pointLight2);

    // Grid
    gridHelper = new THREE.GridHelper(60, 60, 0x2d3b4f, 0x1a2234);
    scene.add(gridHelper);

    // Axes
    axesHelper = new THREE.AxesHelper(15);
    scene.add(axesHelper);

    // Ground plane (for shadows)
    const groundGeometry = new THREE.PlaneGeometry(100, 100);
    const groundMaterial = new THREE.ShadowMaterial({ opacity: 0.3 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Create turtle
    createTurtle();

    // Handle resize
    window.addEventListener('resize', onWindowResize);

    // Start render loop
    animate();
}

function createTurtle() {
    const group = new THREE.Group();

    // Body - voxel-style cube
    const bodyGeo = new THREE.BoxGeometry(1.2, 0.6, 1.5);
    const bodyMat = new THREE.MeshPhongMaterial({ 
        color: 0x00f5d4,
        emissive: 0x00f5d4,
        emissiveIntensity: 0.2
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.castShadow = true;
    group.add(body);

    // Head
    const headGeo = new THREE.BoxGeometry(0.5, 0.4, 0.5);
    const head = new THREE.Mesh(headGeo, bodyMat);
    head.position.set(0, 0.1, 0.9);
    head.castShadow = true;
    group.add(head);

    // Direction indicator (arrow)
    const arrowGeo = new THREE.ConeGeometry(0.2, 0.5, 4);
    const arrowMat = new THREE.MeshPhongMaterial({ 
        color: 0xff6b6b,
        emissive: 0xff6b6b,
        emissiveIntensity: 0.3
    });
    const arrow = new THREE.Mesh(arrowGeo, arrowMat);
    arrow.rotation.x = Math.PI / 2;
    arrow.position.set(0, 0.1, 1.4);
    group.add(arrow);

    // Legs
    const legGeo = new THREE.BoxGeometry(0.3, 0.2, 0.4);
    const legPositions = [
        { x: -0.5, z: 0.4 },
        { x: 0.5, z: 0.4 },
        { x: -0.5, z: -0.4 },
        { x: 0.5, z: -0.4 }
    ];
    legPositions.forEach(pos => {
        const leg = new THREE.Mesh(legGeo, bodyMat);
        leg.position.set(pos.x, -0.3, pos.z);
        leg.castShadow = true;
        group.add(leg);
    });

    group.position.set(0, 0.5, 0);
    turtleMesh = group;
    scene.add(turtleMesh);
}

function onWindowResize() {
    const container = document.getElementById('canvas-container');
    const rect = container.getBoundingClientRect();
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
    renderer.setSize(rect.width, rect.height);
}

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

// ============================================================================
// Voxel Management
// ============================================================================

function createVoxel(x, y, z, color) {
    const geometry = new THREE.BoxGeometry(0.95, 0.95, 0.95);
    const material = new THREE.MeshPhongMaterial({
        color: new THREE.Color(`rgb(${color.r}, ${color.g}, ${color.b})`),
        emissive: new THREE.Color(`rgb(${Math.floor(color.r/4)}, ${Math.floor(color.g/4)}, ${Math.floor(color.b/4)})`),
    });
    
    const voxel = new THREE.Mesh(geometry, material);
    voxel.position.set(x, y + 0.5, z);
    voxel.castShadow = true;
    voxel.receiveShadow = true;
    
    scene.add(voxel);
    voxels.push(voxel);
    
    return voxel;
}

function clearVoxels() {
    voxels.forEach(voxel => scene.remove(voxel));
    voxels = [];
}

function resetTurtle() {
    turtlePosition = { x: 0, y: 0, z: 0 };
    turtleRotation = { yaw: 0, pitch: 0 };
    penDown = true;
    currentColor = { r: 0, g: 245, b: 212 };
    updateTurtleMesh();
    updateTurtleInfo();
}

function updateTurtleMesh() {
    if (turtleMesh) {
        turtleMesh.position.set(
            turtlePosition.x,
            turtlePosition.y + 0.5,
            turtlePosition.z
        );
        turtleMesh.rotation.y = -turtleRotation.yaw * Math.PI / 180;
        turtleMesh.rotation.x = turtleRotation.pitch * Math.PI / 180;
    }
}

function updateTurtleInfo() {
    const posEl = document.getElementById('turtle-pos');
    const dirEl = document.getElementById('turtle-dir');
    
    posEl.textContent = `Позиция: (${turtlePosition.x.toFixed(1)}, ${turtlePosition.y.toFixed(1)}, ${turtlePosition.z.toFixed(1)})`;
    
    const yaw = ((turtleRotation.yaw % 360) + 360) % 360;
    let direction = 'вперёд';
    if (yaw > 315 || yaw <= 45) direction = 'вперёд (+Z)';
    else if (yaw > 45 && yaw <= 135) direction = 'вправо (+X)';
    else if (yaw > 135 && yaw <= 225) direction = 'назад (-Z)';
    else direction = 'влево (-X)';
    
    dirEl.textContent = `Направление: ${direction}`;
}

// ============================================================================
// Turtle Commands (called from Python)
// ============================================================================

window.turtleCommands = {
    forward: function(steps) {
        const radYaw = turtleRotation.yaw * Math.PI / 180;
        const radPitch = turtleRotation.pitch * Math.PI / 180;
        
        const dx = Math.sin(radYaw) * Math.cos(radPitch);
        const dy = Math.sin(radPitch);
        const dz = Math.cos(radYaw) * Math.cos(radPitch);
        
        for (let i = 0; i < steps; i++) {
            if (penDown) {
                createVoxel(
                    Math.round(turtlePosition.x),
                    Math.round(turtlePosition.y),
                    Math.round(turtlePosition.z),
                    { ...currentColor }
                );
            }
            turtlePosition.x += dx;
            turtlePosition.y += dy;
            turtlePosition.z += dz;
        }
        
        updateTurtleMesh();
        updateTurtleInfo();
    },
    
    backward: function(steps) {
        const radYaw = turtleRotation.yaw * Math.PI / 180;
        const radPitch = turtleRotation.pitch * Math.PI / 180;
        
        const dx = -Math.sin(radYaw) * Math.cos(radPitch);
        const dy = -Math.sin(radPitch);
        const dz = -Math.cos(radYaw) * Math.cos(radPitch);
        
        for (let i = 0; i < steps; i++) {
            if (penDown) {
                createVoxel(
                    Math.round(turtlePosition.x),
                    Math.round(turtlePosition.y),
                    Math.round(turtlePosition.z),
                    { ...currentColor }
                );
            }
            turtlePosition.x += dx;
            turtlePosition.y += dy;
            turtlePosition.z += dz;
        }
        
        updateTurtleMesh();
        updateTurtleInfo();
    },
    
    up: function(steps) {
        for (let i = 0; i < steps; i++) {
            if (penDown) {
                createVoxel(
                    Math.round(turtlePosition.x),
                    Math.round(turtlePosition.y),
                    Math.round(turtlePosition.z),
                    { ...currentColor }
                );
            }
            turtlePosition.y += 1;
        }
        
        updateTurtleMesh();
        updateTurtleInfo();
    },
    
    down: function(steps) {
        for (let i = 0; i < steps; i++) {
            if (penDown) {
                createVoxel(
                    Math.round(turtlePosition.x),
                    Math.round(turtlePosition.y),
                    Math.round(turtlePosition.z),
                    { ...currentColor }
                );
            }
            turtlePosition.y -= 1;
        }
        
        updateTurtleMesh();
        updateTurtleInfo();
    },
    
    left: function(angle) {
        turtleRotation.yaw -= angle;
        updateTurtleMesh();
        updateTurtleInfo();
    },
    
    right: function(angle) {
        turtleRotation.yaw += angle;
        updateTurtleMesh();
        updateTurtleInfo();
    },
    
    pitch_up: function(angle) {
        turtleRotation.pitch += angle;
        updateTurtleMesh();
        updateTurtleInfo();
    },
    
    pitch_down: function(angle) {
        turtleRotation.pitch -= angle;
        updateTurtleMesh();
        updateTurtleInfo();
    },
    
    penup: function() {
        penDown = false;
    },
    
    pendown: function() {
        penDown = true;
    },
    
    color: function(r, g, b) {
        currentColor = { r, g, b };
    },
    
    goto: function(x, y, z) {
        turtlePosition = { x, y, z };
        updateTurtleMesh();
        updateTurtleInfo();
    },
    
    home: function() {
        resetTurtle();
    },
    
    place_voxel: function(x, y, z, r, g, b) {
        createVoxel(x, y, z, { r, g, b });
    }
};

// ============================================================================
// Python Integration (Pyodide)
// ============================================================================

let pyodide = null;
let editor = null;

async function initPyodide() {
    const loadingOverlay = document.getElementById('loading-overlay');
    
    try {
        pyodide = await loadPyodide();
        
        // Load turtle3d module
        await pyodide.runPythonAsync(`
import js

# VoxelTurtle 3D Python Module

def forward(n=1):
    """Move forward n blocks, placing voxels if pen is down"""
    js.window.turtleCommands.forward(n)

def backward(n=1):
    """Move backward n blocks, placing voxels if pen is down"""
    js.window.turtleCommands.backward(n)

def up(n=1):
    """Move up n blocks, placing voxels if pen is down"""
    js.window.turtleCommands.up(n)

def down(n=1):
    """Move down n blocks, placing voxels if pen is down"""
    js.window.turtleCommands.down(n)

def left(angle=90):
    """Turn left by angle degrees"""
    js.window.turtleCommands.left(angle)

def right(angle=90):
    """Turn right by angle degrees"""
    js.window.turtleCommands.right(angle)

def pitch_up(angle=90):
    """Pitch up by angle degrees"""
    js.window.turtleCommands.pitch_up(angle)

def pitch_down(angle=90):
    """Pitch down by angle degrees"""
    js.window.turtleCommands.pitch_down(angle)

def penup():
    """Lift the pen (stop placing voxels)"""
    js.window.turtleCommands.penup()

def pendown():
    """Lower the pen (start placing voxels)"""
    js.window.turtleCommands.pendown()

def color(r, g, b):
    """Set the voxel color (RGB 0-255)"""
    js.window.turtleCommands.color(r, g, b)

def goto(x, y, z):
    """Teleport to position (x, y, z)"""
    js.window.turtleCommands.goto(x, y, z)

def home():
    """Return to origin and reset direction"""
    js.window.turtleCommands.home()

def place(x, y, z, r=None, g=None, b=None):
    """Place a single voxel at (x, y, z) with optional color"""
    if r is not None and g is not None and b is not None:
        js.window.turtleCommands.place_voxel(x, y, z, r, g, b)
    else:
        js.window.turtleCommands.place_voxel(x, y, z, 0, 245, 212)

# Aliases
fd = forward
bk = backward
lt = left
rt = right
pu = penup
pd = pendown

print("🐢 turtle3d module loaded!")
        `);
        
        // Create turtle3d as importable module
        await pyodide.runPythonAsync(`
import sys
from types import ModuleType

turtle3d = ModuleType('turtle3d')
turtle3d.forward = forward
turtle3d.backward = backward
turtle3d.up = up
turtle3d.down = down
turtle3d.left = left
turtle3d.right = right
turtle3d.pitch_up = pitch_up
turtle3d.pitch_down = pitch_down
turtle3d.penup = penup
turtle3d.pendown = pendown
turtle3d.color = color
turtle3d.goto = goto
turtle3d.home = home
turtle3d.place = place
turtle3d.fd = fd
turtle3d.bk = bk
turtle3d.lt = lt
turtle3d.rt = rt
turtle3d.pu = pu
turtle3d.pd = pd

sys.modules['turtle3d'] = turtle3d
        `);
        
        logToConsole('✅ Python загружен успешно!', 'success');
        
    } catch (error) {
        logToConsole('❌ Ошибка загрузки Python: ' + error.message, 'error');
    }
    
    loadingOverlay.classList.add('hidden');
}

async function runPythonCode(code) {
    if (!pyodide) {
        logToConsole('⚠️ Python ещё загружается...', 'info');
        return;
    }
    
    // Clear console
    clearConsole();
    
    // Reset turtle but keep voxels unless user clears
    resetTurtle();
    clearVoxels();
    
    try {
        // Redirect stdout
        await pyodide.runPythonAsync(`
import sys
from io import StringIO
sys.stdout = StringIO()
sys.stderr = StringIO()
        `);
        
        // Run user code
        await pyodide.runPythonAsync(code);
        
        // Get output
        const stdout = await pyodide.runPythonAsync('sys.stdout.getvalue()');
        const stderr = await pyodide.runPythonAsync('sys.stderr.getvalue()');
        
        if (stdout) {
            stdout.split('\n').filter(line => line).forEach(line => {
                logToConsole(line);
            });
        }
        
        if (stderr) {
            stderr.split('\n').filter(line => line).forEach(line => {
                logToConsole(line, 'error');
            });
        }
        
        logToConsole(`✅ Выполнено! Создано ${voxels.length} вокселей.`, 'success');
        
    } catch (error) {
        logToConsole('❌ Ошибка: ' + error.message, 'error');
    }
}

// ============================================================================
// Console
// ============================================================================

function logToConsole(message, type = '') {
    const console = document.getElementById('console-output');
    const line = document.createElement('div');
    line.className = 'console-line' + (type ? ' ' + type : '');
    line.textContent = message;
    console.appendChild(line);
    console.scrollTop = console.scrollHeight;
}

function clearConsole() {
    const console = document.getElementById('console-output');
    console.innerHTML = '';
}

// ============================================================================
// Code Examples
// ============================================================================

const examples = {
    cube: `# Куб из вокселей
from turtle3d import *

size = 5
color(100, 200, 255)  # Голубой

# Рисуем куб слой за слоем
for layer in range(size):
    for row in range(size):
        for col in range(size):
            # Рисуем только грани куба
            if layer == 0 or layer == size-1 or row == 0 or row == size-1 or col == 0 or col == size-1:
                place(col, layer, row, 100, 200, 255)
`,

    spiral: `# 3D Спираль с градиентом
from turtle3d import *

for i in range(80):
    # Градиент от бирюзового к фиолетовому
    r = int(50 + i * 2)
    g = int(245 - i * 2)
    b = int(212 + i * 0.5)
    color(min(255, r), max(0, g), min(255, b))
    
    forward(2)
    up(1)
    right(20)
`,

    stairs: `# Винтовая лестница
from turtle3d import *

steps = 24
angle = 15

for i in range(steps):
    # Цвет меняется по высоте
    hue = int((i / steps) * 255)
    color(255 - hue, 100, hue)
    
    # Каждая ступенька
    for j in range(3):
        forward(1)
    
    up(1)
    right(angle)
`,

    pyramid: `# Ступенчатая пирамида
from turtle3d import *

base_size = 9
levels = 5

for level in range(levels):
    size = base_size - level * 2
    # Цвет по уровню
    c = int(255 - level * 40)
    color(255, c, 100)
    
    # Начальная позиция слоя
    start = level
    
    for x in range(size):
        for z in range(size):
            place(start + x, level, start + z, 255, c, 100)
`,

    tree: `# Воксельное дерево
from turtle3d import *

# Ствол
color(139, 90, 43)  # Коричневый
for y in range(6):
    place(0, y, 0, 139, 90, 43)

# Листва
color(34, 180, 85)  # Зелёный
for dy in range(4):
    size = 3 - dy // 2
    y = 5 + dy
    for dx in range(-size, size + 1):
        for dz in range(-size, size + 1):
            if abs(dx) + abs(dz) <= size + 1:
                # Слегка разные оттенки
                g = 180 + (dx + dz) * 10
                place(dx, y, dz, 34, min(255, g), 85)
`,

    rainbow: `# Радуга
from turtle3d import *
import math

# Цвета радуги
rainbow_colors = [
    (255, 0, 0),    # Красный
    (255, 127, 0),  # Оранжевый
    (255, 255, 0),  # Жёлтый
    (0, 255, 0),    # Зелёный
    (0, 0, 255),    # Синий
    (75, 0, 130),   # Индиго
    (148, 0, 211),  # Фиолетовый
]

for band, (r, g, b) in enumerate(rainbow_colors):
    radius = 8 + band
    for angle in range(0, 181, 10):
        rad = math.radians(angle)
        x = int(radius * math.cos(rad))
        y = int(radius * math.sin(rad))
        place(x, y, band, r, g, b)
`
};

// ============================================================================
// UI Event Handlers
// ============================================================================

function initUI() {
    // Initialize CodeMirror
    const textarea = document.getElementById('code-editor');
    editor = CodeMirror.fromTextArea(textarea, {
        mode: 'python',
        theme: 'dracula',
        lineNumbers: true,
        indentUnit: 4,
        tabSize: 4,
        indentWithTabs: false,
        lineWrapping: true,
        matchBrackets: true,
        autoCloseBrackets: true,
    });

    // Run button
    document.getElementById('btn-run').addEventListener('click', () => {
        const code = editor.getValue();
        runPythonCode(code);
    });

    // Clear scene button
    document.getElementById('btn-clear').addEventListener('click', () => {
        clearVoxels();
        resetTurtle();
        logToConsole('🗑️ Сцена очищена', 'info');
    });

    // Reset camera button
    document.getElementById('btn-reset-camera').addEventListener('click', () => {
        camera.position.set(25, 20, 25);
        controls.target.set(0, 5, 0);
        controls.update();
    });

    // Toggle grid
    document.getElementById('btn-toggle-grid').addEventListener('click', function() {
        gridHelper.visible = !gridHelper.visible;
        this.classList.toggle('active', gridHelper.visible);
    });

    // Toggle axes
    document.getElementById('btn-toggle-axes').addEventListener('click', function() {
        axesHelper.visible = !axesHelper.visible;
        this.classList.toggle('active', axesHelper.visible);
    });

    // Examples modal
    const modal = document.getElementById('examples-modal');
    
    document.getElementById('btn-examples').addEventListener('click', () => {
        modal.classList.remove('hidden');
    });

    document.getElementById('btn-close-modal').addEventListener('click', () => {
        modal.classList.add('hidden');
    });

    document.querySelector('.modal-backdrop').addEventListener('click', () => {
        modal.classList.add('hidden');
    });

    // Example cards
    document.querySelectorAll('.example-card').forEach(card => {
        card.addEventListener('click', () => {
            const exampleKey = card.dataset.example;
            if (examples[exampleKey]) {
                editor.setValue(examples[exampleKey]);
                modal.classList.add('hidden');
            }
        });
    });

    // Clear console button
    document.getElementById('btn-clear-console').addEventListener('click', clearConsole);

    // Keyboard shortcut: Ctrl+Enter to run
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            const code = editor.getValue();
            runPythonCode(code);
        }
    });

    // Mobile tabs
    const tabViewport = document.getElementById('tab-viewport');
    const tabCode = document.getElementById('tab-code');
    const viewportPanel = document.querySelector('.viewport-panel');
    const editorPanel = document.querySelector('.editor-panel');

    if (tabViewport && tabCode) {
        tabViewport.addEventListener('click', () => {
            tabViewport.classList.add('active');
            tabCode.classList.remove('active');
            viewportPanel.classList.add('active');
            editorPanel.classList.remove('active');
            // Trigger resize for Three.js
            onWindowResize();
        });

        tabCode.addEventListener('click', () => {
            tabCode.classList.add('active');
            tabViewport.classList.remove('active');
            editorPanel.classList.add('active');
            viewportPanel.classList.remove('active');
            // Refresh CodeMirror
            setTimeout(() => editor.refresh(), 10);
        });
    }

    // Handle orientation change
    window.addEventListener('orientationchange', () => {
        setTimeout(onWindowResize, 100);
    });
}

// ============================================================================
// Initialize Application
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
    initThreeJS();
    initUI();
    initPyodide();
});

