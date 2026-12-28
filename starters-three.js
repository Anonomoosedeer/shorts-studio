// Two more finished episodes: a neighbor who borrows everything, and a grandpa who laughs at potatoes.
import { HERO } from './pack.js';
const kid = { ...HERO }, mayor = { id: 'mayor', name: 'The mayor', voice: 'deep man', build: 'tall', skin: 'peach', hair: 'tophat', hairColor: '#4a4048', hat: '#23232e', outfit: 'suit', top: '#23232e', bottom: '#23232e', shoes: '#15151c', extras: ['stache'] };
const grandma = { id: 'grandma', name: 'Grandma', voice: 'older woman', build: 'adult', skin: 'light', hair: 'curly', hairColor: '#dcd8e2', outfit: 'dress', top: '#b45fd6', bottom: '#7a3f96', shoes: '#fff3e0', extras: ['glasses'] };
const teach = { id: 'teach', name: 'Teacher', voice: 'woman 2', build: 'adult', skin: 'brown', hair: 'bun', hairColor: '#2a1d18', outfit: 'shirt', top: '#ffc22e', bottom: '#3f6fb5', shoes: '#e5333d', extras: ['glasses'] };
const baker = { id: 'baker', name: 'Baker', voice: 'man 2', build: 'adult', skin: 'peach', hair: 'curly', hairColor: '#7a4a2a', outfit: 'apron', top: '#fff6e6', bottom: '#8a5a38', shoes: '#3a2a20', extras: ['stache'] };
const mom = { id: 'mom', name: 'Mom', voice: 'woman', build: 'adult', skin: 'light', hair: 'long', hairColor: '#5a3520', outfit: 'sweater', top: '#3fa9a0', accent: '#2c7f79', bottom: '#3a4660', shoes: '#8a5a38' };
const shot = (place, text, o = {}, who = 'kid') => ({ place, camera: 'group', move: 'in', actors: [], lines: text ? [{ who, text }] : [], cut: false, ...o });
const a = (who, spot, act, mood, o = {}) => ({ who, spot, do: act, mood, ...o }), p = (thing, at, o = {}) => ({ thing, at, ...o }), E = { face: 'each other' }, SUN = 'sunset';

// Kevin's front room: a table for six, laid every night. The big hall: one long table and a thousand plates.
const LEGS = (w, z, c) => [{ shape: 'box', feel: 'wood', color: c, size: [0.14, 0.8, 0.14], at: [-w, 0, z + 0.35], count: 2, step: [2 * w, 0, 0] }, { shape: 'box', feel: 'wood', color: c, size: [0.14, 0.8, 0.14], at: [-w, 0, z - 0.35], count: 2, step: [2 * w, 0, 0] }];
const HOUSE = { about: 'a small front room with a table laid for six', inside: true, deep: 1.6, wall: '#f3b562', wallKind: 'paper', panels: '#8a5a38', floor: '#b97a45', floorKind: 'plank', window: 'left', curtain: '#3f8f8a',
  pieces: [{ use: 'chair', x: -1.15, z: -3.2, count: 3, gap: 1.15, color: '#4f8ae0' }, { use: 'chair', x: -1.15, z: -1.75, turn: 180, count: 3, gap: 1.15, color: '#4f8ae0' }, { use: 'bowl', x: -1.1, z: -2.5, y: 0.9, count: 3, gap: 1.1 }, { use: 'door', x: 2.75, z: -4.2 }, { use: 'ladder', x: 3.1, z: -3 }, { use: 'hanging lamp', x: 0, z: -2.4, color: '#e5533d' }, { use: 'picture', x: 0.6, z: -4.3 }, { use: 'rug', x: 0, z: 0.2, color: '#c2443b' }],
  blocks: [{ shape: 'box', feel: 'wood', color: '#c98a4b', size: [3.5, 0.12, 1.05], at: [0, 0.8, -2.5] }, ...LEGS(1.55, -2.5, '#8a5a38')] };
const HALL = { about: 'the town hall on the night of the Big Dinner, with one long table', inside: true, deep: 3, top: 6.4, wall: '#a9a49b', wallKind: 'stone', floor: '#b97a45', floorKind: 'plank', beams: '#5b3d28', window: 'none',
  pieces: [{ use: 'throne', x: 0, z: -5.1 }, { use: 'banner', x: -1.9, z: -5.6, y: 1.5, color: '#2f6fd0' }, { use: 'banner', x: 1.9, z: -5.6, y: 1.5, color: '#2f6fd0' }, { use: 'torch', x: -3.4, z: -5.6 }, { use: 'torch', x: 3.4, z: -5.6 }, { use: 'plates', x: -2.6, z: -3, y: 0.92, size: 0.85 }, { use: 'plates', x: -1.7, z: -3.1, y: 0.92, size: 0.85 }, { use: 'plates', x: 1.7, z: -3.1, y: 0.92, size: 0.85 }, { use: 'plates', x: 2.6, z: -3, y: 0.92, size: 0.85 }, { use: 'hanging lamp', x: -1.6, z: -2.4, color: '#ffc83d' }, { use: 'hanging lamp', x: 1.6, z: -2.4, color: '#ffc83d' }],
  blocks: [{ shape: 'box', feel: 'cloth', color: '#fdf6e3', size: [6.6, 0.72, 1.15], at: [0, 0.2, -3] }, { shape: 'box', feel: 'cloth', color: '#d8452f', size: [1.5, 0.6, 1.2], at: [0, 0.35, -3] }, ...LEGS(3, -3, '#6a4630')] };

const KEVIN = {
  id: 'starter-kevin', starter: true, show: 'town', title: 'In this town, my neighbor borrowed my grandma 👵🚪', bigTitle: ['HE BORROWED', 'GRANDMA'], accent: '#ffd83d', music: 'playful', clean: true,
  description: "If you borrow something here until sundown, it's yours forever.\nMy neighbor Kevin just borrowed my grandma.\n\nWho would you borrow?", hashtags: ['inthistown', 'story', 'animation', '3danimation', 'grandma'],
  cast: [kid, { id: 'kevin', name: 'Kevin', voice: 'young man', build: 'tall', skin: 'tan', hair: 'swoop', hairColor: '#3a2618', outfit: 'sweater', top: '#ff8a3d', accent: '#c9571a', bottom: '#4a5a78', shoes: '#6a4630', extras: ['glasses'] }, grandma, mom, teach, baker],
  places: { 'kevins house': HOUSE },
  shots: [
    shot('street', "In this town, if you borrow something until sundown, it's yours forever.", { camera: 'mid', move: 'punch', time: SUN, actors: [a('kid', 'center', 'hands up', 'shocked')], sound: 'pop' }),
    shot('cottages', 'So when the sun goes down, everybody runs to get their things back.', { time: SUN, camera: 'wide', actors: [], crowd: 7, crowdDo: 'run', crowdMood: 'scream', sound: 'bell' }),
    shot('crossing', 'My teacher lent somebody her bike, and she was one minute late.', { time: SUN, actors: [a('teach', 'left', 'run', 'scream', { face: 'right' })], props: [p('bike', 'right', { act: 'slide out', key: true })], sound: 'whoosh' }),
    shot('crossing', 'So now she walks to school.', { camera: 'mid', time: 'grey', effect: 'rain', actors: [a('teach', 'center', 'limp', 'sad')], pause: 0.2 }),
    shot('bakery', 'The baker lent his best hat to a goose, and he was late too.', { actors: [a('baker', 'left', 'point', 'worried', { face: 'right' })], props: [p('goose', 'right', { size: 'big', key: true, hat: '#2b2b38' })], sound: 'honk' }),
    shot('bakery', "It's the goose's hat now.", { camera: 'mid', focus: 'baker', actors: [a('baker', 'left', 'crossed arms', 'angry', { face: 'right' })], props: [p('goose', 'center', { size: 'big', key: true, hat: '#2b2b38' })], pause: 0.3 }),
    shot('yard', 'But nobody borrows more than my neighbor Kevin.', { actors: [a('kevin', 'center', 'wave', 'happy')], camera: 'mid', sound: 'ding' }),
    shot('yard', 'He borrowed our ladder, our table, and all six of our chairs.', { actors: [a('kevin', 'center', 'carry', 'happy')], props: [p('ladder', 'right', { key: true }), p('table', 'back left'), p('chair', 'left')] }),
    shot('kevins house', 'And he never even used them. They just sat there in his house.', { music: 'mystery', actors: [a('kid', 'left', 'think', 'flat', { face: 'right' })] }),
    shot('cottages', 'Every day, I ran over to get our stuff back, and he always said this.', { time: SUN, actors: [a('kid', 'left', 'knock', 'nervous', { face: 'right' })], props: [p('door', 'right', { key: true })], sound: 'thud' }),
    shot('cottages', 'Do you want to come in?', { time: SUN, camera: 'close', actors: [a('kevin', 'center', 'stand', 'happy')], pause: 0.3 }, 'kevin'),
    shot('cottages', 'And I always said no, because the sun was going down.', { time: SUN, actors: [a('kid', 'left', 'run', 'nervous', { face: 'left' }), a('kevin', 'right', 'stand', 'sad')], props: [p('chair', 'left', { by: 'kid' })] }),
    shot('bedroom', 'I thought he was trying to steal our whole house.', { time: 'night', camera: 'mid', actors: [a('kid', 'center', 'crossed arms', 'angry')] }),
    shot('yard', 'Then on Sunday, Kevin came to our door again.', { music: 'tense', actors: [a('kevin', 'right', 'knock', 'nervous', { face: 'left' })], props: [p('door', 'left', { key: true })], sound: 'thud' }),
    shot('yard', 'Can I borrow your grandma?', { camera: 'close', move: 'punch', actors: [a('kevin', 'center', 'stand', 'happy')], pause: 0.45 }, 'kevin'),
    shot('living room', 'He said he needed help with some soup. And Grandma said yes!', { actors: [a('grandma', 'left', 'stand', 'happy'), a('kid', 'right', 'freeze', 'shocked')], props: [p('pot', 'left', { by: 'grandma' })], sound: 'boing' }),
    shot('street', "So if I didn't get her back by sundown, she would be Kevin's grandma forever.", { camera: 'close', actors: [a('kid', 'center', 'panic', 'scream')], sound: 'sting' }),
    shot('kevins house', 'I ran to his house, and I told her we had to go.', { actors: [a('kid', 'left', 'reach', 'scream', E), a('grandma', 'right', 'stand', 'flat', E)], sound: 'door' }),
    shot('kevins house', "Not until the soup is done.", { camera: 'close', actors: [a('grandma', 'center', 'hands on hips', 'smug')], props: [p('spoon', 'center', { by: 'grandma' })], pause: 0.2 }, 'grandma'),
    shot('kitchen', 'So I turned the stove all the way up, to make the soup faster.', { actors: [a('kid', 'left', 'reach', 'sly', { face: 'right' })], props: [p('pot', 'right', { size: 'big', act: 'shake', key: true })], sound: 'tick' }),
    shot('kitchen', 'But the soup blew up, and she had to start all over again.', { camera: 'group', move: 'shake', effect: 'flash', actors: [a('kid', 'left', 'hands up', 'shocked'), a('grandma', 'right', 'hands on hips', 'angry')], sound: 'boom' }),
    shot('kevins house', 'Then I tried to carry her home, but we only got as far as the rug.', { time: SUN, actors: [a('grandma', 'left', 'crossed arms', 'smug'), a('kid', 'right', 'fall over', 'crying')], sound: 'thud', pause: 0.2 }),
    shot('street', 'The sun was almost down. I had five minutes left.', { time: SUN, camera: 'high', actors: [a('kid', 'center', 'look up', 'nervous')], sound: 'tick' }),
    shot('kevins house', "And then I saw Kevin's table. It was our table, with all six of our chairs.", { time: SUN, music: 'none', camera: 'group', actors: [] }),
    shot('kevins house', 'He had put out six bowls. I asked him who was coming.', { time: SUN, actors: [a('kid', 'left', 'point', 'flat', E), a('kevin', 'right', 'stand', 'sad', E)], props: [p('bowl', 'left', { by: 'kid' })] }),
    shot('kevins house', 'Nobody. Nobody ever comes in.', { time: SUN, camera: 'face', music: 'gentle', actors: [a('kevin', 'center', 'stand', 'sad')], pause: 0.5 }, 'kevin'),
    shot('cottages', 'And then I understood. When you borrow something, somebody has to come and knock on your door.', { time: SUN, camera: 'close', actors: [a('kid', 'center', 'stand', 'shocked')], sound: 'heart' }),
    shot('cottages', "Kevin didn't want our ladder. He wanted a visitor.", { time: SUN, actors: [a('kevin', 'left', 'look back', 'sad', { face: 'right' })], props: [p('ladder', 'far right', { key: true }), p('door', 'back right')], pause: 0.35 }),
    shot('kevins house', 'And the rule never says what you can borrow. He borrowed a grandma!', { time: SUN, camera: 'mid', actors: [a('kid', 'center', 'point up', 'sly')], sound: 'riser' }),
    shot('kevins house', 'So I said, Kevin, can I borrow you?', { time: SUN, actors: [a('kid', 'left', 'reach', 'happy', E), a('kevin', 'right', 'freeze', 'shocked', E)], pause: 0.35 }),
    shot('street', 'I took him home to our house, and Grandma came too, with the soup.', { time: SUN, music: 'playful', actors: [a('kid', 'left', 'run', 'happy'), a('kevin', 'center', 'run', 'laughing'), a('grandma', 'right', 'run', 'happy')], props: [p('pot', 'right', { by: 'grandma' })] }),
    shot('kitchen', 'We had to eat on the floor, because he still had all our chairs.', { time: SUN, actors: [a('kevin', 'left', 'sit', 'laughing'), a('kid', 'right', 'sit', 'happy')], props: [p('bowl', 'left', { by: 'kevin' }), p('bowl', 'right', { by: 'kid' })] }),
    shot('hill', 'And then the sun went down.', { time: SUN, music: 'gentle', camera: 'wide', actors: [], props: [p('sun', 'sky', { act: 'fall', key: true })], pause: 0.3 }),
    shot('kitchen', 'And nobody came to get Kevin back.', { time: 'night', camera: 'group', actors: [a('kevin', 'left', 'stand', 'worried'), a('kid', 'right', 'look up', 'happy', { face: 'left' })], pause: 0.35 }),
    shot('kitchen', "So now he's ours.", { time: 'night', actors: [a('kevin', 'left', 'hug', 'happy', E), a('kid', 'right', 'hug', 'happy', E)], effect: 'hearts', sound: 'chime', pause: 0.3 }),
    shot('kitchen', 'Now he has his own chair at our table.', { music: 'playful', actors: [a('kevin', 'left', 'sit', 'proud'), a('grandma', 'right', 'stand', 'happy')], props: [p('dinner', 'center')] }),
    shot('street', "In this town, if you borrow something until sundown, it's yours forever.", { time: SUN, actors: [a('teach', 'left', 'wave', 'happy'), a('baker', 'right', 'shrug', 'flat')], props: [p('goose', 'far right', { hat: '#2b2b38' })] }),
    shot('yard', "We borrowed Kevin. And we're never giving him back.", { time: SUN, music: 'gentle', move: 'out', actors: [a('kid', 'left', 'hands on hips', 'proud'), a('kevin', 'center', 'stand', 'laughing'), a('grandma', 'right', 'stand', 'happy')], sound: 'sparkle', pause: 0.8 }),
  ],
};

const DISHES = {
  id: 'starter-dishes', starter: true, show: 'town', title: 'In this town, my grandpa laughs at potatoes 🥔', bigTitle: ["DON'T", 'LAUGH FIRST'], accent: '#7fd6ff', music: 'playful', clean: true,
  description: 'Whoever laughs first here has to wash all the dishes.\nSo why does my grandpa laugh first every single night?\n\nWho always makes you laugh?', hashtags: ['inthistown', 'story', 'animation', '3danimation', 'grandpa'],
  cast: [kid, { id: 'grandpa', name: 'Grandpa', voice: 'older man', build: 'adult', skin: 'light', hair: 'bald', hairColor: '#e8e4ec', outfit: 'overalls', top: '#d9542f', bottom: '#3f6fb5', shoes: '#6a4630', extras: ['stache'] }, grandma, mayor, teach, baker],
  places: { 'big hall': HALL },
  shots: [
    shot('kitchen', 'In this town, whoever laughs first has to wash all the dishes.', { camera: 'mid', move: 'punch', actors: [a('kid', 'center', 'stand', 'laughing', { then: { do: 'freeze', mood: 'shocked', at: 0.5 } })], sound: 'pop' }),
    shot('diner', 'So at dinner, nobody laughs.', { camera: 'wide', actors: [], crowd: 6, crowdDo: 'crossed arms', crowdMood: 'flat', pause: 0.2 }),
    shot('diner', 'The baker laughed one time, and he had to wash forty bowls.', { actors: [a('baker', 'left', 'stand', 'laughing', { then: { do: 'facepalm', mood: 'sad', at: 0.45 } })], props: [p('plates', 'right', { size: 'big', key: true })], sound: 'splash' }),
    shot('school hallway', 'My teacher laughed at lunch, and she had to wash two hundred spoons.', { actors: [a('teach', 'center', 'stand', 'crying')], props: [p('spoon', 'center', { by: 'teach' }), p('bucket', 'right')] }),
    shot('kitchen', 'But my grandpa laughs first every single night.', { camera: 'mid', actors: [a('grandpa', 'center', 'hands up', 'laughing')], sound: 'ding' }),
    shot('kitchen', 'He laughs at the salt. He laughs at a potato.', { actors: [a('grandpa', 'left', 'point', 'laughing', { face: 'right' })], props: [p('potato', 'right', { key: true })], sound: 'boing' }),
    shot('kitchen', 'Then he washes every dish in the house, and he hums.', { time: 'night', actors: [a('grandpa', 'left', 'stand', 'happy', { face: 'right' })], props: [p('plates', 'left', { by: 'grandpa' })] }),
    shot('bedroom', 'I looked at that potato for an hour. It is not funny.', { time: 'night', music: 'mystery', camera: 'mid', actors: [a('kid', 'center', 'stand', 'flat')], props: [p('potato', 'center', { by: 'kid' })], pause: 0.3 }),
    shot('bedroom', "So I thought Grandpa just couldn't help it.", { time: 'night', actors: [a('kid', 'center', 'shrug', 'flat')] }),
    shot('living room', "And when he's done laughing, my grandma always starts.", { music: 'playful', actors: [a('grandpa', 'left', 'stand', 'happy', { face: 'right' }), a('grandma', 'right', 'stand', 'laughing')] }),
    shot('living room', 'She laughs so hard that she honks like a goose.', { camera: 'mid', actors: [a('grandma', 'center', 'clap', 'laughing')], props: [p('goose', 'far right')], sound: 'honk', pause: 0.25 }),
    shot('big hall', 'Then came the Big Dinner, where the whole town eats together.', { camera: 'wide', actors: [a('mayor', 'center', 'hands up', 'proud')], crowd: 6, crowdDo: 'stand', crowdMood: 'flat', sound: 'bell' }),
    shot('big hall', 'That is one thousand plates. And whoever laughs first has to wash them all before morning.', { camera: 'low', music: 'tense', actors: [a('mayor', 'center', 'point', 'smug')], sound: 'thud' }),
    shot('big hall', 'But that day, Grandpa lost his voice, so he couldn\'t laugh at all.', { actors: [a('grandpa', 'left', 'shrug', 'sad'), a('kid', 'right', 'stand', 'worried', { face: 'left' })], pause: 0.25 }),
    shot('big hall', 'And then a duck walked in, and it was wearing a hat just like the mayor\'s.', { camera: 'group', actors: [a('mayor', 'left', 'freeze', 'shocked')], props: [p('duck', 'right', { size: 'big', act: 'slide in', key: true, hat: '#23232e' })], sound: 'boing' }),
    shot('big hall', 'Nobody laughed. But my grandma started to shake.', { camera: 'close', actors: [a('grandma', 'center', 'shiver', 'nervous')], sound: 'rumble' }),
    shot('big hall', 'Her hands are old, and they hurt. She could never wash a thousand plates.', { camera: 'close', actors: [a('grandma', 'center', 'cover eyes', 'worried')] }),
    shot('big hall', 'So I had to make somebody else laugh before she did.', { camera: 'mid', actors: [a('kid', 'center', 'run', 'scream')], sound: 'sting' }),
    shot('big hall', 'First I tickled the mayor. He told me to stop that.', { actors: [a('kid', 'left', 'reach', 'sly', { face: 'right' }), a('mayor', 'right', 'crossed arms', 'flat')], pause: 0.2 }),
    shot('big hall', 'Then I put a fish on my head, and I danced on the table.', { camera: 'low', actors: [a('kid', 'center', 'dance', 'nervous', { lift: 0.95, depth: -3 })], props: [p('fish', 'center', { by: 'kid', how: 'head' })], sound: 'boing' }),
    shot('big hall', 'But that only made Grandma shake more.', { actors: [a('grandma', 'center', 'shiver', 'scream')], move: 'shake', sound: 'rumble' }),
    shot('big hall', 'Then Grandpa pulled my sleeve. He had written something on a napkin.', { music: 'none', actors: [a('grandpa', 'left', 'stand', 'worried', { face: 'right' }), a('kid', 'right', 'stand', 'shocked', { face: 'left' })], props: [p('paper', 'left', { by: 'grandpa' })] }),
    shot('big hall', 'It said, "I always go first, so she can laugh."', { camera: 'close', actors: [a('grandpa', 'center', 'stand', 'sad')], props: [p('paper', 'center', { by: 'grandpa', text: 'SO SHE CAN LAUGH' })], sound: 'heart', pause: 0.45 }),
    shot('kitchen', 'He never thought the potato was funny.', { time: 'night', music: 'gentle', camera: 'mid', actors: [a('grandpa', 'center', 'stand', 'happy')] }),
    shot('kitchen', 'But after somebody laughs first, everybody else can laugh all they want.', { actors: [a('grandpa', 'left', 'stand', 'laughing', { face: 'right' }), a('grandma', 'right', 'stand', 'flat', { then: { mood: 'laughing', do: 'clap', at: 0.5 } })] }),
    shot('kitchen', 'So he washed the dishes for forty years, just to hear my grandma laugh.', { time: 'night', actors: [a('grandpa', 'left', 'stand', 'happy', { face: 'right' }), a('grandma', 'back right', 'stand', 'laughing')], props: [p('plates', 'left', { by: 'grandpa' })], pause: 0.45 }),
    shot('big hall', 'So I climbed up on the table, and I did it for him.', { camera: 'low', music: 'tense', actors: [a('kid', 'center', 'hands on hips', 'proud', { lift: 0.95, depth: -3 })], sound: 'riser' }),
    shot('big hall', 'I looked at a potato, and I laughed as loud as I could!', { camera: 'mid', move: 'punch', actors: [a('kid', 'center', 'stand', 'flat', { lift: 0.95, depth: -3, then: { do: 'hands up', mood: 'laughing', at: 0.5 } })], props: [p('potato', 'center', { by: 'kid' })], pause: 0.5 }),
    shot('big hall', 'The whole room looked at me. A thousand plates, and they were all mine.', { camera: 'high', music: 'none', actors: [a('kid', 'center', 'stand', 'nervous')], crowd: 6, crowdDo: 'point', crowdMood: 'shocked' }),
    shot('big hall', 'And then Grandma let it out.', { camera: 'close', move: 'shake', actors: [a('grandma', 'center', 'hands up', 'laughing')], sound: 'honk', pause: 0.3 }),
    shot('big hall', 'She honked so loud that the mayor fell over. Then the baker laughed. Then everybody did.', { music: 'playful', camera: 'wide', actors: [a('mayor', 'center', 'fall over', 'laughing'), a('baker', 'right', 'clap', 'laughing')], crowd: 6, crowdDo: 'dance', crowdMood: 'laughing', sound: 'crowd' }),
    shot('kitchen', 'I washed plates all night. And Grandpa dried every single one.', { time: 'night', music: 'gentle', actors: [a('kid', 'left', 'stand', 'happy', E), a('grandpa', 'right', 'stand', 'happy', E)], props: [p('plates', 'left', { by: 'kid' }), p('plates', 'right', { by: 'grandpa' })], pause: 0.3 }),
    shot('kitchen', 'Now Grandpa and I race. He laughs at the salt, and I laugh at the potato.', { music: 'playful', actors: [a('grandpa', 'left', 'point', 'laughing'), a('kid', 'right', 'point', 'laughing')], props: [p('potato', 'front', { key: true })], sound: 'boing' }),
    shot('diner', 'In this town, whoever laughs first has to wash all the dishes.', { time: SUN, actors: [a('baker', 'left', 'crossed arms', 'flat'), a('teach', 'right', 'crossed arms', 'flat')] }),
    shot('living room', 'And my grandma has never washed one.', { time: SUN, music: 'gentle', move: 'out', actors: [a('grandpa', 'left', 'hug', 'happy', E), a('grandma', 'right', 'hug', 'laughing', E)], effect: 'hearts', pause: 0.8 }),
  ],
};
export const THREE = [KEVIN, DISHES];
