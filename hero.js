// The light that belongs to the characters. A film set has lamps that only fall on the actors: a warm key beside the camera, a cool fill,
// and an edge light from behind that cuts them out of the background. It wraps softly round a face and no hard shadow ever lies across it.
// Also here: shadows that are sharp where something touches the ground and soft further away, and edges that shade round instead of faceted.
import * as T from './lib/three.module.js';

// ---------- soft shadows, for everything ----------
// First look how far away whatever blocks the light is, then blur by that much. shadowRadius above 8 means a sun of that size; below it, a lamp with an even soft edge.
const SOFT = `
  float ign( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( .06711056, .00583715 ) ) ) ); }
  float softShadow( sampler2D m, vec2 size, float rad, vec3 c ) {
    float a0 = ign( gl_FragCoord.xy ) * 6.2831853, far = rad > 8. ? rad * .001 : 0., wide = rad > 8. ? .0065 : rad / size.x, d = 0., n = 0.;
    if ( far > 0. ) { for ( int i = 0; i < 12; i ++ ) { float r = sqrt( ( float( i ) + .5 ) / 12. ) * wide, a = a0 + float( i ) * 2.399963; float z = unpackRGBAToDepth( texture2D( m, c.xy + vec2( cos( a ), sin( a ) ) * r ) ); if ( z < c.z - r * .36 ) { d += z; n += 1.; } }
      if ( n < .5 ) return 1.; wide = clamp( ( c.z - d / n ) * far, 1.3 / size.x, wide ); }
    float s = 0.; for ( int i = 0; i < 16; i ++ ) { float r = sqrt( ( float( i ) + .5 ) / 16. ) * wide, a = a0 + float( i ) * 2.399963; vec2 u = ( c.xy + vec2( cos( a ), sin( a ) ) * r ); s += smoothstep( -.00035, .00035, unpackRGBAToDepth( texture2D( m, u ) ) - c.z + r * .36 ); }
    return s / 16.;
  }
`;
{ const k = 'shadowmap_pars_fragment', was = T.ShaderChunk[k], a = was.indexOf('float getShadow('), b = was.indexOf('if ( frustumTest ) {', a), c = was.indexOf('return mix( 1.0, shadow, shadowIntensity )', b);
  if (a > 0 && b > 0 && c > 0) T.ShaderChunk[k] = was.slice(0, a) + SOFT + was.slice(a, b) + 'if ( frustumTest ) shadow = softShadow( shadowMap, shadowMapSize, shadowRadius, shadowCoord.xyz );\n' + was.slice(c); }

// ---------- the characters' own lights ----------
const V = () => ({ value: new T.Vector3(0, 0, 1) }), C = (c) => ({ value: new T.Color(c) });
const RIG = { uHM: { value: new T.Vector2(0.6, 0.4) },  uHK: C('#000'), uHKd: V(), uHF: C('#000'), uHFd: V(), uHR: C('#000'), uHRd: V(), uHS: C('#8a7c8c') };
const PARS = `
  uniform vec2 uHM; uniform vec3 uHK, uHKd, uHF, uHFd, uHR, uHRd, uHS, uSkin; uniform float uCloth, uRimK; varying vec3 vHP; float hSkin;
  // light that goes a little way round the corner. On skin the red goes furthest, which is what makes it look alive and not like clay.
  vec3 heroWrap( float d ) { vec3 w = mix( vec3( .28 ), vec3( .52, .32, .26 ), hSkin ); return pow( clamp( ( d + w ) / ( 1. + w ), 0., 1. ), 1. + w ); }
  vec3 heroShade( float s ) { return mix( uHS, vec3( 1. ), s ); }
  void RE_Direct_Hero( const in IncidentLight l, const in vec3 p, const in vec3 n, const in vec3 v, const in vec3 cc, const in PhysicalMaterial m, inout ReflectedLight o ) {
    float d = dot( n, l.direction ); vec3 lc = mix( l.color, vec3( dot( l.color, vec3( .3, .55, .15 ) ) ), uHM.y ) * uHM.x; o.directDiffuse += heroWrap( d ) * lc * BRDF_Lambert( m.diffuseColor ); o.directSpecular += saturate( d ) * lc * BRDF_GGX( l.direction, v, n, m ); }
  #undef RE_Direct
  #define RE_Direct RE_Direct_Hero
`;
const LAMPS = () => T.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? get(?:Point)?Shadow\([^;]*) : 1\.0;/g, 'directLight.color *= heroShade( $1 : 1.0 );');
const AFTER = `#include <lights_fragment_end>
  { vec3 hv = normalize( vViewPosition ), hn = normal; vec3 al = BRDF_Lambert( material.diffuseColor );
    reflectedLight.directDiffuse += al * ( uHK * heroWrap( dot( hn, uHKd ) ) + uHF * heroWrap( dot( hn, uHFd ) ) );
    vec3 hh = normalize( uHKd + hv ); reflectedLight.directSpecular += uHK * pow( saturate( dot( hn, hh ) ), mix( 60., 14., material.roughness ) ) * mix( .10, .025, material.roughness );
    float e = 1. - saturate( dot( hn, hv ) ), back = saturate( dot( hn, uHRd ) * .75 + .35 ); reflectedLight.directSpecular += uHR * uRimK * ( smoothstep( .45, 1., e ) * back + saturate( dot( hn, uHRd ) ) * .22 ) * ( .25 + material.diffuseColor ); }`;
// Cloth is woven: tiny ridges close up, a soft bloom of light at the edges. Hands and faces are left smooth.
const WEAVE = `#include <normal_fragment_maps>
  if ( uCloth > 0. ) { vec3 q = vHP * 130.; float f = max( length( fwidth( q ) ), .001 ), k = uCloth * ( 1. - hSkin ) * smoothstep( .8, .3, f ); if ( k > .01 ) { vec3 b = vec3( sin( q.y + q.x * .5 ), sin( q.x - q.y * .5 + q.z ), sin( q.z * 1.1 + q.y ) ); normal = normalize( normal + b * .07 * k ); } }`;
/** Puts a material in the characters' light. Works on top of whatever the material already does to its own colours and bumps. */
export function hero(m, { skin = null, cloth = 0, rim = 1 } = {}) {
  if (m.userData.hero || !m.isMeshStandardMaterial) return m; m.userData.hero = 1; const before = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m), own = { uSkin: { value: skin ? new T.Color().setRGB(...skin, T.SRGBColorSpace) : new T.Color(-9, -9, -9) }, uCloth: { value: cloth }, uRimK: { value: rim } };
  m.onBeforeCompile = function (s, r) { before.call(this, s, r); Object.assign(s.uniforms, RIG, own);
    s.vertexShader = 'varying vec3 vHP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + PARS).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  hSkin = 1. - smoothstep( .05, .16, distance( normalize( diffuseColor.rgb + .001 ), normalize( uSkin + .001 ) ) + abs( dot( diffuseColor.rgb - uSkin, vec3( .3333 ) ) ) * .35 );\n' + WEAVE.replace('#include <normal_fragment_maps>', '')).replace('#include <lights_fragment_begin>', LAMPS()).replace('#include <lights_fragment_end>', AFTER); };
  m.customProgramCacheKey = () => 'hero|' + (key ? key() : ''); return m;
}

const q = new T.Vector3(), side3 = new T.Vector3(), up3 = new T.Vector3(), fw3 = new T.Vector3(), c1 = new T.Color();
/** Sets the lamps for one picture. side: where the scene's own light comes from (-1 left, 1 right). */
export function rig(cam, { side = 1, key = '#fff1de', keyK = 1, fill = '#b9ccff', fillK = 0.3, rim = '#ffffff', rimK = 1, shade = '#a89eae', take = 0.6, calm = 0.4 }) {
  const e = cam.matrixWorldInverse; RIG.uHM.value.set(take, calm); RIG.uHK.value.copy(c1.set(key)).multiplyScalar(keyK); RIG.uHF.value.copy(c1.set(fill)).multiplyScalar(fillK); RIG.uHR.value.copy(c1.set(rim)).multiplyScalar(rimK); RIG.uHS.value.set(shade);
  fw3.set(0, 0, 1).applyQuaternion(cam.quaternion).setY(0).normalize(); side3.set(1, 0, 0).applyQuaternion(cam.quaternion).setY(0).normalize(); up3.set(0, 1, 0);
  const to = (u, a, b, c) => u.value.copy(q.set(0, 0, 0).addScaledVector(side3, a).addScaledVector(up3, b).addScaledVector(fw3, c).normalize()).transformDirection(e);
  to(RIG.uHKd, 0.55 * side, 0.5, 0.85); to(RIG.uHFd, -0.8 * side, 0.1, 0.6); to(RIG.uHRd, -0.65 * side, 0.6, -0.75);
}

// ---------- round edges ----------
/** New normals for plain blocks: every corner leans towards the biggest faces around it, so flats stay flat and bevels shade as one round edge. */
export function roundEdges(g, limit = 0.6) {
  const p = g.attributes.position, n = p.count, ix = g.index, at = (i) => (ix ? ix.getX(i) : i), m = ix ? ix.count : n, faces = [], near = new Map(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(); if (ix) return g;
  const key = (i) => `${Math.round(p.getX(i) * 2000)},${Math.round(p.getY(i) * 2000)},${Math.round(p.getZ(i) * 2000)}`, keys = new Array(n);
  for (let i = 0; i < m; i += 3) { a.fromBufferAttribute(p, at(i)); b.fromBufferAttribute(p, at(i + 1)).sub(a); c.fromBufferAttribute(p, at(i + 2)).sub(a); const f = b.clone().cross(c), l = f.length(); faces.push([f.x / (l || 1), f.y / (l || 1), f.z / (l || 1), l]); for (let k = 0; k < 3; k++) { const s = (keys[i + k] = key(i + k)); (near.get(s) || near.set(s, []).get(s)).push(i / 3); } }
  const o = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const f = faces[(i / 3) | 0]; let x = 0, y = 0, z = 0; for (const j of near.get(keys[i])) { const h = faces[j]; if (h[0] * f[0] + h[1] * f[1] + h[2] * f[2] > limit) { x += h[0] * h[3]; y += h[1] * h[3]; z += h[2] * h[3]; } } const l = Math.hypot(x, y, z); if (l > 0) { o[i * 3] = x / l; o[i * 3 + 1] = y / l; o[i * 3 + 2] = z / l; } else o.set([g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)], i * 3); }
  g.setAttribute('normal', new T.BufferAttribute(o, 3)); return g;
}
