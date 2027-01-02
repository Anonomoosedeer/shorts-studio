# Story Agent Implementation Plan

**Goal:** An offline story writer in Shorts studio, as in `../specs/2027-01-02-story-agent-design.md`. Carried out in one session, no subagents.

**Architecture:** `tales.js` is only material (text). `agent.js` is pure logic with no page or network. `agent-screen.js` is the screen. `maker.js` `stage()` turns lines into shots and takes picture hints from them.

## Review Focus
- Odd objects ("a red clock", "THE MOON", empty, 200 letters): cleaned, still good grammar.
- An avoid-word that matches everything: says so, never an empty screen.
- Edits kept after swapping ending, and after undo.
- Saved state from an older version or broken storage: starts fresh.
- Everything deleted: the video button refuses politely.

### Task 1: engine (`agent.js`, `agent.test.js`)
- [ ] `parse(text)` → sections of `{id, who, text, hints, tag}`
- [ ] `pitches(choices, seed)` → three `state`s with `title`, `hook`, `pitch`
- [ ] `write(state)` → `{title, bigTitle, cast, lines:[{id, who, text, ...hints}], words, secs}`; same state, same script
- [ ] `readIdea(text)` → `{choices, used}`; `swap(state, what)` → new state; edits in `state.edits[id]`

### Task 2: material (`tales.js`), 18 stories
- [ ] Test every story × problem × opening × ending: no token left, every hint known, speaker in cast, 200 to 300 words when short, 24 words or less in a sentence
- [ ] Read samples aloud and fix by hand

### Task 3: pictures (`maker.js`)
- [ ] `stage()` honours `place`, `time`, `do`, `mood`, `beast`, `thing`, `effect`, `camera`, `sound`, `with` on a line, and is unchanged without them

### Task 4: screen (`agent-screen.js`, `app.js`, `index.html`, `sw.js`, README)
- [ ] Works in the browser at phone size: choose → pitch → shape → video opens; no request leaves the page
