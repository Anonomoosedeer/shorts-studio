// Two finished episodes with real fights in them. In both, the last move wins because of the rule, not because of strength.
import { HERO } from './pack.js';
import { COMPLAIN } from './starters-power.js';
const from = (id) => COMPLAIN.cast.find((c) => c.id === id), kid = { ...HERO }, mom = from('mom'), mia = from('mia'), kevin = from('kevin'), mayor = from('mayor'), teach = from('teach');
const zap = { id: 'zap', name: 'Zack', voice: 'young man', build: 'tall', skin: 'tan', hair: 'spiky', hairColor: '#f4e27a', outfit: 'tee', logo: 'bolt', top: '#5b35c8', bottom: '#23232e', shoes: '#ffd83d' };
const robot = { id: 'robot1', name: 'The robot', voice: 'monster', kind: 'sky robot' };
const shot = (place, text, o = {}, who = 'kid') => ({ place, time: 'day', camera: 'group', move: 'in', actors: [], lines: text ? [{ who, text }] : [], cut: false, ...o });
const a = (who, spot, act, mood, o = {}) => ({ who, spot, do: act, mood, ...o }), w = (power, by, to, o = {}) => ({ power, by, ...(to ? { to } : {}), ...o }), E = { face: 'each other' };
/** A fight: who against whom, with their moods. */
const duel = (place, text, move, by, to, o = {}) => shot(place, text, { camera: 'group', actors: [a(by, o.flip ? 'right' : 'left', 'stand', 'angry'), ...(to ? [a(to, o.flip ? 'left' : 'right', 'stand', o.mood || 'angry')] : [])], fight: { move, by, ...(to ? { to } : {}), ...(o.color ? { color: o.color } : {}), ...(o.color2 ? { color2: o.color2 } : {}) }, ...o.shot });
const p = (thing, at, o = {}) => ({ thing, at, ...o }), RED = '#ff5a3a', TEAL = '#4fe6ff', GOLD = '#ffd23a', PURPLE = '#a86bff';

const ROBOT = {
  id: 'starter-robot', show: 'town', starter: true, title: 'In this town, never punch the robot 🤖👊', bigTitle: ['NEVER PUNCH', 'THE ROBOT'], accent: TEAL, music: 'playful', clean: true,
  description: 'In this town, every punch gives your power to the one you hit.\nThen a robot fell out of the sky.\nWhat would you have done?', hashtags: ['inthistown', 'superpowers', 'action', 'animation'],
  cast: [kid, mom, kevin, mayor, mia, robot],
  creatures: { 'sky robot': { about: 'big square robot that fell from the sky', body: 'two legs', tall: 3.5, skin: 'smooth', color: '#c4cedb', color2: '#e0483a', belly: '#e0483a', limbs: '#8796aa', face: '#dfe6ee', shape: 'block', chunk: 1.25, shoulders: 1.5, armLong: 1.25, armWide: 1.6, legs: 0.95, legWide: 1.3, head: 0.95, hands: 'fists', horns: 'none', accent: '#ffb02e', eye: 'glow', eyeColor: '#ff5a3a', glow: '#ff5a3a', eyeSize: 1.2, mouth: 'normal' } },
  cover: { from: 13, f: 0.62 },
  shots: [
    duel('street', 'In this town, every punch gives your power to the one you hit.', 'big hit', 'kevin', 'mayor', { color: GOLD }),
    shot('street', 'So if you hit somebody, they get stronger, and you get weaker.', { actors: [a('kevin', 'left', 'kneel', 'worried'), a('mayor', 'right', 'stand', 'proud')], powers: [w('power up', 'mayor', null, { color: GOLD, at: 0.1 })] }),
    shot('living room', 'That is why nobody here ever fights. Not even me and Mia.', { actors: [a('kid', 'left', 'crossed arms', 'angry', E), a('mia', 'right', 'crossed arms', 'angry', E)] }),
    shot('street', 'Then one night, a robot fell out of the sky.', { time: 'night', camera: 'low', move: 'shake', music: 'tense', actors: [a('robot1', 'center', 'roar', 'angry')], sound: 'boom', effect: 'embers' }),
    shot('street', 'It was not from here, so it didn\'t know the rule.', { time: 'night', actors: [a('kid', 'left', 'look up', 'shocked'), a('robot1', 'right', 'stand', 'angry')], sound: 'growl' }),
    duel('street', 'My mom got so scared that she punched it.', 'punch combo', 'mom', 'robot1', { color: GOLD, shot: { time: 'night', music: 'battle' } }),
    shot('street', 'And it got back up, twice as big.', { time: 'night', camera: 'low', actors: [a('mom', 'left', 'scared', 'shocked'), a('robot1', 'right', 'stand', 'angry', { then: { at: 0.45, size: 1.3, do: 'roar' } })], powers: [w('power up', 'robot1', null, { color: RED, at: 0.1 })], sound: 'riser' }),
    duel('street', 'Then it threw Kevin over the bakery.', 'spin throw', 'robot1', 'kevin', { color: RED, mood: 'scream', shot: { time: 'night' } }),
    shot('street', 'I wanted to hit it too. But then I looked at my hands.', { time: 'night', camera: 'close', focus: 'kid', music: 'none', actors: [a('kid', 'center', 'look back', 'worried')], pause: 0.3 }),
    shot('street', 'If I punch the robot, it gets my power. So what if the robot punches me?', { time: 'night', camera: 'face', focus: 'kid', actors: [a('kid', 'center', 'think', 'sly')], sound: 'ding' }),
    shot('street', 'Hey, tin can! Is that all you\'ve got?', { time: 'night', camera: 'low', music: 'battle', actors: [a('kid', 'left', 'hands on hips', 'smug'), a('robot1', 'right', 'roar', 'angry')] }),
    duel('street', 'It swung at me, and I blocked every single punch.', 'block', 'robot1', 'kid', { color: TEAL, flip: true, shot: { time: 'night' } }),
    shot('street', 'And with every punch, it gave me a bit of its power.', { time: 'night', camera: 'mid', focus: 'kid', actors: [a('kid', 'center', 'flex', 'shocked')], powers: [w('lightning', 'kid', null, { color: TEAL, at: 0 })] }),
    duel('street', 'Then I had all of it.', 'final form', 'kid', 'robot1', { color: TEAL, mood: 'shocked', shot: { time: 'night' } }),
    shot('street', 'But I couldn\'t punch it, or it would get everything back.', { time: 'night', camera: 'close', focus: 'kid', actors: [a('kid', 'center', 'stand', 'worried')], powers: [w('power up', 'kid', null, { color: TEAL, at: 0 })] }),
    shot('street', 'So I read the rule again. It only says punch. It never says throw.', { time: 'night', camera: 'face', focus: 'kid', actors: [a('kid', 'center', 'stand', 'sly')], pause: 0.3 }),
    duel('street', 'So I threw it, all the way back up.', 'spin throw', 'kid', 'robot1', { color: TEAL, mood: 'scream', shot: { time: 'night' } }),
    shot('street', 'The robot sat up, very dizzy, and it looked at its hands.', { time: 'night', music: 'gentle', actors: [a('robot1', 'center', 'sit', 'shocked')], pause: 0.3 }),
    shot('street', 'Where I am from, a punch means hello.', { time: 'night', camera: 'close', focus: 'robot1', actors: [a('robot1', 'center', 'stand', 'sad')], pause: 0.4 }, 'robot1'),
    shot('street', 'So I taught it how to wave.', { time: 'sunset', music: 'playful', actors: [a('kid', 'left', 'wave', 'happy'), a('robot1', 'right', 'wave', 'happy')], effect: 'fireflies' }),
    shot('park', 'Now it waves at everybody, all day long.', { actors: [a('robot1', 'center', 'wave', 'laughing')], crowd: 5, crowdDo: 'wave', crowdMood: 'laughing' }),
    shot('street', 'And in this town, nobody throws the first punch. They wave.', { time: 'sunset', move: 'out', actors: [a('kid', 'left', 'wave', 'laughing'), a('robot1', 'right', 'dance', 'laughing')], pause: 0.7 }),
  ],
};
const CHEER = {
  id: 'starter-cheer', show: 'town', starter: true, title: 'In this town, one cheer beat the champion ⚡📣', bigTitle: ['ONE CHEER', 'BEAT HIM'], accent: PURPLE, music: 'playful', clean: true,
  description: 'In this town, you are as strong as the people who cheer for you.\nZack had the whole town. I had my little sister.\nWho cheers for you?', hashtags: ['inthistown', 'superpowers', 'action', 'animation'],
  cast: [kid, mia, zap, mom, teach, kevin],
  things: { 'stadium light': { about: 'big stadium lamp with four bulbs', tall: 1.1, parts: [{ shape: 'box', feel: 'metal', color: '#5b6474', size: [2, 1, 0.24], at: [0, 0, 0] }, ...[-0.72, -0.24, 0.24, 0.72].map((x) => ({ shape: 'ball', feel: 'glow', color: '#fff2b0', size: [0.38, 0.38, 0.2], at: [x, 0.31, 0.14] }))] } },
  cover: { from: 0, f: 0.5 },
  shots: [
    duel('arena', 'In this town, you are as strong as the people who cheer for you.', 'beam clash', 'zap', 'kevin', { color: PURPLE, color2: GOLD, shot: { time: 'night', crowd: 6, crowdDo: 'cheer', crowdMood: 'laughing', music: 'battle' } }),
    shot('arena', 'Zack is the champion, because everybody cheers for him.', { time: 'night', camera: 'low', music: 'playful', actors: [a('zap', 'center', 'flex', 'smug')], crowd: 8, crowdDo: 'cheer', crowdMood: 'laughing', powers: [w('lightning', 'zap', null, { color: PURPLE, at: 0.1 })], sound: 'crowd' }),
    shot('living room', 'I have one fan. It\'s Mia, and she\'s six.', { actors: [a('mia', 'left', 'cheer', 'laughing'), a('kid', 'right', 'facepalm', 'nervous')] }),
    shot('street', 'But then Zack laughed at her drawing, and he ripped it in half.', { actors: [a('zap', 'left', 'laugh', 'smug', E), a('mia', 'right', 'cry', 'crying', E)], sound: 'crack', pause: 0.2 }),
    shot('street', 'So I told him to fight me on Friday.', { camera: 'mid', focus: 'kid', actors: [a('kid', 'center', 'point', 'angry')], sound: 'sting' }),
    duel('arena', 'On Friday, the whole town came.', 'face off', 'kid', 'zap', { color: GOLD, color2: PURPLE, shot: { time: 'night', crowd: 6, crowdDo: 'cheer', music: 'tense' } }),
    duel('arena', 'They all yelled his name, and he hit me so hard that I flew.', 'punch combo', 'zap', 'kid', { color: PURPLE, flip: true, shot: { time: 'night', crowd: 6, crowdDo: 'cheer', music: 'battle' } }),
    shot('arena', 'I got up very slowly, and everybody laughed.', { time: 'night', music: 'none', actors: [a('kid', 'center', 'kneel', 'sad')], crowd: 7, crowdDo: 'laugh', crowdMood: 'laughing', pause: 0.2 }),
    shot('arena', 'Go, Dash! I still like you best!', { time: 'night', camera: 'close', focus: 'mia', actors: [a('mia', 'center', 'cheer', 'happy')], pause: 0.2 }, 'mia'),
    shot('arena', 'It was one cheer. But I could feel it in my hands.', { time: 'night', camera: 'mid', focus: 'kid', actors: [a('kid', 'center', 'stand', 'shocked')], powers: [w('power up', 'kid', null, { color: GOLD, at: 0.2 })], sound: 'riser' }),
    duel('arena', 'And now I could dodge him.', 'dodge', 'zap', 'kid', { color: GOLD, flip: true, shot: { time: 'night', crowd: 6, crowdDo: 'gasp', music: 'battle' } }),
    duel('arena', 'So he jumped up, and we fought in the air.', 'air battle', 'zap', 'kid', { color: PURPLE, color2: GOLD, flip: true, shot: { time: 'night', crowd: 5, crowdDo: 'look up', crowdMood: 'shocked' } }),
    shot('arena', 'He won that one too. But the big light above us broke.', { time: 'night', camera: 'low', move: 'shake', actors: [a('zap', 'left', 'look up', 'shocked'), a('teach', 'right', 'scared', 'scream')], props: [p('stadium light', 'sky', { act: 'shake', size: 'big', key: true })], effect: 'earthquake', sound: 'crack' }),
    shot('arena', 'It was falling right on his fans, and Zack just stood there.', { time: 'night', actors: [a('zap', 'left', 'freeze', 'nervous'), a('kevin', 'right', 'cover eyes', 'scream')], props: [p('stadium light', 'sky', { act: 'fall', size: 'big', key: true })], crowd: 5, crowdDo: 'panic', crowdMood: 'scream' }),
    shot('arena', 'So I stopped fighting, and I held it up.', { time: 'night', camera: 'low', music: 'gentle', actors: [a('kid', 'left', 'hold up', 'nervous'), a('teach', 'right', 'scared', 'shocked')], props: [p('stadium light', 'left', { by: 'kid', size: 'big', key: true })], powers: [w('power up', 'kid', null, { color: GOLD, at: 0 })], sound: 'clang' }),
    shot('arena', 'It got very quiet. And then somebody yelled my name.', { time: 'night', music: 'none', actors: [a('mom', 'left', 'cheer', 'happy'), a('kevin', 'right', 'gasp', 'shocked')], crowd: 6, crowdDo: 'stand', crowdMood: 'shocked', pause: 0.3 }),
    duel('arena', 'Then all of them did.', 'final form', 'kid', 'zap', { color: GOLD, mood: 'shocked', shot: { time: 'night', music: 'battle', crowd: 6, crowdDo: 'cheer', crowdMood: 'laughing' } }),
    duel('arena', 'Zack gave it everything he had. But nobody was cheering for him now.', 'beam clash', 'kid', 'zap', { color: GOLD, color2: PURPLE, shot: { time: 'night', crowd: 6, crowdDo: 'cheer', crowdMood: 'laughing' } }),
    shot('arena', 'He sat on the floor, and he couldn\'t even stand up.', { time: 'night', music: 'gentle', camera: 'high', actors: [a('zap', 'center', 'sit', 'sad')], pause: 0.4 }),
    shot('arena', 'So I did what Mia did for me.', { time: 'night', camera: 'close', focus: 'kid', actors: [a('kid', 'center', 'stand', 'happy')], pause: 0.2 }),
    shot('arena', 'Go, Zack! Get up!', { time: 'night', actors: [a('kid', 'left', 'cheer', 'laughing', E), a('zap', 'right', 'sit', 'shocked', E)], powers: [w('power up', 'zap', null, { color: GOLD, at: 0.5 })] }),
    shot('street', 'Now Zack has Mia\'s drawing on his wall, with tape in the middle.', { music: 'playful', actors: [a('zap', 'left', 'hold up', 'happy'), a('mia', 'right', 'clap', 'laughing')], props: [{ thing: 'poster', by: 'zap' }], effect: 'petals' }),
    shot('arena', 'And in this town, you only need one person to cheer first.', { time: 'sunset', move: 'out', actors: [a('mia', 'center', 'cheer', 'laughing'), a('kid', 'left', 'wave', 'happy'), a('zap', 'right', 'wave', 'happy')], effect: 'confetti', sound: 'crowd', pause: 0.8 }),
  ],
};
// Who wears which avatar, picked by hand so the rival looks like one.
const WEAR = { kid: 'dash', mia: 'mia', mom: 'laura', teach: 'quill', kevin: 'kai', mayor: 'mayor', zap: 'rex' }, dress = (e) => ({ ...e, dressed: true, main: 1, cast: e.cast.map((c) => (WEAR[c.id] ? { ...c, avatar: 'rbx' + WEAR[c.id] } : { ...c })) });
export const ACTION = [CHEER, ROBOT].map(dress);
