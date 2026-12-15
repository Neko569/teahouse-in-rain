import * as THREE from 'three';
import { toon, glow } from './core.js';
import * as T from './textures.js';

/* Shared cel-shaded material library. */

export const leafBananaMap = T.leafTexture('banana');
export const leafBambooMap = T.leafTexture('bamboo');
export const leafSmallMap = T.leafTexture('small');

export const M = {
  /* masonry */
  brick: toon(0xffffff, { map: T.brickTex }),
  brickShade: toon(0xa9b6c8, { map: T.brickTex }),
  plaster: toon(0xf2f6fb, { map: T.plasterTex }),
  plasterWarm: toon(0xffe9cf, { map: T.plasterTex }),
  stonePale: toon(0xd2dbe6, { map: T.stoneTex }),
  stoneLight: toon(0xa8b8ca, { map: T.stoneTex }),
  stoneMid: toon(0x7b8ea5, { map: T.stoneTex }),
  stoneDark: toon(0x50647e, { map: T.stoneTex }),
  stoneDeep: toon(0x34465f, { map: T.stoneTex }),

  /* timber */
  woodDeep: toon(0x684431, { map: T.woodTex }),
  woodMid: toon(0x946040, { map: T.woodTex }),
  woodLight: toon(0xc49260, { map: T.woodTex }),
  woodPale: toon(0xdab98b, { map: T.woodTex }),
  woodRed: toon(0x9c4b37, { map: T.woodTex }),
  woodRedDark: toon(0x71342a, { map: T.woodTex }),
  woodBlack: toon(0x3c2a22, { map: T.woodTex }),
  woodGreen: toon(0x3f6a5c, { map: T.woodTex }),

  /* roof */
  tileDark: toon(0x344966, { map: T.stoneTex }),
  tileMid: toon(0x4f6a8d, { map: T.stoneTex }),
  tileLight: toon(0x8ba3c0, { map: T.stoneTex }),
  tileShadow: toon(0x1e2d47, { map: T.stoneTex }),

  /* metal & misc */
  metalDark: toon(0x202a3d),
  metalGray: toon(0x46566e),
  metalPale: toon(0x8a9bb2),
  black: toon(0x0c1220),
  gold: toon(0xd8ab5e, { emissive: 0x2c1b06 }),
  goldDark: toon(0x9a7438, { emissive: 0x140b02 }),
  ceramicBlue: toon(0x4f7fa8),
  ceramicWhite: toon(0xe5ebf2),
  ceramicDark: toon(0x2e3f5c),
  ceramicGreen: toon(0x5c9c8e),
  ceramicRed: toon(0xb65846),
  ceramicCream: toon(0xead9bd),
  paper: toon(0xfff0d0, { emissive: 0x3b2410 }),
  clothIndigo: toon(0x24386a),
  clothRed: toon(0xb6483e),
  clothCream: toon(0xe9d9b8),
  soil: toon(0x2c2622),
  mossA: toon(0x2f6354),
  mossB: toon(0x3f7c5f),
  mossC: toon(0x24504b),
  bambooStalk: toon(0x5c9a6f),
  bambooStalkDark: toon(0x3d755c),
  bambooNode: toon(0x8dbb82),
  bananaTrunk: toon(0x6d8a55),
  leafBanana: toon(0xffffff, { map: leafBananaMap, side: THREE.DoubleSide, alphaTest: 0.42 }),
  leafBamboo: toon(0xffffff, { map: leafBambooMap, side: THREE.DoubleSide, alphaTest: 0.4 }),
  leafSmall: toon(0xffffff, { map: leafSmallMap, side: THREE.DoubleSide, alphaTest: 0.4 }),
  flowerPink: toon(0xff8fbf, { emissive: 0x3a0d22 }),
  flowerYellow: toon(0xffd56e, { emissive: 0x3a2606 }),
  flowerBlue: toon(0x7fc8ff, { emissive: 0x0a2440 }),
  lanternFrame: toon(0x2a1712),
  lanternGold: toon(0xd7a14d, { emissive: 0x3a2206 }),
  wire: toon(0x0c1322),
  cable: toon(0x121a2c),

  /* wet / glass */
  water: new THREE.MeshStandardMaterial({
    color: 0x123554,
    roughness: 0.04,
    metalness: 0.75,
    transparent: true,
    opacity: 0.86,
    envMapIntensity: 2.2,
  }),
  glass: new THREE.MeshStandardMaterial({
    color: 0x8adfff,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.28,
    envMapIntensity: 1.8,
    depthWrite: false,
  }),
  glassWarm: new THREE.MeshStandardMaterial({
    color: 0xffcf8a,
    roughness: 0.1,
    metalness: 0.1,
    transparent: true,
    opacity: 0.3,
    envMapIntensity: 1.5,
    depthWrite: false,
  }),
  plasticDark: toon(0x1a2134),
  plasticWhite: toon(0xdde5ef),
  plasticCyan: toon(0x38b7cf, { emissive: 0x0b3a48 }),
  plasticPink: toon(0xd6549d, { emissive: 0x42112f }),
  plasticYellow: toon(0xe9bf58, { emissive: 0x3a2a08 }),
};

/* Emissive paper / screen materials (each own instance) */
export const G = {
  paperWarm: (intensity = 1.55) => new THREE.MeshBasicMaterial({ map: T.paperTex, color: new THREE.Color(intensity, intensity * 0.92, intensity * 0.8) }),
  coolPanel: (intensity = 1.5) => glow(0x7fe8ff, intensity),
  warmStrip: (intensity = 1.7) => glow(0xffd18a, intensity),
  redDeep: (intensity = 1.2) => glow(0xd23c2e, intensity),
};

export function standardWaterDeep() {
  return M.water;
}
