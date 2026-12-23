import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ScanLine, Sparkles, RotateCw } from 'lucide-react';
import type { ScanPhase } from '../types/bagsense';

interface Backpack3DProps {
  scanPhase: ScanPhase;
  completionPercent: number;
  missingCount: number;
  totalRequired: number;
  onScanClick: () => void;
  onBackpackTap?: () => void;
}

function createRoundedRectShape(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

export const Backpack3D: React.FC<Backpack3DProps> = ({
  scanPhase,
  completionPercent,
  missingCount,
  totalRequired,
  onScanClick,
  onBackpackTap,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const scanPhaseRef = useRef<ScanPhase>(scanPhase);
  const isReadyRef = useRef<boolean>(completionPercent === 100 && totalRequired > 0);
  const missingRef = useRef<number>(missingCount);
  const tapImpulseRef = useRef<number>(0);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    scanPhaseRef.current = scanPhase;
  }, [scanPhase]);

  useEffect(() => {
    isReadyRef.current = completionPercent === 100 && totalRequired > 0;
    missingRef.current = missingCount;
  }, [completionPercent, missingCount, totalRequired]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 5.4);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting — soft, airy, futuristic studio
    const ambientLight = new THREE.AmbientLight(0xe0f2fe, 1.35);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(3.5, 5, 4.5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    const bottomBounce = new THREE.PointLight(0xbae6fd, 0.8, 10);
    bottomBounce.position.set(0, -2.5, 2);
    scene.add(bottomBounce);

    // Materials
    const skyBlueMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.32,
      metalness: 0.08,
    });

    const deepBlueMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.38,
      metalness: 0.12,
    });

    const whiteMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.25,
      metalness: 0.05,
    });

    const collarRedMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      roughness: 0.3,
      metalness: 0.1,
    });

    const goldBellMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.2,
      metalness: 0.65,
    });

    const statusLedMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    });

    // Main Backpack Group
    const backpackGroup = new THREE.Group();
    scene.add(backpackGroup);

    // 1. Main Body (Rounded Extrude)
    const bodyShape = createRoundedRectShape(1.85, 2.25, 0.45);
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.85,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 1,
      bevelSize: 0.16,
      bevelThickness: 0.18,
    });
    bodyGeo.center();
    const bodyMesh = new THREE.Mesh(bodyGeo, skyBlueMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    backpackGroup.add(bodyMesh);

    // 2. Top Dome / Flap Accent
    const flapShape = createRoundedRectShape(1.68, 0.65, 0.28);
    const flapGeo = new THREE.ExtrudeGeometry(flapShape, {
      depth: 0.9,
      bevelEnabled: true,
      bevelSegments: 6,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.08,
    });
    flapGeo.center();
    const flapMesh = new THREE.Mesh(flapGeo, deepBlueMat);
    flapMesh.position.set(0, 0.85, 0.03);
    backpackGroup.add(flapMesh);

    // 3. Futuristic Status LED Visor on Top Flap
    const visorGeo = new THREE.CapsuleGeometry(0.055, 0.68, 6, 12);
    const visorMesh = new THREE.Mesh(visorGeo, statusLedMat);
    visorMesh.rotation.z = Math.PI / 2;
    visorMesh.position.set(0, 0.9, 0.56);
    backpackGroup.add(visorMesh);

    // 4. Doraemon 4D-Pocket Inspired Front White Pouch
    const pocketShape = createRoundedRectShape(1.38, 1.0, 0.35);
    const pocketGeo = new THREE.ExtrudeGeometry(pocketShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelSegments: 6,
      steps: 1,
      bevelSize: 0.09,
      bevelThickness: 0.1,
    });
    pocketGeo.center();
    const pocketMesh = new THREE.Mesh(pocketGeo, whiteMat);
    pocketMesh.position.set(0, -0.42, 0.55);
    pocketMesh.castShadow = true;
    backpackGroup.add(pocketMesh);

    // 5. Red Collar Zipper Trim above front pocket
    const collarGeo = new THREE.CapsuleGeometry(0.045, 1.15, 6, 12);
    const collarMesh = new THREE.Mesh(collarGeo, collarRedMat);
    collarMesh.rotation.z = Math.PI / 2;
    collarMesh.position.set(0, 0.14, 0.58);
    backpackGroup.add(collarMesh);

    // 6. Golden Bell Zipper Charm
    const bellGroup = new THREE.Group();
    const bellSphere = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 24), goldBellMat);
    const bellRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.145, 0.025, 12, 24),
      goldBellMat
    );
    bellRing.rotation.x = Math.PI / 2;
    bellRing.position.y = -0.02;
    bellGroup.add(bellSphere, bellRing);
    bellGroup.position.set(0, 0.06, 0.72);
    backpackGroup.add(bellGroup);

    // 7. Top Carry Handle
    const handleGeo = new THREE.TorusGeometry(0.32, 0.065, 12, 24, Math.PI);
    const handleMesh = new THREE.Mesh(handleGeo, deepBlueMat);
    handleMesh.position.set(0, 1.24, -0.08);
    backpackGroup.add(handleMesh);

    // 8. Side Pockets (Left & Right)
    const sidePocketGeo = new THREE.CylinderGeometry(0.28, 0.26, 0.85, 20);
    const leftPocket = new THREE.Mesh(sidePocketGeo, whiteMat);
    leftPocket.position.set(-1.02, -0.45, 0);
    leftPocket.scale.set(0.55, 1, 1);
    backpackGroup.add(leftPocket);

    const rightPocket = new THREE.Mesh(sidePocketGeo, whiteMat);
    rightPocket.position.set(1.02, -0.45, 0);
    rightPocket.scale.set(0.55, 1, 1);
    backpackGroup.add(rightPocket);

    // 9. Padded Shoulder Straps on Back
    const strapShape = createRoundedRectShape(0.26, 1.55, 0.1);
    const strapGeo = new THREE.ExtrudeGeometry(strapShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.03,
      bevelThickness: 0.03,
    });
    strapGeo.center();

    const leftStrap = new THREE.Mesh(strapGeo, deepBlueMat);
    leftStrap.position.set(-0.55, -0.05, -0.62);
    leftStrap.rotation.x = 0.08;
    backpackGroup.add(leftStrap);

    const rightStrap = new THREE.Mesh(strapGeo, deepBlueMat);
    rightStrap.position.set(0.55, -0.05, -0.62);
    rightStrap.rotation.x = 0.08;
    backpackGroup.add(rightStrap);

    // 10. Cute Hovering "Forgetting Bird" Mini-Drone Companion
    const birdGroup = new THREE.Group();
    const birdBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 20, 20),
      whiteMat
    );
    const birdCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.185, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      skyBlueMat
    );
    const birdBeak = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.14, 12),
      goldBellMat
    );
    birdBeak.rotation.z = -Math.PI / 2;
    birdBeak.position.set(0.2, 0, 0);
    const wingGeo = new THREE.BoxGeometry(0.08, 0.03, 0.22);
    const leftWing = new THREE.Mesh(wingGeo, skyBlueMat);
    leftWing.position.set(-0.04, 0.02, 0.18);
    const rightWing = new THREE.Mesh(wingGeo, skyBlueMat);
    rightWing.position.set(-0.04, 0.02, -0.18);
    birdGroup.add(birdBody, birdCap, birdBeak, leftWing, rightWing);
    birdGroup.position.set(1.25, 1.25, 0.45);
    scene.add(birdGroup);

    // 11. Holographic Orbital Ring
    const orbitRingGeo = new THREE.TorusGeometry(1.75, 0.018, 12, 64);
    const orbitRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.35,
    });
    const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat);
    orbitRing.rotation.x = Math.PI / 2.3;
    orbitRing.position.y = -1.25;
    scene.add(orbitRing);

    // 12. Scan Laser Ring (visible during scan)
    const scanRingGeo = new THREE.TorusGeometry(1.48, 0.032, 16, 64);
    const scanRingMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0,
    });
    const scanRing = new THREE.Mesh(scanRingGeo, scanRingMat);
    scanRing.rotation.x = Math.PI / 2;
    scene.add(scanRing);

    // Pointer Interaction State
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = -0.25;
    let targetRotX = 0.08;
    let pointerDownTime = 0;

    const domElem = renderer.domElement;
    domElem.style.cursor = 'grab';

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      pointerDownTime = performance.now();
      domElem.style.cursor = 'grabbing';
      setHasInteracted(true);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      targetRotY += dx * 0.01;
      targetRotX = Math.max(-0.55, Math.min(0.55, targetRotX + dy * 0.008));
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerUp = () => {
      if (!isDragging) return;
      isDragging = false;
      domElem.style.cursor = 'grab';
      if (performance.now() - pointerDownTime < 200) {
        tapImpulseRef.current = 1;
        onBackpackTap?.();
      }
    };

    domElem.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // Animation Loop
    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!isDragging) {
        targetRotY += 0.0045;
      }

      backpackGroup.rotation.y += (targetRotY - backpackGroup.rotation.y) * 0.08;
      backpackGroup.rotation.x += (targetRotX - backpackGroup.rotation.x) * 0.08;

      // Tap bounce impulse
      if (tapImpulseRef.current > 0.01) {
        tapImpulseRef.current *= 0.9;
      } else {
        tapImpulseRef.current = 0;
      }

      const hoverY = Math.sin(t * 2.0) * 0.07 + tapImpulseRef.current * 0.16;
      backpackGroup.position.y = hoverY;
      const tapScale = 1 + tapImpulseRef.current * 0.06;
      backpackGroup.scale.set(tapScale, tapScale, tapScale);

      // Bell gentle sway
      bellGroup.rotation.z = Math.sin(t * 3.5) * 0.12 + tapImpulseRef.current * 0.4;

      // Bird companion orbit & wing flutter
      birdGroup.position.x = 1.25 + Math.cos(t * 1.4) * 0.15;
      birdGroup.position.y = 1.15 + Math.sin(t * 2.6) * 0.12;
      birdGroup.rotation.y = Math.sin(t * 1.4) * 0.3 - 0.5;
      leftWing.rotation.x = Math.sin(t * 14) * 0.45;
      rightWing.rotation.x = -Math.sin(t * 14) * 0.45;

      // Status LED & Scan Laser Ring
      if (scanPhaseRef.current === 'scanning') {
        statusLedMat.color.setHex(0x22d3ee);
        statusLedMat.emissive.setHex(0x06b6d4);
        statusLedMat.emissiveIntensity = 1.5 + Math.sin(t * 12) * 0.5;

        scanRingMat.opacity = 0.85;
        scanRing.position.y = Math.sin(t * 4.2) * 1.15;
        const ringPulse = 1 + Math.sin(t * 8) * 0.04;
        scanRing.scale.set(ringPulse, ringPulse, 1);
      } else {
        scanRingMat.opacity = Math.max(0, scanRingMat.opacity - 0.08);
        if (isReadyRef.current) {
          statusLedMat.color.setHex(0x34d399);
          statusLedMat.emissive.setHex(0x10b981);
          statusLedMat.emissiveIntensity = 1.1;
          orbitRingMat.color.setHex(0x10b981);
        } else if (missingRef.current > 0) {
          statusLedMat.color.setHex(0xfbbf24);
          statusLedMat.emissive.setHex(0xf59e0b);
          statusLedMat.emissiveIntensity = 0.9 + Math.sin(t * 4) * 0.3;
          orbitRingMat.color.setHex(0x38bdf8);
        } else {
          statusLedMat.color.setHex(0x38bdf8);
          statusLedMat.emissive.setHex(0x0284c7);
          statusLedMat.emissiveIntensity = 0.8;
          orbitRingMat.color.setHex(0x38bdf8);
        }
      }

      orbitRing.rotation.z = t * 0.35;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      domElem.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.dispose();
    };
  }, [onBackpackTap]);

  const isScanning = scanPhase === 'scanning';
  const isReady = completionPercent === 100 && totalRequired > 0;

  return (
    <div className="relative flex flex-col items-center justify-between rounded-3xl border border-sky-200/80 bg-white/80 p-5 shadow-[0_20px_50px_rgba(14,165,233,0.12)] backdrop-blur-xl">
      {/* Top HUD Badges */}
      <div className="flex w-full items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/90 px-3 py-1 text-[11px] font-semibold tracking-wider text-sky-700 uppercase">
          <span
            className={`h-2 w-2 rounded-full ${
              isScanning
                ? 'animate-ping bg-cyan-500'
                : isReady
                ? 'bg-emerald-500'
                : 'animate-pulse bg-amber-400'
            }`}
          />
          {isScanning
            ? 'Scanning 4D Pocket...'
            : isReady
            ? 'All Systems Go'
            : `${missingCount} Missing`}
        </div>

        <span className="font-mono-tech inline-flex items-center gap-1 rounded-full bg-slate-100/90 px-2.5 py-1 text-[10px] font-medium text-slate-500">
          <RotateCw className="h-3 w-3 text-sky-500" />
          {hasInteracted ? '3D Active' : 'Drag to Rotate'}
        </span>
      </div>

      {/* 3D Canvas Container */}
      <div className="relative my-2 flex h-[280px] w-full items-center justify-center sm:h-[320px]">
        {/* Soft radial glow behind backpack */}
        <div
          className={`pointer-events-none absolute h-56 w-56 rounded-full blur-3xl transition-colors duration-700 ${
            isScanning
              ? 'bg-cyan-300/45'
              : isReady
              ? 'bg-emerald-300/40'
              : 'bg-sky-300/35'
          }`}
        />
        <div ref={mountRef} className="relative z-10 h-full w-full touch-none" />

        {/* Subtle Simulated Sensor Tag */}
        <div className="pointer-events-none absolute bottom-1 left-1/2 z-20 -translate-x-1/2 rounded-full border border-sky-100 bg-white/85 px-3 py-0.5 text-[10px] font-medium text-slate-500 shadow-xs backdrop-blur-xs">
          Simulated BLE 5.3 • Forgetting Bird Core
        </div>
      </div>

      {/* Primary Gadget Action Button */}
      <button
        type="button"
        onClick={onScanClick}
        disabled={isScanning}
        className={`group relative flex w-full cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-2xl px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-all duration-200 active:scale-[0.98] disabled:cursor-wait ${
          isScanning
            ? 'bg-gradient-to-r from-cyan-500 to-sky-500 shadow-cyan-500/30'
            : isReady
            ? 'bg-gradient-to-r from-emerald-500 to-sky-500 shadow-emerald-500/25 hover:brightness-105'
            : 'bg-gradient-to-r from-sky-500 via-blue-500 to-cyan-500 shadow-sky-500/30 hover:shadow-sky-500/45 hover:brightness-105'
        }`}
      >
        <ScanLine className={`h-5 w-5 ${isScanning ? 'animate-spin' : 'transition-transform group-hover:scale-110'}`} />
        <span>{isScanning ? 'Scanning Backpack...' : 'Scan My Bag'}</span>
        {!isScanning && <Sparkles className="h-4 w-4 opacity-80" />}
      </button>
    </div>
  );
};
