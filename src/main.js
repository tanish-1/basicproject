import './style.css'

import  * as THREE from 'three'
import GUI from "lil-gui";
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import {FlyControls, HDRLoader} from "three/addons";
import gsap from 'gsap';
import { DragControls } from 'three/addons/controls/DragControls.js';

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
sunTexture.colorSpace = THREE.SRGBColorSpace
/*
objects
 */

const planetsUI = gui.addFolder('planets');
const sunUi = planetsUI.addFolder('sunUi');
const material = new THREE.MeshBasicMaterial({})
material.color = new THREE.Color('#F54927')
const PlanetRadius = {
    sunRadius: 1.5,
    mercuryRadius:0.3,
    venusRadius:0.3,
    earthRadius:0.3,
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
        distance: 2.5,
        material,
        segments: 16,
    }
        ,
    {
        name: "venus",
        radius: PlanetRadius.venusRadius,
        distance: 6.5,
        material,
        segments: 16,
    } , {
        name: "earth",
        radius: PlanetRadius.earthRadius,
        distance: 6.5,
        material,
        segments: 16,
}]

Planets.map((planet) => {
      planet.mesh = new THREE.Mesh(
          new THREE.SphereGeometry(planet.radius,planet.segments,planet.segments),
          planet.material)
    planet.mesh.position.x = planet.distance
    scene.add(planet.mesh)

})
const sun = Planets.find(p => p.name === 'sun');
sunUi.add(PlanetRadius,'sunRadius')
    .min(0.2)
    .max(2.5)
    .step(0.2)
    .onFinishChange(()=>{
        sun.mesh.geometry.dispose()
        sun.mesh.geometry = new THREE.SphereGeometry(
            PlanetRadius.sunRadius,
            256,
            256) ;
    })


/*
camera
 */

const camera = new THREE.PerspectiveCamera(
    75,
    sizes.width / sizes.height,
    0.1,
    100
)
camera.position.set(0,0,3)
scene.add(camera)


/*
environment
 */

// const stars = new HDRLoader()
// stars.load('./textures/stars1.hdr',(environmentMap)=>{
//     environmentMap.mapping = THREE.EquirectangularReflectionMapping
//     scene.background = environmentMap
//     scene.environment = environmentMap
// })
/*
controls
 */
const Meshes = Planets.map((planet) => planet.mesh)

const controls = new OrbitControls(camera, canvas)
const dragControls = new DragControls(Meshes, camera, canvas)
// const flyControls = new FlyControls(camera,canvas)
// flyControls.movementSpeed = 5
// flyControls.rollSpeed = 0.5
// flyControls.dragToLook = true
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

// const clock = new THREE.Clock()

const animate = () => {
    sunAnimate();
    controls.update()
    dragControls.update()
    // const delta = clock.getDelta()
    // flyControls.update()
    renderer.render(scene, camera);
    window.requestAnimationFrame(animate);
}
animate();