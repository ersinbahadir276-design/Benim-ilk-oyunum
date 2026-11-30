// Distance / low-quality LOD of Kael: the same sculpt as hero.mjs, simplified to a lower triangle budget.
// Colours, gloss/metal/glow, normals and skin weights are baked per vertex after simplification, so nothing is smeared.
// Used in game when the camera is far from the hero or the quality tier is low (src/31-hero.js, HLOD).
import hero from './hero.mjs';
export default function heroLod(ALL) { const d = hero(ALL); return { ...d, name: 'heroLod', tris: 8000, err: 0.004 }; }
