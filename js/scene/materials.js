// Materiales compartidos.
import * as THREE from 'three';

export function makeMaterials() {
  const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({
    color, roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1, ...o,
  });
  return {
    pearl: phys(0xffffff, { roughness: 0.36, sheen: 0.6, sheenColor: 0xdbe7ff, sheenRoughness: 0.5 }),
    line: phys(0xcfd8e6, { roughness: 0.45, clearcoat: 0.5 }),
    blue: phys(0x2563eb, { roughness: 0.22, iridescence: 0.45, iridescenceIOR: 1.5, iridescenceThicknessRange: [260, 520] }),
    blueSoft: phys(0x93c5fd),
    cyan: phys(0x06b6d4, { roughness: 0.22 }),
    green: phys(0x22c55e),
    steel: phys(0xb4c0d0, { metalness: 0.5, roughness: 0.3 }),
    stone: phys(0xb1b7c0, { roughness: 0.92, clearcoat: 0 }),
    wax: phys(0xffe9b8, { roughness: 0.5 }),
    red: phys(0xef4444),
    gold: phys(0xf5b82e, { metalness: 0.35, roughness: 0.25 }),
    orange: phys(0xf97316, { roughness: 0.22, iridescence: 0.3, iridescenceIOR: 1.4 }),
    white: phys(0xffffff, { roughness: 0.18, emissive: 0xffffff, emissiveIntensity: 0.15 }),
    lens: phys(0x0b1a3a, { roughness: 0.04, iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessRange: [320, 780] }),
    glow: new THREE.MeshBasicMaterial({ color: 0x22d3ee, toneMapped: false }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xbfdbfe, roughness: 0.06, transparent: true, opacity: 0.42, clearcoat: 1, depthWrite: false,
    }),
  };
}
