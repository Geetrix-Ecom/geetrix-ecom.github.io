"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type JewelryVariant = "solitaire" | "cluster";

interface Diamond3DCanvasProps {
  variant: JewelryVariant;
  className?: string;
}

function createBrilliantDiamondGeometry(radius: number): THREE.BufferGeometry {
  // Lathe profile for classic round brilliant-cut diamond (table, crown, girdle, pavilion)
  const pts = [
    new THREE.Vector2(0.001, radius * 0.42),
    new THREE.Vector2(radius * 0.56, radius * 0.42),
    new THREE.Vector2(radius * 0.98, radius * 0.14),
    new THREE.Vector2(radius * 1.0, radius * 0.06),
    new THREE.Vector2(radius * 0.96, -radius * 0.02),
    new THREE.Vector2(0.001, -radius * 0.78),
  ];
  const geo = new THREE.LatheGeometry(pts, 16);
  geo.computeVertexNormals();
  return geo;
}

export function Diamond3DCanvas({ variant, className = "" }: Diamond3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(Math.max(container.clientWidth, 1), Math.max(container.clientHeight, 1), false);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 1.35;

    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      40
    );
    camera.position.set(0, 0.55, 5.2);
    camera.lookAt(0, 0.1, 0);

    // Studio Jewelry Lighting
    scene.add(new THREE.AmbientLight("#fff8f0", 0.6));
    const keyLight = new THREE.DirectionalLight("#ffffff", 2.8);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const warmRim = new THREE.PointLight("#e8cfa0", 14, 15, 1.5);
    warmRim.position.set(-3.5, 2.5, -2.5);
    scene.add(warmRim);

    const diamondSpark = new THREE.PointLight("#dceeff", 12, 12, 1.6);
    diamondSpark.position.set(2.5, 3.0, 3.5);
    scene.add(diamondSpark);

    // PBR Materials
    const roseGoldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#e0a97e"),
      roughness: 0.14,
      metalness: 0.96,
      clearcoat: 0.6,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.6,
    });

    const platinumMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#eceff2"),
      roughness: 0.16,
      metalness: 0.98,
      envMapIntensity: 1.5,
    });

    const diamondMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f6fbff"),
      roughness: 0.02,
      metalness: 0.05,
      transmission: 0.88,
      ior: 2.417,
      thickness: 1.2,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      flatShading: true,
      envMapIntensity: 2.4,
    });

    const ringGroup = new THREE.Group();
    scene.add(ringGroup);

    // 18K Rose Gold Band
    const bandGeo = new THREE.TorusGeometry(1.02, 0.095, 28, 84);
    const bandMesh = new THREE.Mesh(bandGeo, roseGoldMat);
    bandMesh.position.y = -0.18;
    ringGroup.add(bandMesh);

    // Cathedral Collar
    const colletGeo = new THREE.CylinderGeometry(0.28, 0.2, 0.24, 24);
    const colletMesh = new THREE.Mesh(colletGeo, roseGoldMat);
    colletMesh.position.y = 0.94;
    ringGroup.add(colletMesh);

    if (variant === "solitaire") {
      // 4 Platinum Prongs
      const prongGeo = new THREE.CylinderGeometry(0.032, 0.028, 0.34, 12);
      const angles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
      angles.forEach((ang) => {
        const prong = new THREE.Mesh(prongGeo, platinumMat);
        prong.position.set(Math.cos(ang) * 0.32, 1.12, Math.sin(ang) * 0.32);
        ringGroup.add(prong);
      });

      // Center Solitaire Diamond
      const mainDiamondGeo = createBrilliantDiamondGeometry(0.42);
      const mainDiamond = new THREE.Mesh(mainDiamondGeo, diamondMat);
      mainDiamond.position.y = 1.22;
      ringGroup.add(mainDiamond);
    } else {
      // Cluster Halo Ring: Center Diamond + 6 Surrounding Diamonds
      const centerGeo = createBrilliantDiamondGeometry(0.26);
      const centerMesh = new THREE.Mesh(centerGeo, diamondMat);
      centerMesh.position.y = 1.22;
      ringGroup.add(centerMesh);

      const haloGeo = createBrilliantDiamondGeometry(0.16);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const stone = new THREE.Mesh(haloGeo, diamondMat);
        stone.position.set(Math.cos(a) * 0.3, 1.18, Math.sin(a) * 0.3);
        ringGroup.add(stone);
      }

      // 4 outer platinum prongs
      const prongGeo = new THREE.CylinderGeometry(0.03, 0.026, 0.3, 12);
      [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75].forEach((ang) => {
        const prong = new THREE.Mesh(prongGeo, platinumMat);
        prong.position.set(Math.cos(ang) * 0.42, 1.12, Math.sin(ang) * 0.42);
        ringGroup.add(prong);
      });
    }

    const ro = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    ro.observe(container);

    let rafId = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = (now - startTime) / 1000;

      // Scroll-driven rotation & tilt based on section position in viewport
      const rect = container.getBoundingClientRect();
      const vh = Math.max(window.innerHeight, 1);
      const scrollProgress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));

      const baseYaw = variant === "solitaire" ? -0.45 : 0.35;
      ringGroup.rotation.y = baseYaw + scrollProgress * Math.PI * 1.65 + elapsed * 0.28;
      ringGroup.rotation.x = 0.28 + Math.sin(scrollProgress * Math.PI) * 0.25;
      ringGroup.position.y = Math.sin(elapsed * 1.5) * 0.05;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      envTarget.dispose();
      pmrem.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach((mat) => mat?.dispose());
        }
      });
      renderer.dispose();
    };
  }, [variant]);

  return <div ref={containerRef} className={`w-full h-full ${className}`} />;
}
