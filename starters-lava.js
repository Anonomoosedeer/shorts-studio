// A finished episode in the voice the writer learns from (gold.js): an old joke about ugly boots that means something else at the end.
import { HERO } from './pack.js';
import { COMPLAIN } from './starters-power.js';
import { LAVA as SCRIPT } from './gold.js';
const from = (id) => COMPLAIN.cast.find((c) => c.id === id), kid = { ...HERO }, mayor = from('mayor');
const dee = { id: 'dee', name: 'Dee', voice: 'woman 2', speed: 1.05, build: 'tall', skin: 'light', hair: 'long', hairColor: '#2a1d2e', outfit: 'stripes', top: '#23232e', accent: '#e85aa0', bottom: '#2b2838', shoes: '#4a3a34' };
const max = { id: 'max', name: 'Max', voice: 'kid boy', build: 'kid', skin: 'tan', hair: 'curly', hairColor: '#33221a', outfit: 'tee', top: '#2f6fd8', bottom: '#f2f2f2', shoes: '#23232e' };
const rosa = { id: 'rosa', name: 'Rosa', voice: 'woman', build: 'adult', skin: 'tan', hair: 'bun', hairColor: '#4a2a1c', outfit: 'apron', top: '#ffc83d', bottom: '#4a78b8', shoes: '#8a4a2a' };
const mail = { id: 'mail', name: 'Mr. Parcel', voice: 'man', build: 'adult', skin: 'brown', hair: 'cap', hairColor: '#23232e', hat: '#2f5fa8', outfit: 'uniform', top: '#2f5fa8', bottom: '#24406e', shoes: '#23232e' };
const a = (who, spot, act, mood, o = {}) => ({ who, spot, do: act, mood, ...o }), p = (thing, at, o = {}) => ({ thing, at, ...o }), E = { face: 'each other' };
const FIELD = 'soccer field', HOT = 'lava field', CUSHION = 'duck cushion', BOOTS = 'melted boots', goal = (hot) => [
  ...[-2.6, 2.6].map((x) => ({ shape: 'cylinder', feel: 'gloss', color: '#f7f7f2', size: [0.16, 2.9, 0.16], at: [x, hot ? -1.3 : 0, -5], ...(hot ? { tilt: [0, 16] } : {}) })), { shape: 'cylinder', feel: 'gloss', color: '#f7f7f2', size: [0.16, 5.3, 0.16], at: [0, hot ? -1.1 : 0.25, -5], tilt: [0, hot ? 78 : 90] },
  ...(hot ? [] : [{ shape: 'box', feel: 'cloth', color: '#dfe8ee', size: [0.03, 2.8, 0.03], at: [-2.4, 0, -5.4], count: 17, step: [0.3, 0, 0] }, { shape: 'box', feel: 'cloth', color: '#dfe8ee', size: [5, 0.03, 0.03], at: [0, 0.3, -5.4], count: 8, step: [0, 0.34, 0] }])];
const pool = (x, z, w, d, c = '#ff6a14') => ({ shape: 'cylinder', feel: 'glow', color: c, size: [w, 0.05, d], at: [x, 0.02, z] });
const said = SCRIPT.map(([who, text]) => ({ who, text })); let n = 0;
/** The next lines of the story, "k" of them, as one shot. */
const shot = (place, o = {}, k = 1) => ({ place, time: 'day', camera: 'group', move: 'in', actors: [], cut: false, ...o, lines: said.slice(n, (n += k)) });
const hot = (o, k) => shot(HOT, { time: 'sunset', effect: 'embers', ...o }, k), play = (o, k) => shot(FIELD, o, k);
export const LAVA = {
  id: 'starter-lava', show: 'town', starter: true, voiced: true, dressed: true, main: 1, title: 'In this town, my sister wears melted boots 🌋🥾', bigTitle: ['THE FLOOR', 'IS LAVA'], accent: '#ff7a2a', music: 'playful', clean: true,
  description: 'Every day at four, the floor turns to lava.\nMy sister has the ugliest boots in town, and one day I found out why.\nWho would stand in it for you?', hashtags: ['inthistown', 'story', 'animation', 'sister'],
  cast: [{ ...kid, avatar: 'rbxdash' }, { ...dee, avatar: 'rbxluna' }, { ...max, avatar: 'rbxleo' }, { ...rosa, avatar: 'rbxrosa' }, { ...mayor, avatar: 'rbxmayor' }, { ...mail, avatar: 'rbxparcel' }],
  places: {
    [FIELD]: { about: 'soccer field with a goal and a fence', inside: false, ground: 'grass', blades: false, backdrop: 'hills', pieces: [{ use: 'tree', x: -7, z: -11 }, { use: 'tree', x: 6.5, z: -12 }, { use: 'fence', x: -6, z: -8, count: 7, gap: 2 }], blocks: [...goal(false), { shape: 'box', feel: 'plain', color: '#ffffff', size: [12, 0.02, 0.14], at: [0, 0.015, -3.4] }] },
    [HOT]: { about: 'the same field, all lava', inside: false, ground: 'stone', groundColor: '#5a1c10', backdrop: 'hills', pieces: [{ use: 'tree', x: -7, z: -11 }, { use: 'tree', x: 6.5, z: -12 }], blocks: [...goal(true), pool(0, 0.6, 7, 3.4), pool(-3.4, -2.6, 5, 2.8, '#ff8a1e'), pool(3, -3, 6, 3, '#ff5a10'), pool(0, -6.5, 9, 3.4, '#ff7a18'), pool(-5.5, -9, 6, 3, '#ff5a10'), pool(5.5, -9.5, 7, 3.4, '#ff8a1e'), pool(0, 3, 9, 2, '#ff5a10')] },
  },
  things: {
    [CUSHION]: { about: 'yellow couch cushion with ducks on it', tall: 0.72, held: true, parts: [{ shape: 'soft box', feel: 'cloth', color: '#8fd3f0', size: [1.2, 1.1, 0.4], at: [0, 0, 0] }, ...[[-0.28, 0.6], [0.28, 0.6], [0, 0.16]].flatMap(([x, y]) => [{ shape: 'ball', feel: 'plain', color: '#ffd52e', size: [0.3, 0.22, 0.12], at: [x, y, 0.2] }, { shape: 'ball', feel: 'plain', color: '#ffd52e', size: [0.17, 0.17, 0.12], at: [x + 0.1, y + 0.15, 0.22] }, { shape: 'box', feel: 'plain', color: '#ff8a1e', size: [0.1, 0.05, 0.08], at: [x + 0.21, y + 0.2, 0.24] }])] },
    'flower cushion': { about: 'pink couch cushion with flowers', tall: 0.72, held: true, parts: [{ shape: 'soft box', feel: 'cloth', color: '#f7a8c8', size: [1.2, 1.1, 0.4], at: [0, 0, 0] }, ...[[-0.3, 0.62], [0.3, 0.62], [0, 0.18]].flatMap(([x, y]) => [{ shape: 'star', feel: 'plain', color: '#ffffff', size: [0.32, 0.32, 0.08], at: [x, y, 0.2] }, { shape: 'ball', feel: 'plain', color: '#ffd52e', size: [0.1, 0.1, 0.08], at: [x, y + 0.11, 0.26] }])] },
    [BOOTS]: { about: 'black boots, melted at the bottom in many layers', tall: 1.5, parts: [-0.5, 0.5].flatMap((x) => [{ shape: 'soft box', feel: 'gloss', color: '#2a2630', size: [0.62, 1.1, 0.66], at: [x, 0.42, -0.1] }, { shape: 'soft box', feel: 'gloss', color: '#2a2630', size: [0.66, 0.5, 1.1], at: [x, 0.36, 0.14] }, ...[0, 1, 2, 3, 4].map((i) => ({ shape: 'soft box', feel: 'gloss', color: i % 2 ? '#8a3a1a' : '#d8622a', size: [0.92 - i * 0.05, 0.11, 1.42 - i * 0.07], at: [x + (i % 2 ? 0.03 : -0.02), i * 0.075, 0.14] })), { shape: 'ball', feel: 'gloss', color: '#d8622a', size: [0.36, 0.09, 0.3], at: [x + (x < 0 ? -0.42 : 0.42), 0, 0.5] }, { shape: 'box', feel: 'plain', color: '#e85aa0', size: [0.5, 0.05, 0.04], at: [x, 0.8, 0.27], count: 3, step: [0, 0.2, 0] }]) },
    trampoline: { about: 'round trampoline', tall: 0.55, parts: [{ shape: 'cylinder', feel: 'cloth', color: '#23232e', size: [2, 0.06, 2], at: [0, 0.5, 0] }, { shape: 'ring', feel: 'gloss', color: '#2f7fe0', size: [2.05, 2.05, 0.2], at: [0, -0.5, 0], tilt: [90, 0] }, { shape: 'cylinder', feel: 'metal', color: '#c3cad2', size: [0.08, 0.5, 0.08], at: [0, 0, 0], count: 6, circle: 0.92 }] },
    'wedding cake': { about: 'huge three layer wedding cake', tall: 1.7, parts: [[2.6, 0], [2.1, 0.7], [1.6, 1.4]].flatMap(([w, y]) => [{ shape: 'cylinder', feel: 'gloss', color: '#fff4f0', size: [w, 0.7, w], at: [0, y, 0] }, { shape: 'ball', feel: 'gloss', color: '#ff9ac0', size: [0.24, 0.2, 0.24], at: [0, y + 0.6, 0], count: Math.round(w * 6), circle: w / 2 - 0.06 }]) },
    'long desk': { about: 'long wooden desk', tall: 0.8, parts: [{ shape: 'box', feel: 'wood', color: '#8a4f2a', size: [4, 0.16, 1.5], at: [0, 0.86, 0] }, ...[-1.4, 1.4].map((x) => ({ shape: 'box', feel: 'wood', color: '#6d3d20', size: [1, 0.86, 1.3], at: [x, 0, 0] })), ...[-1.4, 1.4].map((x) => ({ shape: 'ball', feel: 'metal', color: '#ffd24a', size: [0.12, 0.12, 0.12], at: [x, 0.4, 0.68] }))] },
    'one stool': { about: 'tiny stool', tall: 0.62, parts: [{ shape: 'cylinder', feel: 'wood', color: '#c98a4a', size: [0.8, 0.12, 0.8], at: [0, 0.6, 0] }, { shape: 'cylinder', feel: 'wood', color: '#8a5a30', size: [0.09, 0.6, 0.09], at: [0, 0, 0], count: 4, circle: 0.28 }] },
  },
  cover: { from: 25, f: 0.5 },
  shots: [
    hot({ camera: 'low', move: 'punch', actors: [a('max', 'left', 'hop', 'scream'), a('rosa', 'right', 'panic', 'scream')], sound: 'boom' }), // the rule
    shot('town square', { actors: [a('max', 'left', 'stand', 'smug'), a('rosa', 'right', 'stand', 'happy')], props: [p('one stool', 'left', { by: 'max' }), p('bucket', 'right', { by: 'rosa' }), p('horse', 'back')], sound: 'click' }),
    shot('street', { actors: [a('mail', 'center', 'jump', 'happy')], props: [p('trampoline', 'center', { key: true, xyz: [0, 0, 0] }), p('mailbox', 'right')], sound: 'boing' }),
    shot('office', { actors: [a('mayor', 'center', 'sleep', 'asleep')], props: [p('long desk', 'center', { key: true, xyz: [0.15, 0, -0.35] })], sound: 'thud' }),
    shot('street', { camera: 'mid', focus: 'kid', actors: [a('kid', 'center', 'carry', 'flat')], props: [p(CUSHION, 'center', { by: 'kid', key: true })], sound: 'squeak' }),
    shot('classroom', { actors: [a('kid', 'left', 'carry', 'flat'), a('dee', 'right', 'point', 'flat')], props: [p(CUSHION, 'left', { by: 'kid', key: true })] }),
    shot('living room', { camera: 'close', focus: 'dee', actors: [a('dee', 'center', 'crossed arms', 'flat')], pause: 0.2 }),
    shot('park', { music: 'gentle', actors: [a('dee', 'center', 'walk', 'happy', { stay: true }), a('kid', 'center', 'sit', 'laughing', { on: 'dee', back: true })] }),
    shot('street', { music: 'playful', camera: 'low', actors: [], props: [p(BOOTS, 'center', { key: true })], sound: 'boing' }),
    shot('street', { actors: [a('kid', 'left', 'point', 'worried', E), a('dee', 'right', 'stand', 'flat', E)] }),
    shot('street', { camera: 'face', focus: 'dee', actors: [a('dee', 'center', 'shrug', 'flat')], pause: 0.35 }),
    play({ camera: 'over', music: 'gentle', actors: [a('kid', 'left', 'stand', 'sad', { face: 'away' }), a('max', 'right', 'kick', 'laughing')], props: [p('ball', 'right')] }),
    play({ camera: 'mid', focus: 'kid', actors: [a('kid', 'center', 'carry', 'sad')], props: [p(CUSHION, 'center', { by: 'kid', key: true })] }),
    play({ music: 'playful', actors: [a('max', 'center', 'wave', 'happy')], props: [p('ball', 'left')], sound: 'horn' }),
    shot('park', { actors: [a('kid', 'left', 'kick', 'sly')], props: [p(CUSHION, 'back right', { act: 'spin', key: true })], sound: 'splash' }),
    play({ camera: 'low', actors: [a('kid', 'left', 'jump', 'laughing'), a('max', 'right', 'cheer', 'laughing')], props: [p('ball', 'center', { act: 'bounce' })], sound: 'crowd' }),
    play({ music: 'tense', camera: 'group', move: 'punch', actors: [a('kid', 'left', 'look up', 'shocked')], props: [p('clock', 'right', { size: 'big', key: true })], sound: 'tick', pause: 0.2 }),
    play({ actors: [a('kid', 'left', 'beg', 'nervous', E), a('max', 'right', 'stand', 'nervous', E)], props: [p('one stool', 'back')] }),
    play({ camera: 'close', focus: 'max', actors: [a('max', 'center', 'shake head', 'worried')], pause: 0.15 }),
    play({ time: 'sunset', actors: [a('kid', 'center', 'run', 'scream')], props: [p('fire', 'back left', { size: 'big' }), p('fire', 'back right', { size: 'big' })], effect: 'embers', sound: 'whoosh' }),
    play({ time: 'sunset', camera: 'mid', focus: 'dee', actors: [a('dee', 'center', 'run', 'angry')], effect: 'embers' }),
    play({ time: 'sunset', camera: 'close', focus: 'dee', actors: [a('dee', 'center', 'stand', 'scream')], effect: 'embers' }),
    play({ time: 'sunset', camera: 'close', focus: 'kid', actors: [a('kid', 'center', 'hands up', 'scream')], effect: 'embers' }),
    play({ time: 'sunset', music: 'none', actors: [a('dee', 'center', 'carry', 'flat'), a('kid', 'center', 'sit', 'shocked', { on: 'dee' })], effect: 'embers', sound: 'whoosh', pause: 0.2 }),
    hot({ camera: 'wide', move: 'out', music: 'gentle', actors: [a('dee', 'center', 'carry', 'flat'), a('kid', 'center', 'sit', 'shocked', { on: 'dee' })], sound: 'boom', pause: 0.2 }),
    hot({ camera: 'mid', focus: 'dee', actors: [a('dee', 'center', 'carry', 'flat'), a('kid', 'center', 'sit', 'scream', { on: 'dee' })] }),
    hot({ camera: 'face', focus: 'dee', actors: [a('dee', 'center', 'carry', 'flat')], pause: 0.5 }),
    hot({ camera: 'low', actors: [], props: [p(BOOTS, 'center', { key: true })], pause: 0.1 }),
    shot('park', { time: 'sunset', actors: [a('dee', 'center', 'walk', 'happy', { stay: true }), a('kid', 'center', 'sit', 'laughing', { on: 'dee', back: true })], props: [p('clock', 'back right', { size: 'big' })], sound: 'tick', pause: 0.4 }),
    hot({ camera: 'face', focus: 'kid', actors: [a('kid', 'center', 'freeze', 'sad')], pause: 0.35 }),
    hot({ camera: 'face', focus: 'dee', actors: [a('dee', 'center', 'carry', 'happy')], pause: 0.8 }),
    play({ time: 'sunset', actors: [a('dee', 'left', 'walk away', 'happy'), a('kid', 'right', 'stand', 'happy')], props: [p(BOOTS, 'center', { size: 'small', key: true })], pause: 0.2 }),
    shot('street', { music: 'playful', actors: [a('kid', 'center', 'carry', 'happy')], props: [p('flower cushion', 'center', { by: 'kid', key: true })], sound: 'pop' }),
    shot('street', { camera: 'mid', focus: 'dee', actors: [a('dee', 'center', 'carry', 'smug')], props: [p('flower cushion', 'center', { by: 'dee', key: true })] }),
    hot({ music: 'gentle', actors: [a('dee', 'center', 'walk', 'happy', { stay: true }), a('kid', 'center', 'sit', 'laughing', { on: 'dee', back: true })], sound: 'tick' }),
    hot({ camera: 'close', focus: 'dee', actors: [a('dee', 'center', 'carry', 'smug')], pause: 0.9 }),
  ],
};
