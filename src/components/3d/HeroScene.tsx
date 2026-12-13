import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function isWebGLSupported(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export const HeroScene: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    if (!isWebGLSupported()) {
      setIsSupported(false);
      return;
    }

    try {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        setIsSupported(false);
        return;
      }
    } catch {
      // ignore
    }

    const container = mountRef.current;
    if (!container) return;

    let isMounted = true;
    let animId = 0;
    let isVisible = true;
    let renderer: THREE.WebGLRenderer | null = null;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    try {
      const width = container.clientWidth > 0 ? container.clientWidth : (window.innerWidth || 1200);
      const height = container.clientHeight > 0 ? container.clientHeight : 700;

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0xf3f0e8, 0.035);

      const camera = new THREE.PerspectiveCamera(40, width / Math.max(height, 1), 0.1, 100);
      camera.position.z = 13;

      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5));
      renderer.setSize(width, height);
      container.appendChild(renderer.domElement);

      // Root group for subtle parallax shift
      const sceneGroup = new THREE.Group();
      scene.add(sceneGroup);

      // 1. Sleek architectural geometric armature (Isohedral Wireframe Polyhedron)
      const coreGroup = new THREE.Group();
      // Shift slightly right on desktop to align behind/around portrait area
      coreGroup.position.set(isMobile ? 0 : 3.2, 0, 0);
      sceneGroup.add(coreGroup);

      const icosaGeom = new THREE.IcosahedronGeometry(2.8, 1);
      const wireframeGeom = new THREE.WireframeGeometry(icosaGeom);
      const wireframeMat = new THREE.LineBasicMaterial({
        color: 0x4b5e14,
        transparent: true,
        opacity: 0.18
      });
      const wireframeMesh = new THREE.LineSegments(wireframeGeom, wireframeMat);
      coreGroup.add(wireframeMesh);

      // Inner subtle coordinate diamond
      const octaGeom = new THREE.OctahedronGeometry(1.4, 0);
      const octaMat = new THREE.MeshBasicMaterial({
        color: 0x14150f,
        wireframe: true,
        transparent: true,
        opacity: 0.16
      });
      const octaMesh = new THREE.Mesh(octaGeom, octaMat);
      coreGroup.add(octaMesh);

      // Orbital hairline rings
      const ringGeom = new THREE.TorusGeometry(3.6, 0.015, 12, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x4b5e14,
        transparent: true,
        opacity: 0.14
      });
      const ring1 = new THREE.Mesh(ringGeom, ringMat);
      ring1.rotation.x = Math.PI / 3;
      coreGroup.add(ring1);

      const ring2 = new THREE.Mesh(ringGeom, ringMat);
      ring2.rotation.y = Math.PI / 4;
      coreGroup.add(ring2);

      // 2. Vertex Nodes on icosahedron
      const nodeGeom = new THREE.SphereGeometry(0.06, 8, 8);
      const nodeMat = new THREE.MeshBasicMaterial({
        color: 0x4b5e14,
        transparent: true,
        opacity: 0.45
      });

      const positionAttribute = icosaGeom.getAttribute('position');
      const uniquePoints = new Set<string>();
      const nodeGroup = new THREE.Group();
      coreGroup.add(nodeGroup);

      for (let i = 0; i < positionAttribute.count; i++) {
        const x = positionAttribute.getX(i);
        const y = positionAttribute.getY(i);
        const z = positionAttribute.getZ(i);
        const key = `${x.toFixed(2)}_${y.toFixed(2)}_${z.toFixed(2)}`;
        if (!uniquePoints.has(key)) {
          uniquePoints.add(key);
          const node = new THREE.Mesh(nodeGeom, nodeMat);
          node.position.set(x, y, z);
          nodeGroup.add(node);
        }
      }

      // 3. Ambient Structural Star Dust (restrained count)
      const particleCount = isMobile ? 25 : 60;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 16;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
      }
      const partGeom = new THREE.BufferGeometry();
      partGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const partMat = new THREE.PointsMaterial({
        color: 0x4b5e14,
        size: 0.05,
        transparent: true,
        opacity: 0.25
      });
      const particles = new THREE.Points(partGeom, partMat);
      scene.add(particles);

      // Smooth pointer following
      let targetRotX = 0;
      let targetRotY = 0;

      const handleMouseMove = (e: MouseEvent) => {
        const normX = (e.clientX / window.innerWidth) * 2 - 1;
        const normY = -(e.clientY / window.innerHeight) * 2 + 1;
        targetRotY = normX * 0.25;
        targetRotX = -normY * 0.2;
      };

      window.addEventListener('mousemove', handleMouseMove, { passive: true });

      // Resize observer
      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || 700;
        camera.aspect = w / Math.max(h, 1);
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      // Intersection Observer to stop render loop when scrolled past Hero
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
          });
        },
        { threshold: 0.05 }
      );
      observer.observe(container);

      // Animation Loop
      const animate = () => {
        if (!isMounted) return;
        animId = requestAnimationFrame(animate);

        if (!isVisible) return; // Save 100% GPU when out of view

        // Smooth rotation
        coreGroup.rotation.y += 0.002;
        ring1.rotation.z += 0.0015;
        ring2.rotation.z -= 0.0012;

        // Smooth mouse damping
        sceneGroup.rotation.y += (targetRotY - sceneGroup.rotation.y) * 0.04;
        sceneGroup.rotation.x += (targetRotX - sceneGroup.rotation.x) * 0.04;

        if (renderer) {
          renderer.render(scene, camera);
        }
      };

      animate();

      return () => {
        isMounted = false;
        cancelAnimationFrame(animId);
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('resize', handleResize);
        observer.disconnect();

        if (container && renderer && renderer.domElement) {
          try {
            container.removeChild(renderer.domElement);
          } catch {
            // ignore
          }
        }
        renderer?.dispose();
        scene.clear();
      };
    } catch {
      setIsSupported(false);
    }
  }, []);

  if (!isSupported) {
    return (
      <div
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_80%_60%_at_70%_40%,rgba(200,255,61,0.22),transparent_70%)]"
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden"
      aria-hidden="true"
    />
  );
};
