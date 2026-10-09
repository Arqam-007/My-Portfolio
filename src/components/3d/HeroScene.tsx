import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface NetworkNodeInfo {
  title: string;
  category: string;
  techs: string;
  color: string;
  coords: [number, number, number];
}

const NETWORK_NODES: NetworkNodeInfo[] = [
  {
    title: 'Frontend Architecture',
    category: 'WEB',
    techs: 'React · Next.js · TypeScript · Tailwind',
    color: '#6366f1',
    coords: [-4.2, 2.2, 0.5]
  },
  {
    title: 'Mobile Engineering',
    category: 'MOBILE',
    techs: 'React Native · Flutter · Expo · iOS/Android',
    color: '#38bdf8',
    coords: [4.4, 1.8, -0.5]
  },
  {
    title: 'Backend Systems',
    category: 'BACKEND',
    techs: 'Node.js · NestJS · Python · PostgreSQL · MongoDB',
    color: '#10b981',
    coords: [-3.8, -2.5, 1.0]
  },
  {
    title: 'Cloud & Infrastructure',
    category: 'CLOUD',
    techs: 'AWS · Docker · Kubernetes · Terraform',
    color: '#f59e0b',
    coords: [3.9, -2.4, -0.8]
  },
  {
    title: 'AI Intelligence',
    category: 'AI',
    techs: 'LLM Orchestration · Computer Vision · AI APIs',
    color: '#a855f7',
    coords: [0, 3.6, -1.2]
  },
  {
    title: 'DevOps & Reliability',
    category: 'DEVOPS',
    techs: 'CI/CD Pipelines · GitHub Actions · Prometheus',
    color: '#ec4899',
    coords: [0, -3.8, 0.8]
  }
];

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
  const [activeNode, setActiveNode] = useState<NetworkNodeInfo | null>(null);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    if (!isWebGLSupported()) {
      setIsSupported(false);
      return;
    }

    try {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        setIsSupported(false);
        return;
      }
    } catch {
      // ignore
    }

    const container = mountRef.current;
    if (!container) return;

    let isMounted = true;
    let animationFrameId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let clock: THREE.Clock | null = null;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    try {
      const width = container.clientWidth > 0 ? container.clientWidth : (window.innerWidth || 800);
      const height = container.clientHeight > 0 ? container.clientHeight : 600;

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x08090d, 0.032);

      const camera = new THREE.PerspectiveCamera(45, width / Math.max(height, 1), 0.1, 100);
      camera.position.z = 15;

      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.75));
      renderer.setSize(width, height);
      container.appendChild(renderer.domElement);

      clock = new THREE.Clock();

      // 1. Central Abstract Geometric Structure (Floating Crystal Cage)
      const coreGroup = new THREE.Group();
      scene.add(coreGroup);

      const coreGeometry = new THREE.IcosahedronGeometry(2.6, 1);
      const coreWireframe = new THREE.WireframeGeometry(coreGeometry);
      const coreMaterial = new THREE.LineBasicMaterial({
        color: 0x6366f1,
        transparent: true,
        opacity: 0.38
      });
      const coreLine = new THREE.LineSegments(coreWireframe, coreMaterial);
      coreGroup.add(coreLine);

      // Inner glowing octahedron
      const innerGeom = new THREE.OctahedronGeometry(1.3, 0);
      const innerMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.45
      });
      const innerMesh = new THREE.Mesh(innerGeom, innerMat);
      coreGroup.add(innerMesh);

      // Digital concentric orbital rings
      const ringGeom = new THREE.TorusGeometry(3.6, 0.02, 16, 80);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x818cf8,
        transparent: true,
        opacity: 0.25
      });
      const ring1 = new THREE.Mesh(ringGeom, ringMat);
      ring1.rotation.x = Math.PI / 3;
      coreGroup.add(ring1);

      const ring2 = new THREE.Mesh(ringGeom, ringMat);
      ring2.rotation.y = Math.PI / 4;
      coreGroup.add(ring2);

      // 2. Interactive Engineering Network Nodes in 3D Space
      const nodesGroup = new THREE.Group();
      scene.add(nodesGroup);

      const nodeMeshes: { mesh: THREE.Mesh; info: NetworkNodeInfo }[] = [];
      const nodeSphereGeom = new THREE.SphereGeometry(0.24, 16, 16);

      NETWORK_NODES.forEach((info) => {
        const mat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(info.color),
          transparent: true,
          opacity: 0.85
        });
        const mesh = new THREE.Mesh(nodeSphereGeom, mat);
        mesh.position.set(...info.coords);

        // Add small wireframe halo to each node
        const haloGeom = new THREE.SphereGeometry(0.38, 8, 8);
        const haloMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(info.color),
          wireframe: true,
          transparent: true,
          opacity: 0.3
        });
        const halo = new THREE.Mesh(haloGeom, haloMat);
        mesh.add(halo);

        nodesGroup.add(mesh);
        nodeMeshes.push({ mesh, info });
      });

      // 3. Lines connecting Core to Network Nodes
      const networkLinePositions = new Float32Array(NETWORK_NODES.length * 6);
      NETWORK_NODES.forEach((info, idx) => {
        networkLinePositions[idx * 6] = 0;
        networkLinePositions[idx * 6 + 1] = 0;
        networkLinePositions[idx * 6 + 2] = 0;
        networkLinePositions[idx * 6 + 3] = info.coords[0];
        networkLinePositions[idx * 6 + 4] = info.coords[1];
        networkLinePositions[idx * 6 + 5] = info.coords[2];
      });
      const networkLineGeom = new THREE.BufferGeometry();
      networkLineGeom.setAttribute('position', new THREE.BufferAttribute(networkLinePositions, 3));
      const networkLineMat = new THREE.LineBasicMaterial({
        color: 0x4f46e5,
        transparent: true,
        opacity: 0.28
      });
      const networkLines = new THREE.LineSegments(networkLineGeom, networkLineMat);
      scene.add(networkLines);

      // 4. Ambient Particle Swarm
      const particleCount = isMobile ? 35 : 80;
      const positions = new Float32Array(particleCount * 3);
      const velocities: { x: number; y: number; z: number }[] = [];

      for (let i = 0; i < particleCount; i++) {
        const radius = 3.8 + Math.random() * 6.5;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);

        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = radius * Math.cos(phi);

        velocities.push({
          x: (Math.random() - 0.5) * 0.004,
          y: (Math.random() - 0.5) * 0.004,
          z: (Math.random() - 0.5) * 0.004
        });
      }

      const particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particleMaterial = new THREE.PointsMaterial({
        color: 0x818cf8,
        size: isMobile ? 0.12 : 0.15,
        transparent: true,
        opacity: 0.75
      });
      const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
      scene.add(particleSystem);

      // Mouse & Pointer Reactivity
      let targetMouseX = 0;
      let targetMouseY = 0;
      let currentMouseX = 0;
      let currentMouseY = 0;

      const handleMouseMove = (e: MouseEvent) => {
        const windowHalfX = window.innerWidth / 2;
        const windowHalfY = window.innerHeight / 2;
        targetMouseX = (e.clientX - windowHalfX) * 0.0005;
        targetMouseY = (e.clientY - windowHalfY) * 0.0005;
      };

      window.addEventListener('mousemove', handleMouseMove, { passive: true });

      const handleResize = () => {
        if (!container || !renderer || !camera) return;
        const w = container.clientWidth > 0 ? container.clientWidth : (window.innerWidth || 800);
        const h = container.clientHeight > 0 ? container.clientHeight : 600;
        camera.aspect = w / Math.max(h, 1);
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };

      window.addEventListener('resize', handleResize);

      const animate = () => {
        if (!isMounted) return;
        animationFrameId = requestAnimationFrame(animate);

        try {
          if (!clock || !renderer) return;
          const elapsedTime = clock.getElapsedTime();

          currentMouseX += (targetMouseX - currentMouseX) * 0.04;
          currentMouseY += (targetMouseY - currentMouseY) * 0.04;

          coreGroup.rotation.x = elapsedTime * 0.06 + currentMouseY;
          coreGroup.rotation.y = elapsedTime * 0.09 + currentMouseX;
          innerMesh.rotation.y = -elapsedTime * 0.18;
          innerMesh.rotation.z = elapsedTime * 0.12;

          ring1.rotation.z = elapsedTime * 0.1;
          ring2.rotation.z = -elapsedTime * 0.08;

          // Bob nodes gently in place
          nodeMeshes.forEach((item, i) => {
            item.mesh.position.y = item.info.coords[1] + Math.sin(elapsedTime * 1.6 + i) * 0.08;
            item.mesh.rotation.y = elapsedTime * 0.3;
          });

          // Drift particles
          const posAttr = particleGeometry.attributes.position as THREE.BufferAttribute;
          const posArray = posAttr.array as Float32Array;
          for (let i = 0; i < particleCount; i++) {
            posArray[i * 3] += velocities[i].x;
            posArray[i * 3 + 1] += velocities[i].y;
            posArray[i * 3 + 2] += velocities[i].z;

            const distSq =
              posArray[i * 3] * posArray[i * 3] +
              posArray[i * 3 + 1] * posArray[i * 3 + 1] +
              posArray[i * 3 + 2] * posArray[i * 3 + 2];

            if (distSq > 95 || distSq < 9) {
              velocities[i].x *= -1;
              velocities[i].y *= -1;
              velocities[i].z *= -1;
            }
          }
          posAttr.needsUpdate = true;

          camera.position.x = currentMouseX * 3.2;
          camera.position.y = -currentMouseY * 3.2;
          camera.lookAt(scene.position);

          renderer.render(scene, camera);
        } catch (frameErr) {
          console.warn('HeroScene frame error:', frameErr);
          cancelAnimationFrame(animationFrameId);
        }
      };

      animate();

      return () => {
        isMounted = false;
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('resize', handleResize);
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        try {
          if (renderer && renderer.domElement) {
            renderer.domElement.remove();
            renderer.dispose();
          }
        } catch {
          // ignore
        }
      };
    } catch (e) {
      console.warn('WebGL init failed, using CSS glow fallback.', e);
      setIsSupported(false);
    }
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden select-none z-0">
      {/* Three.js Canvas Container */}
      <div ref={mountRef} className="w-full h-full opacity-70 md:opacity-85" />

      {/* Interactive Node Pill Overlay for Desktop (Pointer clickable tags) */}
      <div className="absolute inset-0 pointer-events-auto hidden md:block z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative w-full h-full">
          {/* Interactive node indicator pins in desktop space */}
          {NETWORK_NODES.map((node) => (
            <div
              key={node.title}
              onMouseEnter={() => setActiveNode(node)}
              onMouseLeave={() => setActiveNode(null)}
              className="absolute group cursor-pointer transition-all duration-300"
              style={{
                top: `${node.coords[1] > 0 ? 30 - node.coords[1] * 5 : 68 - node.coords[1] * 5}%`,
                left: `${node.coords[0] < 0 ? 12 + node.coords[0] * 2 : 82 + (node.coords[0] - 3.8) * 2}%`
              }}
            >
              <div className="relative flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full animate-ping absolute -left-0.5"
                  style={{ backgroundColor: node.color }}
                />
                <span
                  className="w-2.5 h-2.5 rounded-full relative z-10 border border-white/60 shadow-lg"
                  style={{ backgroundColor: node.color }}
                />
                <span className="text-[11px] font-mono font-semibold text-zinc-300 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded border border-white/10 group-hover:text-white group-hover:border-indigo-400/50 transition-colors">
                  {node.category}
                </span>
              </div>

              {/* Tooltip on hover */}
              <div className="absolute top-6 left-0 w-64 p-3 rounded-xl bg-[#0d1017]/95 border border-white/15 backdrop-blur-xl shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30 space-y-1">
                <div className="text-xs font-bold text-white flex items-center justify-between">
                  <span>{node.title}</span>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: node.color }} />
                </div>
                <div className="text-[11px] font-mono text-zinc-400">{node.techs}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ambient Lighting Gradients */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-32 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 left-1/3 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-transparent to-[#08090d]/60 pointer-events-none" />
    </div>
  );
};
