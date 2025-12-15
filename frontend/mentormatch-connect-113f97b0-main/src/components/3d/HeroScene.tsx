import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, PerspectiveCamera, Stars, Text, useScroll } from '@react-three/drei';
import { useRef, useMemo, useState } from 'react';
import * as THREE from 'three';
import { motion } from 'framer-motion-3d';

function Particles({ count = 2000 }) {
    const mesh = useRef<THREE.InstancedMesh>(null!);
    const { viewport, mouse } = useThree();

    const dummy = useMemo(() => new THREE.Object3D(), []);
    const particles = useMemo(() => {
        const temp = [];
        for (let i = 0; i < count; i++) {
            const t = Math.random() * 100;
            const factor = 20 + Math.random() * 100;
            const speed = 0.01 + Math.random() / 200;
            const xFactor = -50 + Math.random() * 100;
            const yFactor = -50 + Math.random() * 100;
            const zFactor = -50 + Math.random() * 100;
            temp.push({ t, factor, speed, xFactor, yFactor, zFactor, mx: 0, my: 0 });
        }
        return temp;
    }, [count]);

    useFrame((state) => {
        particles.forEach((particle, i) => {
            const { factor, speed, xFactor, yFactor, zFactor } = particle;
            particle.t += speed / 2;
            const a = Math.cos(particle.t) + Math.sin(particle.t * 1) / 10;
            const b = Math.sin(particle.t) + Math.cos(particle.t * 2) / 10;
            const s = Math.cos(particle.t);

            // Mouse interaction
            particle.mx += (mouse.x * 100 - particle.mx) * 0.02;
            particle.my += (mouse.y * 100 - particle.my) * 0.02;

            dummy.position.set(
                (particle.mx / 10) * a + xFactor + Math.cos((particle.t / 10) * factor) + (Math.sin(particle.t * 1) * factor) / 10,
                (particle.my / 10) * b + yFactor + Math.sin((particle.t / 10) * factor) + (Math.cos(particle.t * 2) * factor) / 10,
                (particle.my / 10) * b + zFactor + Math.cos((particle.t / 10) * factor) + (Math.sin(particle.t * 3) * factor) / 10
            );
            dummy.scale.set(s, s, s);
            dummy.rotation.set(s * 5, s * 5, s * 5);
            dummy.updateMatrix();
            mesh.current.setMatrixAt(i, dummy.matrix);
        });
        mesh.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
            <dodecahedronGeometry args={[0.2, 0]} />
            <meshPhongMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
        </instancedMesh>
    );
}

function FloatingShapes() {
    return (
        <Float speed={4} rotationIntensity={1} floatIntensity={2}>
            <mesh position={[1, -1, -2]}>
                <torusKnotGeometry args={[1, 0.3, 128, 16]} />
                <meshStandardMaterial
                    color="#4f46e5"
                    roughness={0.1}
                    metalness={0.8}
                    emissive="#4f46e5"
                    emissiveIntensity={0.2}
                />
            </mesh>
            <mesh position={[-2, 2, -5]}>
                <icosahedronGeometry args={[1.5, 0]} />
                <meshStandardMaterial
                    color="#ec4899"
                    roughness={0.1}
                    metalness={0.8}
                    emissive="#ec4899"
                    emissiveIntensity={0.2}
                    wireframe
                />
            </mesh>
            <mesh position={[3, 1, -4]}>
                <octahedronGeometry args={[1, 0]} />
                <meshStandardMaterial
                    color="#06b6d4"
                    roughness={0.1}
                    metalness={0.8}
                    emissive="#06b6d4"
                    emissiveIntensity={0.2}
                />
            </mesh>
        </Float>
    );
}

export default function HeroScene() {
    return (
        <div className="absolute inset-0 -z-10 h-full w-full bg-black">
            <Canvas dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
                <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
                <color attach="background" args={['#000000']} />
                <fog attach="fog" args={['#000000', 5, 30]} />

                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} />
                <spotLight position={[-10, -10, -10]} intensity={0.5} />

                <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                <Particles />
                <FloatingShapes />
            </Canvas>
        </div>
    );
}
