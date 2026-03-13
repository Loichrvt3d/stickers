 
var canvas = document.getElementById("renderCanvas");
var engine = new BABYLON.Engine(canvas, true);


const likeBtn = document.getElementById("likeBtn");
const likeCount = document.getElementById("likeCount");
const likeSection = document.getElementById("likeSection");

let currentModelName = null;

function hasVoted() {
  return localStorage.getItem("hasVoted") === "true";
}

function markAsVoted() {
  localStorage.setItem("hasVoted", "true");
}


function updateVoteButton() {
  const voted = hasVoted();

  if (voted) {
    likeBtn.disabled = true;

  if (likeBtn.style.display !== "none") {
      likeSection.style.display = "none";
      likeBtn.style.display = "none";
      likeBtn.style.background = "none";
      likeBtn.style.border = "none";
    }
  } else {
    likeBtn.disabled = false;

    if (likeBtn.style.display !== "inline-block") {
      likeBtn.style.display = "inline-block";
    }
  }
}


likeBtn.addEventListener("click", () => {
  if (!currentModelName || hasVoted()) return;
   likeBtn.style.transform = "scale(1.3)";
  setTimeout(() => {
    likeBtn.style.transform = "scale(1)";
  }, 150);
  
  likeBtn.disabled = true;
  likeBtn.style.display = "none";
  markAsVoted();

  if (likeSection) likeSection.style.display = "none";


  fetch("likes.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: currentModelName })
  }).catch(err => {
    console.error("Erreur lors de l'envoi du vote :", err);
    
  });
});





// BLOQUE LES PINCHS SUR LE MOBILE
canvas.addEventListener("touchstart", function (evt) {
  if (evt.touches.length > 1) {
    evt.preventDefault();
  }
}, { passive: false });

canvas.addEventListener("touchmove", function (evt) {
  if (evt.touches.length > 1) {
    evt.preventDefault();
  }
}, { passive: false });

canvas.addEventListener("touchend", function (evt) {
  if (evt.touches.length > 1) {
    evt.preventDefault();
  }
}, { passive: false });

let root = null;

var  createScene = function() {

    
      var scene = new BABYLON.Scene(engine);
      scene.clearColor = new BABYLON.Color3(0.95, 0.95, 0.95); 

      // CAMERA SETTINGS // BLOCK MOBILE
      const camera = new BABYLON.ArcRotateCamera("camera", Math.PI / 2, Math.PI / 3, 1.2, BABYLON.Vector3.Zero(), scene);
        camera.attachControl(canvas, false); 
          
        camera.inputs.attached.mousewheel.detachControl();
        const pointerInput = camera.inputs.attached.pointers;

        if (camera.inputs.attached.pointers) {
            const pointerInput = camera.inputs.attached.pointers;

            pointerInput.multiTouchPanAndZoom = false;
            pointerInput.multiTouchPanning = false;
            pointerInput.pinchToZoom = false;
            pointerInput.pinchDeltaPercentage = 0; 
        }
          
        pointerInput.onButtonDown = function (evt) {
              if (evt.button === 0) {
                  evt.preventDefault();
              }
          };
          

        camera.minZ = 0.01;
        camera.maxZ = 1000;
        camera.radius = 0.1
        camera.beta = Math.PI / 2.5;  
        camera.lowerRadiusLimit = 0.3;
        camera.upperRadiusLimit = 0.3;

      //LIGHT + shadow
      var light = new BABYLON.DirectionalLight("light1", new BABYLON.Vector3(-1, -10, -1), scene);
        light.position = new BABYLON.Vector3(5, 10, 5);  
        light.intensity = 1.0;
        light.direction = new BABYLON.Vector3(1, -2, -1).normalize();
        light.position = new BABYLON.Vector3(3, 10, 3);

      var light2 = new BABYLON.HemisphericLight("light1", BABYLON.Vector3.Up(), scene);
        light2.groundColor = new BABYLON.Color3(0.3, 0.3, 0.3); 
        light2.skyColor = new BABYLON.Color3(0.8, 0.8, 0.8); 
        light2.intensity =0.95;

  

    // Fonction ROTATE MODEL 
    function enableModelRotation(mesh, canvas, camera) {
      mesh.setPivotPoint(mesh.getBoundingInfo().boundingBox.centerWorld.subtract(mesh.position));

      let isMouseDown = false;
      let lastX = 0;
      let lastY = 0;
      let rotationSpeed = 0.01;


      const onPointerDown = (e) => {
          if (isMouseNearObject(e.clientX, e.clientY, mesh, camera)) {
              isMouseDown = true;
              lastX = e.clientX;
              lastY = e.clientY;
          }
      };

      const onPointerUp = () => {
          isMouseDown = false;
      };

      const onPointerMove = (e) => {
          if (!isMouseDown) return;
          if (!isMouseNearObject(e.clientX, e.clientY, mesh, camera)) return;

          const deltaX = e.clientX - lastX;
          const deltaY = e.clientY - lastY;
          
              
          

          mesh.rotation.y += deltaX * rotationSpeed;
          mesh.rotation.x += deltaY * rotationSpeed;

          mesh.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, mesh.rotation.x));

          lastX = e.clientX;
          lastY = e.clientY;

      };

      canvas.addEventListener("pointerdown", onPointerDown);
      canvas.addEventListener("pointerup", onPointerUp);
      canvas.addEventListener("pointerleave", onPointerUp);
      canvas.addEventListener("pointermove", onPointerMove);
  }
    function isMouseNearObject(mouseX, mouseY, mesh, camera) {
      const meshPosition = mesh.position;
      const worldMatrix = mesh.getWorldMatrix();
      const screenSpacePos = BABYLON.Vector3.Project(meshPosition, worldMatrix, camera.getViewMatrix(), camera.getProjectionMatrix());

      const deltaX = Math.abs(mouseX - screenSpacePos.x);
      const deltaY = Math.abs(mouseY - screenSpacePos.y);

      return deltaX < 50 && deltaY < 50; 
  }


  engine.runRenderLoop(function () {
      scene.render();


  });


  // INFORMATIONS SUR LE MODELE

  let currentModel = null;

  const modelInfos = {
    "pizza_boy_.glb": { name: "Pizza Guy", author: "Loïc Hervet" },
    "chien.glb": { name: "Chien bizarre", author: "Loïc Hervet" },
    "main.glb": { name: "La main", author: "Loïc Hervet" },
    "noel.glb": { name: "Esprit de Noël", author: "Loïc Hervet" },
    "nuage.glb": { name: "Nuage", author: "Loïc Hervet" },
    "pepper.glb": { name: "Hot Pepper", author: "Loïc Hervet" },
    "requin.glb": { name: "Requin", author: "Loïc Hervet" },
    "post_it.glb": { name: "Monstre du post-it", author: "Coco & Loïc Hervet" },
    "cactus.glb": { name: "Cactus", author: "Loïc Hervet" },
    "BLU.glb": { name: "???", author: "Loïc Hervet" },
    "bulbi.glb": { name: "Grenouille? Salamandre? Bulbizarre?", author: "Loïc Hervet" },
    "Frog.glb": { name: "Qwa-qwa", author: "Loïc Hervet" },
    "poisson.glb": { name: "Poiscaille", author: "Loïc Hervet" }
  };

  function updateModelInfo(url) {
    const info = modelInfos[url];
    if (info) {
      document.getElementById("modelName").textContent = info.name;
      document.getElementById("modelAuthor").textContent = "Auteur : " + info.author
    } else {
      document.getElementById("modelName").textContent = "Nom du modèle inconnu";
      document.getElementById("modelAuthor").textContent = "Auteur : --"
    }
    
        currentModelName = url;
        updateVoteButton(); 

  }



// FONCTION IMPORT
let isLoading = false;

function loadModel(scene, url) {
  if (isLoading) return; // Bloque si on est déjà en train de charger un modèle
  isLoading = true;

  if (currentModel) {
    gsap.to(currentModel.meshes[0].scaling, {
      x: 0, y: 0, z: 0,
      duration: 0.3,
      onComplete: () => {
        currentModel.meshes.forEach(m => m.dispose());
        currentModel = null;
        actuallyLoad();
      }
    });
  } else {
    actuallyLoad();
  }

  function actuallyLoad() {
    importGLB(scene, url, {
      position: new BABYLON.Vector3(0, 0.05, 0),
      scaling: new BABYLON.Vector3(0, 0, 0),
      onSuccess: (result) => {
        const root = result.meshes[0];
        root.rotation = new BABYLON.Vector3(0, 0, 0);

        gsap.to(root.scaling, { x: -0.4, y: 0.4, z: 0.4, duration: 0.5 });
        gsap.to(root.rotation, {
          y: 2 * Math.PI,
          duration: 1.2,
          ease: "power2.out"
        });

        enableModelRotation(root, canvas, camera);
        currentModel = result;
        updateModelInfo(url);

        isLoading = false;  // Chargement terminé
      },
      onError: (err) => {
        console.error("Erreur chargement modèle:", err);
        isLoading = false;
      }
    });
  }
}

window.loadModel = loadModel;
loadModel(scene, "chien.glb");


function importGLB(scene, url, options = {}) {
            const {
                position = new BABYLON.Vector3(0, 0, 0),
                scaling = new BABYLON.Vector3(1, 1, 1),
                rotation = new BABYLON.Vector3(0, 0, 0),
                onSuccess = null,
                onError = null,
                addToShadowCaster = false,
                shadowGenerator = null
            } = options;
        
            return BABYLON.SceneLoader.ImportMeshAsync("", url, "", scene)
                .then(result => {
                    const root = result.meshes[0];
                    root.position = position;
                    root.scaling = scaling;
                    root.rotation = rotation;
                    root.position.y = 0
                    
                    root.checkCollisions = true;
        
                   
                    if (addToShadowCaster && shadowGenerator) {
                        shadowGenerator.addShadowCaster(root);
                    }
        
                    
                    if (onSuccess) onSuccess(result);
        
                    return result;
                })
                .catch(error => {
                    console.error("Erreur lors de l'import du modèle :", error);
                    if (onError) onError(error);
                });
        }
    


      return scene;
    };

   
    var scene = createScene();
  
    //PARAM DE LA SCENE
    const envTexture = BABYLON.CubeTexture.CreateFromPrefilteredData("env.env", scene);

    scene.environmentTexture = envTexture;

    const backgroundLayer = new BABYLON.Layer("backgroundLayer", "fond.png", scene, true);
    backgroundLayer.isBackground = true;
    backgroundLayer.texture.level = 0;

    scene.environmentIntensity = 0.5

    
    const glowLayer = new BABYLON.GlowLayer("glow", scene);
    glowLayer.intensity = 0.6;


    // FOND

    window.addEventListener("resize", () => {
      engine.resize();

    const engineSize = engine.getRenderWidth() / engine.getRenderHeight();

    if (engineSize > 1) {
        backgroundLayer.texture.uScale = 1;
        backgroundLayer.texture.vScale = 1 / engineSize;
        backgroundLayer.texture.uOffset = 0;
        backgroundLayer.texture.vOffset = (1 - backgroundLayer.texture.vScale) / 2;
    } else {
        backgroundLayer.texture.uScale = engineSize;
        backgroundLayer.texture.vScale = 1;
        backgroundLayer.texture.uOffset = (1 - backgroundLayer.texture.uScale) / 2;
        backgroundLayer.texture.vOffset = 0;
    }
});
 