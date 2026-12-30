// The looks a whole video can have. The picture engine paints them over every frame, the words are drawn on top.
export const LOOKS = [
  { id: '', name: 'Studio' }, { id: 'comic', name: 'Comic book' }, { id: 'paint', name: 'Storybook' }, { id: 'noir', name: 'Only red' },
  { id: 'neon', name: 'Neon night' }, { id: 'gold', name: 'Golden hour' }, { id: 'candy', name: 'Candy' }, { id: 'tape', name: 'Old tape' },
];
export const LOOK_IDS = LOOKS.map((l) => l.id).filter(Boolean);
/** The number the shader knows a look by. 0 is the plain picture. */
export const lookNumber = (id) => LOOK_IDS.indexOf(id) + 1;
