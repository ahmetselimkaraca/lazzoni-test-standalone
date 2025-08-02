const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

// Module refers to the individual 3D objects that can be resized
let modules = [];
let moduleData = []; // Store individual module dimensions

// PBR material presets
function getRandomPBRMaterial() {
  const materials = [
    // Wood materials
    { color: 0x8b4513, metalness: 0.0, roughness: 0.8, name: "Oak Wood" },
    { color: 0xd2691e, metalness: 0.0, roughness: 0.7, name: "Cherry Wood" },
    { color: 0xcd853f, metalness: 0.0, roughness: 0.9, name: "Pine Wood" },
    { color: 0x654321, metalness: 0.0, roughness: 0.8, name: "Walnut Wood" },

    // Metal materials
    { color: 0xc0c0c0, metalness: 0.9, roughness: 0.1, name: "Brushed Steel" },
    { color: 0xffd700, metalness: 0.8, roughness: 0.2, name: "Gold" },
    { color: 0xb87333, metalness: 0.7, roughness: 0.3, name: "Bronze" },
    { color: 0x2f4f4f, metalness: 0.8, roughness: 0.4, name: "Dark Metal" },

    // Painted surfaces
    { color: 0xffffff, metalness: 0.0, roughness: 0.5, name: "White Paint" },
    { color: 0x2c2c2c, metalness: 0.0, roughness: 0.4, name: "Black Paint" },
    { color: 0x4169e1, metalness: 0.0, roughness: 0.3, name: "Blue Paint" },
    { color: 0x228b22, metalness: 0.0, roughness: 0.4, name: "Green Paint" },

    // Fabric/Upholstery
    { color: 0x8b4513, metalness: 0.0, roughness: 1.0, name: "Leather" },
    { color: 0x696969, metalness: 0.0, roughness: 0.9, name: "Canvas" },
    { color: 0xdc143c, metalness: 0.0, roughness: 0.8, name: "Velvet" },

    // Glass materials
    {
      color: 0xffffff,
      metalness: 0.0,
      roughness: 0.0,
      transparency: 0.6,
      name: "Clear Glass",
    },
    {
      color: 0x87ceeb,
      metalness: 0.0,
      roughness: 0.1,
      transparency: 0.5,
      name: "Blue Glass",
    },
    {
      color: 0x90ee90,
      metalness: 0.0,
      roughness: 0.1,
      transparency: 0.5,
      name: "Green Glass",
    },
    {
      color: 0xffb6c1,
      metalness: 0.0,
      roughness: 0.1,
      transparency: 0.5,
      name: "Pink Glass",
    },
    {
      color: 0x2f2f2f,
      metalness: 0.0,
      roughness: 0.2,
      transparency: 0.4,
      name: "Tinted Glass",
    },
    {
      color: 0xffffe0,
      metalness: 0.0,
      roughness: 0.05,
      transparency: 0.55,
      name: "Frosted Glass",
    },
  ];

  const selectedMaterial =
    materials[Math.floor(Math.random() * materials.length)];

  const materialProps = {
    color: selectedMaterial.color,
    metalness: selectedMaterial.metalness + (Math.random() - 0.5) * 0.1,
    roughness: Math.max(
      0.1,
      Math.min(1.0, selectedMaterial.roughness + (Math.random() - 0.5) * 0.2)
    ),
  };

  // Add transparency if it's a glass material
  if (selectedMaterial.transparency) {
    materialProps.transparent = true;
    materialProps.opacity = 1 - selectedMaterial.transparency;
    materialProps.transmission = selectedMaterial.transparency;
    materialProps.thickness = 0.5;
    materialProps.ior = 1.5;
  }

  return new THREE.MeshStandardMaterial(materialProps);
}

// create a single module
function createModule(width, height, depth, x) {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  const material = getRandomPBRMaterial();
  const module = new THREE.Mesh(geometry, material);
  module.castShadow = true;
  module.receiveShadow = true;
  module.position.set(x, height / 2 - 2, -depth / 2);
  return module;
}

// Initialize with first module (60cm each dimension)
moduleData.push({ width: 0.6, height: 0.6, depth: 0.6 });
const firstModule = createModule(0.6, 0.6, 0.6, 0.3);
modules.push(firstModule);
scene.add(firstModule);

// HDRI Environment Lighting
const rgbeLoader = new THREE.RGBELoader();
rgbeLoader.load(
  "https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/qwantani_afternoon_puresky_2k.hdr",
  function (texture) {
    texture.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = texture;
    scene.environment = texture;
  },
  undefined,
  function (error) {
    console.warn("HDRI failed to load, using basic background");
    scene.background = new THREE.Color(0x222222);
  }
);

// Main directional light
const directionalLight = new THREE.DirectionalLight(0xfff8dc, 2);
directionalLight.position.set(8, 12, 6);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
directionalLight.shadow.camera.near = 0.5;
directionalLight.shadow.camera.far = 50;
directionalLight.shadow.camera.left = -15;
directionalLight.shadow.camera.right = 15;
directionalLight.shadow.camera.top = 15;
directionalLight.shadow.camera.bottom = -15;
directionalLight.shadow.bias = -0.0001;
scene.add(directionalLight);

// Ambient light
const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
scene.add(ambientLight);

// Fill light from opposite side
const fillLight = new THREE.DirectionalLight(0x87ceeb, 0.8);
fillLight.position.set(-5, 8, -3);
scene.add(fillLight);

// Infinite floor with metallic look
const floorGeometry = new THREE.PlaneGeometry(2000, 2000);
const floorMaterial = new THREE.MeshStandardMaterial({
  color: 0x2c2c2c,
  metalness: 0.1,
  roughness: 0.3,
});
const floor = new THREE.Mesh(floorGeometry, floorMaterial);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -2;
floor.receiveShadow = true;
scene.add(floor);

// Infinite grid lines on floor
const gridHelper = new THREE.GridHelper(2000, 50, 0x404040, 0x303030);
gridHelper.position.y = -1.99;
scene.add(gridHelper);

camera.position.set(3, 3, 4);

// Orbit Controls
let controls = null;
controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.screenSpacePanning = false;
controls.minDistance = 1;
controls.maxDistance = 20;
controls.maxPolarAngle = Math.PI / 2;

// Function to update a specific module's geometry
function updateModuleGeometry(moduleIndex) {
  const module = modules[moduleIndex];
  const data = moduleData[moduleIndex];

  module.geometry.dispose();

  module.geometry = new THREE.BoxGeometry(data.width, data.height, data.depth);

  // Update position - calculate X based on total width of previous modules
  let xPosition = 0;
  for (let i = 0; i < moduleIndex; i++) {
    xPosition += moduleData[i].width;
  }
  xPosition += data.width / 2; // Add half width for center positioning

  module.position.set(xPosition, data.height / 2 - 2, -data.depth / 2);
}

// Function to check if modules need to be added or removed
function checkModuleRequirements() {
  // Check if any module has width > 60cm
  for (let i = 0; i < moduleData.length; i++) {
    if (moduleData[i].width > 0.6) {
      // > 60cm
      // Cap current cube at 60cm
      moduleData[i].width = 0.6;

      // Add new 1 cm wide module with same height and depth
      const newModuleData = {
        width: 0.01, // Always 1cm
        height: moduleData[i].height,
        depth: moduleData[i].depth,
      };

      // Insert the new module right after the current one
      moduleData.splice(i + 1, 0, newModuleData);

      // Calculate position for new module
      let xPosition = 0;
      for (let j = 0; j <= i; j++) {
        xPosition += moduleData[j].width;
      }
      xPosition += newModuleData.width / 2;

      const newModule = createModule(
        newModuleData.width,
        newModuleData.height,
        newModuleData.depth,
        xPosition
      );
      modules.splice(i + 1, 0, newModule);
      scene.add(newModule);

      // Update the geometry of the capped module
      updateModuleGeometry(i);
      updateAllModulePositions();
      generateModuleControls();
      return;
    }
  }
}

// Function to generate controls for all modules
function generateModuleControls() {
  const controlsContainer = document.getElementById("moduleControls");
  controlsContainer.innerHTML = "";

  // Generate controls for each module
  moduleData.forEach((data, index) => {
    const moduleSection = document.createElement("div");
    moduleSection.className = "module-section";

    const title = document.createElement("h4");
    title.textContent = `Module ${index + 1}`;
    moduleSection.appendChild(title);

    // Width control
    const widthGroup = document.createElement("div");
    widthGroup.className = "control-group";

    const widthLabel = document.createElement("label");
    widthLabel.textContent = "Width (cm)";
    widthGroup.appendChild(widthLabel);

    const widthSlider = document.createElement("input");
    widthSlider.type = "range";
    widthSlider.min = "5";
    widthSlider.max = "62";
    widthSlider.value = Math.round(data.width * 100);
    widthSlider.step = "1";
    widthGroup.appendChild(widthSlider);

    const widthValue = document.createElement("div");
    widthValue.className = "value";
    widthValue.textContent = Math.round(data.width * 100) + " cm";
    widthGroup.appendChild(widthValue);

    widthSlider.addEventListener("input", (e) => {
      const newWidth = parseFloat(e.target.value) / 100;
      moduleData[index].width = newWidth;
      widthValue.textContent = e.target.value + " cm";
      updateModuleGeometry(index);
      updateAllModulePositions();
      checkModuleRequirements();
    });

    moduleSection.appendChild(widthGroup);

    // Height control
    const heightGroup = document.createElement("div");
    heightGroup.className = "control-group";

    const heightLabel = document.createElement("label");
    heightLabel.textContent = "Height (cm)";
    heightGroup.appendChild(heightLabel);

    const heightSlider = document.createElement("input");
    heightSlider.type = "range";
    heightSlider.min = "5";
    heightSlider.max = "250";
    heightSlider.value = Math.round(data.height * 100);
    heightSlider.step = "1";
    heightGroup.appendChild(heightSlider);

    const heightValue = document.createElement("div");
    heightValue.className = "value";
    heightValue.textContent = Math.round(data.height * 100) + " cm";
    heightGroup.appendChild(heightValue);

    heightSlider.addEventListener("input", (e) => {
      const newHeight = parseFloat(e.target.value) / 100;
      moduleData[index].height = newHeight;
      heightValue.textContent = e.target.value + " cm";
      updateModuleGeometry(index);
    });

    moduleSection.appendChild(heightGroup);

    // Depth control
    const depthGroup = document.createElement("div");
    depthGroup.className = "control-group";

    const depthLabel = document.createElement("label");
    depthLabel.textContent = "Depth (cm)";
    depthGroup.appendChild(depthLabel);

    const depthSlider = document.createElement("input");
    depthSlider.type = "range";
    depthSlider.min = "5";
    depthSlider.max = "250";
    depthSlider.value = Math.round(data.depth * 100);
    depthSlider.step = "1";
    depthGroup.appendChild(depthSlider);

    const depthValue = document.createElement("div");
    depthValue.className = "value";
    depthValue.textContent = Math.round(data.depth * 100) + " cm";
    depthGroup.appendChild(depthValue);

    depthSlider.addEventListener("input", (e) => {
      const newDepth = parseFloat(e.target.value) / 100;
      moduleData[index].depth = newDepth;
      depthValue.textContent = e.target.value + " cm";
      updateModuleGeometry(index);
    });

    moduleSection.appendChild(depthGroup);
    controlsContainer.appendChild(moduleSection);
  });
}

// Function to update all module positions after width changes
function updateAllModulePositions() {
  let xPosition = 0;
  moduleData.forEach((data, index) => {
    xPosition += data.width / 2;
    modules[index].position.x = xPosition;
    xPosition += data.width / 2;
  });
}

// Initialize controls
generateModuleControls();

// Animation loop
function animate() {
  requestAnimationFrame(animate);

  // Update controls if available
  if (controls) {
    controls.update();
    ``;
  }

  renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
