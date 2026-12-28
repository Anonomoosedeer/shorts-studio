// Run with: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readLink, asVideo, cleanLike, likeNote, cleanLearned, learnedNote, wishText } from './like.js';

const ID = '6718335390845095173';
test('finds the video in every kind of full TikTok link', () => {
  for (const t of [`https://www.tiktok.com/@scout2015/video/${ID}`, `https://www.tiktok.com/@a.b_c/video/${ID}?is_from_webapp=1&sender_device=pc`, `Look at this! https://m.tiktok.com/v/${ID}.html`, `tiktok.com/@x/photo/${ID}`, `https://www.tiktok.com/player/v1/${ID}`]) assert.deepEqual(readLink(t), { id: ID }, t);
});
test('knows a short link, and gives back only the link', () => {
  assert.deepEqual(readLink('Check this out https://vm.tiktok.com/ZMabc12/ on TikTok'), { short: 'https://vm.tiktok.com/ZMabc12/' });
  assert.deepEqual(readLink('https://www.tiktok.com/t/ZTabc12/'), { short: 'https://www.tiktok.com/t/ZTabc12/' });
});
test('takes nothing else for a TikTok link', () => {
  for (const t of ['', 'hello', 'https://www.tiktok.com/@scout2015', `https://nottiktok.com/@x/video/${ID}`, `https://evil.com/tiktok.com/@x/video/${ID}`, `https://tiktok.com.evil.com/@x/video/${ID}`]) assert.equal(readLink(t), null, t);
});
test('gives Google a video type it knows, and refuses what it cannot take', () => {
  assert.equal(asVideo(new File(['x'], 'a.MOV', { type: 'video/quicktime' })).type, 'video/mov');
  assert.equal(asVideo(new File(['x'], 'a.mp4')).type, 'video/mp4');
  assert.throws(() => asVideo(new File(['x'], 'a.jpg', { type: 'image/jpeg' })), /isn't a video/);
  assert.throws(() => asVideo({ size: 71e6, type: 'video/mp4', name: 'a.mp4' }), /too big/);
});
test('keeps only the notes, and needs all of them empty to say nothing came back', () => {
  assert.deepEqual(cleanLike({ look: ' neon\n night ', story: ['hook', 'twist'], effects: 'zoom', extra: 1 }), { look: 'neon night', story: 'hook twist', effects: 'zoom' });
  assert.equal(cleanLike({ look: '' }), null); assert.equal(cleanLike(null), null);
});
test('hands each step its own notes, and nothing without a reference', () => {
  const like = { look: 'NEON', story: 'TWIST', effects: '' };
  assert.equal(likeNote(undefined, 'story'), ''); assert.equal(likeNote(like, 'effects'), '');
  const s = likeNote(like, 'story'); assert.match(s, /TWIST/); assert.doesNotMatch(s, /NEON/); assert.match(likeNote(like, 'look', 'effects'), /NEON/);
});
test('learns from a new video without losing what it knew', () => {
  const old = { story: ['a'], pictures: ['b'], missing: ['c'] };
  assert.deepEqual(cleanLearned({ story: [' a ', 'd\nd', 'A', '', 5], missing: [] }, old), { story: ['a', 'd d'], pictures: ['b'], missing: [] });
  assert.deepEqual(cleanLearned({ story: [], pictures: [] }, old), old); // an empty answer never wipes the lessons
  assert.deepEqual(cleanLearned(null, null), { story: [], pictures: [], missing: [] });
  assert.equal(cleanLearned({ story: Array.from({ length: 30 }, (_, i) => 'x' + i) }).story.length, 10);
});
test('gives a step only its own lessons, and asks for what is missing', () => {
  const l = { story: ['HOOK'], pictures: ['LIGHT'], missing: ['LASERS'] };
  assert.match(learnedNote(l, 'story'), /HOOK/); assert.doesNotMatch(learnedNote(l, 'story'), /LIGHT|LASERS/); assert.equal(learnedNote({ story: [], pictures: ['x'] }, 'story'), '');
  assert.match(wishText(l), /LASERS/); assert.doesNotMatch(wishText(l), /HOOK/);
});
