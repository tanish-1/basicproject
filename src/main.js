import './style.css'

import  * as THREE from 'three'
import GUI from "lil-gui";
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import {HDRLoader} from "three/addons";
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
const obj = {
    sunRadius: 1.5,
    spin: () => {
        gsap.to(sun.rotation,{duration: 1 , y:sun.rotation.y + Math.PI})
    }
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
const Planets = {
    sun: new THREE.Mesh( new THREE.SphereGeometry(obj.sunRadius,256,256) ,
        new THREE.MeshBasicMaterial({
            map: sunTexture,
        })),
    mercury: new THREE.Mesh(  new THREE.SphereGeometry(0.3,16,16),
        material),

    venus: new THREE.Mesh(  new THREE.SphereGeometry(0.3,16,16),
        material),
    earth: new THREE.Mesh(  new THREE.SphereGeometry(0.3,16,16),
        material),
}
const Distances = {
    sun: 0.0,
    mercury: 2.5,
    venus: 6.5,
    earth: 10.5,
}
Object.keys(Distances).forEach((dis) => {
    const planetMesh = Planets[dis] // it will get Mesh
    const distance = Distances[dis] // it will get distance
    planetMesh.position.x = distance
    scene.add(planetMesh)
})

sunUi.add(obj,'sunRadius')
    .min(0.2)
    .max(2.5)
    .step(0.2)
    .onFinishChange(()=>{
        Planets.sun.geometry.dispose()
        Planets.sun.geometry = new THREE.SphereGeometry(
            obj.sunRadius,
            256,
            256) ;
    })

scene.add(Planets.sun,Planets.mercury,Planets.venus,Planets.earth)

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
const controls = new OrbitControls(camera,canvas)

/*
renderer
 */

const renderer = new THREE.WebGLRenderer({
    canvas: canvas
});
renderer.setSize(sizes.width, sizes.height);

const sunAnimate = () => {
    gsap.to(Planets.sun.rotation,{duration: 1 , y:Planets.sun.rotation.y + 0.04})
}
const animate = () => {
    sunAnimate();
    controls.update()
    renderer.render(scene, camera);
    window.requestAnimationFrame(animate);
}
animate();