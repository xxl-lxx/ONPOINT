import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { CameraAngle } from '../types';
import { Rotate3d, Loader2 } from 'lucide-react';

interface AngleSelectorProps {
  angle: CameraAngle;
  onChange: (angle: CameraAngle) => void;
  sourceImage?: string | null;
}

const AngleSelector: React.FC<AngleSelectorProps> = ({ angle, onChange, sourceImage }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const carPivotRef = useRef<THREE.Group | null>(null);
  const carBodyMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  
  const [isGenerating3D, setIsGenerating3D] = useState(false);
  const [dominantColor, setDominantColor] = useState<string>('#3b82f6'); // Default Blue

  // Helper to extract color from image
  const extractColor = (imgSrc: string) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = imgSrc;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      canvas.width = 1;
      canvas.height = 1;
      // Sample center
      ctx.drawImage(img, img.width/2 - 50, img.height/2 - 50, 100, 100, 0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
      setDominantColor(hex);
      setIsGenerating3D(false);
    };
  };

  useEffect(() => {
    if (sourceImage) {
      setIsGenerating3D(true);
      extractColor(sourceImage);
    }
  }, [sourceImage]);

  // Update Material when color changes
  useEffect(() => {
    if (carBodyMatRef.current) {
      carBodyMatRef.current.color.set(dominantColor);
    }
  }, [dominantColor]);

  // Initialize Three.js
  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x171717); // Neutral 900
    scene.fog = new THREE.Fog(0x171717, 5, 15);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 1.5, 4); // Initial View
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 2);
    dirLight.position.set(2, 5, 2);
    scene.add(dirLight);
    const gridHelper = new THREE.GridHelper(10, 20, 0x333333, 0x222222);
    scene.add(gridHelper);

    // Procedural Low-Poly Car Group
    const carGroup = new THREE.Group();
    carPivotRef.current = carGroup;
    scene.add(carGroup);

    // Materials
    const bodyMat = new THREE.MeshPhysicalMaterial({ 
      color: dominantColor, 
      metalness: 0.6, 
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1
    });
    carBodyMatRef.current = bodyMat;
    
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x111111, metalness: 0.9, roughness: 0.0, transparent: true, opacity: 0.7 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });

    // 1. Main Body (Box)
    const chassisGeo = new THREE.BoxGeometry(1.8, 0.5, 4.2);
    // Bevel effect by simple scaling or just basic box
    const chassis = new THREE.Mesh(chassisGeo, bodyMat);
    chassis.position.y = 0.5;
    carGroup.add(chassis);

    // 2. Cabin (Box)
    const cabinGeo = new THREE.BoxGeometry(1.4, 0.5, 2.2);
    const cabin = new THREE.Mesh(cabinGeo, glassMat);
    cabin.position.set(0, 1.0, -0.2);
    carGroup.add(cabin);

    // 3. Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.2, 32);
    wheelGeo.rotateZ(Math.PI / 2);
    
    const fl = new THREE.Mesh(wheelGeo, wheelMat); fl.position.set(0.9, 0.35, 1.4); carGroup.add(fl);
    const fr = new THREE.Mesh(wheelGeo, wheelMat); fr.position.set(-0.9, 0.35, 1.4); carGroup.add(fr);
    const bl = new THREE.Mesh(wheelGeo, wheelMat); bl.position.set(0.9, 0.35, -1.4); carGroup.add(bl);
    const br = new THREE.Mesh(wheelGeo, wheelMat); br.position.set(-0.9, 0.35, -1.4); carGroup.add(br);

    // Headlights (Indication of Front)
    const lightGeo = new THREE.BoxGeometry(0.4, 0.1, 0.1);
    const lightMat = new THREE.MeshBasicMaterial({ color: 0xccffff });
    const hl = new THREE.Mesh(lightGeo, lightMat); hl.position.set(0.6, 0.6, 2.11); carGroup.add(hl);
    const hr = new THREE.Mesh(lightGeo, lightMat); hr.position.set(-0.6, 0.6, 2.11); carGroup.add(hr);


    // Animation Loop
    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      
      // Update camera based on props 'angle' not needed for rendering loop directly
      // we update camera position in the useEffect dependency on 'angle'
      
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Sync Camera with Angle Prop
  useEffect(() => {
    if (!cameraRef.current || !carPivotRef.current) return;

    // We rotate the Object instead of the camera for easier control in this context
    // Or rotate camera around object.
    // Let's rotate the Camera around the object based on yaw/pitch
    
    const radius = 5;
    const yawRad = THREE.MathUtils.degToRad(angle.yaw); // Horizontal
    const pitchRad = THREE.MathUtils.degToRad(angle.pitch); // Vertical
    
    // Spherical coordinates
    const y = radius * Math.sin(pitchRad);
    const horizontalRadius = radius * Math.cos(pitchRad);
    const x = horizontalRadius * Math.sin(yawRad);
    const z = horizontalRadius * Math.cos(yawRad);

    cameraRef.current.position.set(x, y, z);
    cameraRef.current.lookAt(0, 0, 0);

  }, [angle]);


  // Interaction Logic (Drag to rotate)
  const isDragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const handleStart = (clientX: number, clientY: number) => {
    isDragging.current = true;
    lastPos.current = { x: clientX, y: clientY };
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging.current) return;

    const deltaX = clientX - lastPos.current.x;
    const deltaY = clientY - lastPos.current.y;

    // Sensitivity
    const newYaw = angle.yaw - deltaX * 0.5;
    const newPitch = Math.max(5, Math.min(85, angle.pitch + deltaY * 0.5)); // Clamp pitch

    // Label Logic
    const normYaw = (newYaw % 360 + 360) % 360;
    let label = "Side View";
    if ((normYaw > 315 || normYaw < 45)) label = "Front View";
    else if (normYaw >= 45 && normYaw < 135) label = "Side (Left)";
    else if (normYaw >= 135 && normYaw < 225) label = "Rear View";
    else if (normYaw >= 225 && normYaw < 315) label = "Side (Right)";
    
    if (newPitch > 45) label += " (Top Down)";

    onChange({
      yaw: newYaw,
      pitch: newPitch,
      label,
    });

    lastPos.current = { x: clientX, y: clientY };
  };

  const handleEnd = () => {
    isDragging.current = false;
  };

  return (
    <div 
      ref={containerRef}
      className="w-full aspect-square bg-neutral-900 rounded-lg border border-neutral-700 relative overflow-hidden cursor-move group touch-none"
      onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
      onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
      onTouchStart={(e) => handleStart(e.touches[0].clientX, e.touches[0].clientY)}
      onTouchMove={(e) => handleMove(e.touches[0].clientX, e.touches[0].clientY)}
      onTouchEnd={handleEnd}
    >
       {/* Overlay Info */}
       <div className="absolute top-2 left-2 text-[10px] text-cyan-500 font-mono pointer-events-none z-20 bg-black/50 px-1 rounded backdrop-blur">
         Y: {Math.round(angle.yaw)}° P: {Math.round(angle.pitch)}°
       </div>
       
       <div className="absolute bottom-2 inset-x-2 flex items-center justify-between pointer-events-none z-20">
          <span className="text-xs text-neutral-300 bg-black/50 px-2 py-1 rounded backdrop-blur">{angle.label}</span>
          <Rotate3d size={14} className="text-neutral-500" />
       </div>

       {isGenerating3D && (
         <div className="absolute inset-0 bg-black/80 z-30 flex flex-col items-center justify-center text-cyan-500">
           <Loader2 className="animate-spin mb-2" size={24} />
           <span className="text-xs font-mono">Generating 3D Proxy...</span>
         </div>
       )}
    </div>
  );
};

export default AngleSelector;
