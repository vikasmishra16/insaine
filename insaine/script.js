document.addEventListener('DOMContentLoaded', () => {
    // --- 1. BOOT SEQUENCE ---
    const bootText = document.getElementById('boot-text');
    if (bootText) {
        new Typed('#boot-text', {
            strings: [
                'Quantum BIOS v1.6.0 Initializing...',
                'CPU Core Check: OK',
                'Memory Check: 64 ZB OK',
                'Loading Q-Kernel...',
                'Mounting file systems...',
                'Establishing secure link to VM-16 Mainframe...',
                'Authentication successful. Welcome, User.',
                'Launching Chimera Desktop Environment...'
            ],
            typeSpeed: 30,
            backSpeed: 0,
            fadeOut: true,
            onComplete: () => {
                const bootScreen = document.getElementById('boot-screen');
                if(bootScreen) bootScreen.style.display = 'none';
                const desktop = document.getElementById('desktop');
                if(desktop) desktop.classList.remove('hidden');
                initDesktop();
            }
        });
    }

    function initDesktop() {
        // --- 2. 3D QUBIT SPHERE (THREE.JS) ---
        const container = document.getElementById('three-canvas');
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, container.offsetWidth / container.offsetHeight, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(container.offsetWidth, container.offsetHeight);
        container.appendChild(renderer.domElement);

        // Sphere
        const geometry = new THREE.SphereGeometry(10, 32, 32);
        const material = new THREE.MeshBasicMaterial({ color: 0x00FF41, wireframe: true, transparent: true, opacity: 0.2 });
        const sphere = new THREE.Mesh(geometry, material);
        scene.add(sphere);

        // Inner glowing sphere
        const glowGeometry = new THREE.SphereGeometry(9.5, 32, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({ color: 0x00FF41, transparent: true, opacity: 0.1 });
        const glowSphere = new THREE.Mesh(glowGeometry, glowMaterial);
        scene.add(glowSphere);

        camera.position.z = 20;

        function animate() {
            requestAnimationFrame(animate);
            sphere.rotation.x += 0.0005;
            sphere.rotation.y += 0.0005;
            renderer.render(scene, camera);
        }
        animate();

        window.addEventListener('resize', () => {
            renderer.setSize(container.offsetWidth, container.offsetHeight);
            camera.aspect = container.offsetWidth / container.offsetHeight;
            camera.updateProjectionMatrix();
        });


        // --- 3. WINDOW MANAGEMENT (INTERACT.JS) ---
        let highestZ = 5;
        interact('.window')
            .draggable({
                allowFrom: '.title-bar',
                onmove: event => {
                    const target = event.target;
                    const x = (parseFloat(target.getAttribute('data-x')) || 0) + event.dx;
                    const y = (parseFloat(target.getAttribute('data-y')) || 0) + event.dy;
                    target.style.transform = `translate(${x}px, ${y}px)`;
                    target.setAttribute('data-x', x);
                    target.setAttribute('data-y', y);
                }
            })
            .resizable({
                edges: { left: true, right: true, bottom: true, top: true },
                onmove: event => {
                    const target = event.target;
                    let x = (parseFloat(target.getAttribute('data-x')) || 0);
                    let y = (parseFloat(target.getAttribute('data-y')) || 0);
                    target.style.width = event.rect.width + 'px';
                    target.style.height = event.rect.height + 'px';
                    x += event.deltaRect.left;
                    y += event.deltaRect.top;
                    target.style.transform = `translate(${x}px, ${y}px)`;
                    target.setAttribute('data-x', x);
                    target.setAttribute('data-y', y);
                }
            })
            .on('tap', event => {
                event.currentTarget.style.zIndex = ++highestZ;
            });

        // --- 4. TERMINAL LOGIC ---
        const terminalInput = document.getElementById('terminal-input');
        const terminalOutput = document.getElementById('terminal-output');
        const prompt = document.querySelector('.prompt').innerHTML;

        // Display initial help message
        addOutputLine("Welcome to Quantum Shell. Type 'help' for a list of available commands.");

        terminalInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const command = e.target.value.trim();
                if (command !== '') {
                    addOutputLine(prompt + command);
                    executeCommand(command);
                }
                e.target.value = '';
                terminalOutput.scrollTop = terminalOutput.scrollHeight;
            }
        });
        
        function addOutputLine(text) {
            const line = document.createElement('div');
            line.innerHTML = text; // Use innerHTML to render the prompt span
            terminalOutput.appendChild(line);
        }

        function executeCommand(command) {
            const args = command.toLowerCase().split(' ');
            const cmd = args[0];

            switch (cmd) {
                case 'help':
                    addOutputLine("Available commands:");
                    addOutputLine("  help - Displays this list");
                    addOutputLine("  ls - Lists all executable programs");
                    addOutputLine("  run [program] - Executes a program (e.g., 'run about.me')");
                    addOutputLine("  clear - Clears the terminal screen");
                    break;
                case 'ls':
                    addOutputLine("Directory: /programs/");
                    document.querySelectorAll('.file-explorer .file').forEach(file => {
                        addOutputLine(`  - ${file.dataset.filename}`);
                    });
                    break;
                case 'run':
                    const filename = args[1];
                    if (!filename) {
                        addOutputLine("Error: 'run' requires a program name. Usage: run [program]");
                        break;
                    }
                    const fileElement = document.querySelector(`.file[data-filename='${filename}']`);
                    if (fileElement) {
                        const windowId = filename.split('.')[0] + '-window';
                        const windowEl = document.getElementById(windowId) || document.getElementById('projects-window');
                         if(windowEl) {
                             addOutputLine(`Executing ${filename}...`);
                             windowEl.classList.remove('hidden');
                             windowEl.style.zIndex = ++highestZ;
                         }
                    } else if (filename === 'about.me') {
                         addOutputLine(`Executing ${filename}...`);
                         const aboutWindow = document.getElementById('about-window');
                         aboutWindow.classList.remove('hidden');
                         aboutWindow.style.zIndex = ++highestZ;
                    } else {
                        addOutputLine(`Error: Program '${filename}' not found. Type 'ls' to see available programs.`);
                    }
                    break;
                case 'clear':
                    terminalOutput.innerHTML = '';
                    break;
                default:
                    addOutputLine(`Command not found: ${command}. Type 'help' for a list of commands.`);
            }
        }
    }
});