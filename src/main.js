import './style.css'

import  * as THREE from 'three'
import GUI from "lil-gui";
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import {FlyControls, HDRLoader} from "three/addons";
import gsap from 'gsap';
import { DragControls } from 'three/addons/controls/DragControls.js';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry} from "three/examples/jsm/geometries/TextGeometry";

const gui = new GUI({
    title:'Interactive3DPlayground',
});

const scene = new THREE.Scene();

const canvas =document.querySelector('.canvas');
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight

}
window.addEventListener('resize', () => {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();
    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));

})
window.addEventListener('dblclick',()=>{
    if (!document.fullscreenElement){
           canvas.requestFullscreen()
    } else {
        document.exitFullscreen()
    }
})
/*
Texture
 */
const textLoader = new THREE.TextureLoader();

const sunTexture = textLoader.load('./textures/Sun.png')
const mercuryTexture = textLoader.load('./textures/mercury.png')
const venusTexture = textLoader.load('./textures/Venus.png')
const earthTexture = textLoader.load('./textures/Earth.png')
sunTexture.colorSpace = THREE.SRGBColorSpace
mercuryTexture.colorSpace = THREE.SRGBColorSpace
venusTexture.colorSpace = THREE.SRGBColorSpace
earthTexture.colorSpace = THREE.SRGBColorSpace
/*
objects
 */

const planetsUI = gui.addFolder('planets');
const sunUi = planetsUI.addFolder('sunUi');
const mercuryUi = planetsUI.addFolder('mercuryUi');
const venusUi = planetsUI.addFolder('venusUi');
const earthUi = planetsUI.addFolder('earthUi');

const material = new THREE.MeshBasicMaterial({})

const PlanetRadius = {
    sunRadius: 2.8,
    mercuryRadius: 0.9,
    venusRadius:1.2,
    earthRadius:1.4,
}
const Planets =[
    {
        name:'sun',
        radius:PlanetRadius.sunRadius,
        distance: 0,
        material:  new THREE.MeshBasicMaterial({
            map: sunTexture,
        }),
        segments:256,

    }, {
        name: "mercury",
        radius: PlanetRadius.mercuryRadius,
        distance: 6,
        material:  new THREE.MeshBasicMaterial({
            map: mercuryTexture,
        }),
        segments: 32,
    }
        ,
    {
        name: "venus",
        radius: PlanetRadius.venusRadius,
        distance: 10,
        material: new THREE.MeshBasicMaterial({
            map: venusTexture,
        }),
        segments: 64,
    } , {
        name: "earth",
        radius: PlanetRadius.earthRadius,
        distance: 16,
        material:  new THREE.MeshBasicMaterial({
            map: earthTexture,
        }),
        segments: 64,
}]
let distance = 0
Planets.map((planet) => {
      planet.mesh = new THREE.Mesh(
          new THREE.SphereGeometry(planet.radius,planet.segments,planet.segments),
          planet.material)
    planet.mesh.position.x = distance

    distance += planet.radius * 2.8 + 3
    scene.add(planet.mesh)

})

const sun = Planets.find(p => p.name === 'sun');
const mercury = Planets.find(p => p.name === 'mercury');
const venus = Planets.find(p => p.name === 'venus');
const earth = Planets.find(p => p.name === 'earth');
sunUi.add(PlanetRadius,'sunRadius')
    .min(0.2)
    .max(4.5)
    .step(0.2)
    .onFinishChange(()=>{
        sun.mesh.geometry.dispose()
        sun.mesh.geometry = new THREE.SphereGeometry(
            PlanetRadius.sunRadius,
            256,
            256) ;
    })

mercuryUi.add(PlanetRadius,'mercuryRadius')
    .min(0.2)
    .max(2.0)
    .step(0.2)
    .onFinishChange(()=>{
        mercury.mesh.geometry.dispose()
        mercury.mesh.geometry = new THREE.SphereGeometry(
            PlanetRadius.mercuryRadius,
            32,
            32) ;
    })

venusUi.add(PlanetRadius,'venusRadius')
    .min(0.2)
    .max(3.0)
    .step(0.2)
    .onFinishChange(()=>{
        venus.mesh.geometry.dispose()
        venus.mesh.geometry = new THREE.SphereGeometry(
            PlanetRadius.venusRadius,
            64,
            64);
    })
earthUi.add(PlanetRadius,'earthRadius')
    .min(0.2)
    .max(3.0)
    .step(0.2)
    .onFinishChange(()=>{
        earth.mesh.geometry.dispose()
        earth.mesh.geometry = new THREE.SphereGeometry(
            PlanetRadius.earthRadius,
            64,
            64) ;
    })
/*
Fonts
 */
// const fontLoader = new FontLoader()
//
// fontLoader.load('./fonts/helvetiker_regular.typeface.json',(font)=>{
//     const textGeometry = new TextGeometry(
//         'Sun',
//         {
//             font: font,
//             size: 0.3,
//             height:0.2,
//             curveSegments:6,
//             bevelEnabled: true,
//             bevelThickness:0.03,
//             bevelSize: 0.02,
//             bevelOffset: 0,
//             bevelSegments: 4
//         }
//     )
// })

/*
camera
 */

const camera = new THREE.PerspectiveCamera(
    75,
    sizes.width / sizes.height,
    0.1,
    100
)
camera.position.set(0, 4, 22)
camera.lookAt(0, 0, 0)
scene.add(camera)


/*
environment
 */

const stars = new HDRLoader()
stars.load('./textures/stars1.hdr',(environmentMap)=>{
    environmentMap.mapping = THREE.EquirectangularReflectionMapping
    scene.background = environmentMap
})
/*
controls
 */
const Meshes = Planets.map((planet) => planet.mesh)

const controls = new OrbitControls(camera, canvas)
const dragControls = new DragControls(Meshes, camera, canvas)


dragControls.addEventListener("dragstart", ()=>{
    controls.enabled = false;
})

dragControls.addEventListener("dragend", ()=>{
    controls.enabled = true;
})
/*
renderer
 */

const renderer = new THREE.WebGLRenderer({
    canvas: canvas
});
renderer.setSize(sizes.width, sizes.height);


const sunAnimate = () => {
    gsap.to(sun.mesh.rotation,{duration: 1 , y:sun.mesh.rotation.y + 0.04})
}
const mercuryAnimate = () => {
    gsap.to(mercury.mesh.rotation,{duration: 1 , y:mercury.mesh.rotation.y + 0.04})
}
const venusAnimate = () => {
    gsap.to(venus.mesh.rotation,{duration: 1 , y:venus.mesh.rotation.y + 0.04})
}
const earthAnimate = () => {
    gsap.to(earth.mesh.rotation,{duration: 1 , y:earth.mesh.rotation.y + 0.04})
}
const animate = () => {
    sunAnimate();
    mercuryAnimate()
    venusAnimate()
    earthAnimate()
    controls.update()
    dragControls.update()

    renderer.render(scene, camera);
    window.requestAnimationFrame(animate);
}
animate();