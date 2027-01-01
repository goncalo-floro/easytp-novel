# The short file that describes a visual novel

Write only the story. The screen, menus, saving, going back, history, skipping, the endings gallery, phones and the drawings already exist.

## Example

```json
{
  "name": "The last train", "language": "en", "description": "One night, two strangers.",
  "look": { "font": "newsreader", "box": "#1d2340", "accent": "#ffb95e", "style": "panel", "title": "station", "cast": ["mia"] },
  "stats": {
    "trust": { "name": "Trust", "of": "mia", "start": 1, "max": 5, "color": "#e2607a", "levels": [
      { "from": 0, "name": "Distant", "face": "serious" }, { "from": 3, "name": "Close", "face": "happy", "flag": "nickname" } ] }
  },
  "flags": { "ticket": "the spare ticket" },
  "characters": {
    "mia": { "name": "Mia", "color": "#c2415b", "look": { "skin": "#c98d66", "hair": "#2b2230", "cut": "bob", "top": "coat", "color": "#4a78b8", "extras": ["scarf"] },
      "faces": { "serious": { "mood": "serious", "name": "Serious" }, "happy": { "mood": "happy", "name": "Happy" } } }
  },
  "places": { "station": { "name": "Station", "scene": "station", "time": "night" } },
  "chapters": [
    { "id": "one", "title": "Platform 4", "scenes": ["meet"] },
    { "id": "two", "title": "On board", "if": "has ticket", "scenes": ["seat"] }
  ],
  "scenes": {
    "meet": { "title": "The bench", "place": "station", "steps": [
      { "text": "The station is almost empty." },
      { "who": "mia", "face": "serious", "at": "left", "text": "Is this seat taken?" }
    ], "choices": [
      { "text": "Share your spare ticket", "add": { "trust": 2 }, "flag": "ticket", "to": "seat", "steps": [{ "who": "mia", "text": "For *me*?" }] },
      { "text": "Stay quiet", "add": { "trust": -1 }, "to": "end:alone" }
    ] },
    "seat": { "title": "Seat 12", "place": "station", "steps": [{ "who": "mia", "if": "trust >= 3", "text": "Call me Mi." }],
      "next": [{ "if": "trust >= 3", "to": "end:friends" }, { "to": "end:alone" }] }
  },
  "endings": {
    "friends": { "title": "Two tickets", "kind": "good", "text": "You got off at the same stop." },
    "alone": { "title": "Platform 4", "kind": "bad", "hint": "Someone has to speak first." }
  }
}
```

## Scenes

The story starts in the first scene of the first chapter. Every scene is in exactly one chapter.

- **`steps`** run in order. Each one can have any of: `text` (with `who`, or the narrator says it), `face`, `at` (`left`, `center`, `right`, or 0 to 100), `flip`, `show` and `hide` (a character, or `all`), `place`, `music`, `sound`, `wait` (seconds), `add`, `flag`, `unflag`, `if`. A character who speaks with no `face` and no `at` is only heard, unless already on stage.
- **`choices`** come after the steps: `text`, `to`, `add`, `flag`, `unflag`, `steps` (what happens right after choosing), `if`, `hint`, `once` (only one time), `hidden` (don't show it while it's locked; otherwise it shows with what is missing). With no `to`, it comes back to the same choices.
- **`next`** is for scenes with no choices: a scene, or a list where the first one whose `if` is true wins. End the list with one without `if`.
- Scenes also take `title`, `place`, `music`, `ask` (the question above the choices), `keep` (who was on stage stays), and `if` (what it takes to get in).
- Endings are `"to": "end:ID"`. `kind` is `good`, `bad`, `open` or `secret`.
- In text: `**strong**`, `*slanted*`, and `{player}` for the reader's name, asked at the start if there is `"player": { "name": "Alex", "ask": "What's your name?" }`.

## Conditions

`"trust >= 3"` (`>= <= > < == !=`), `"has ticket"`, `"seen meet"` (went through that scene), `"ended friends"` (saw that ending in an earlier playthrough, good for secret paths). Put `not` in front to reverse it. A list means all of them, and `"trust >= 3 or has ticket"` means any.

They work on steps, choices, scenes, chapters, endings and `next`. A choice that leads to a locked place is locked too, and says what is missing.

## Stats

`start`, `min` (0), `max` (10), `color`, `"show": false` to keep it secret. With `of`, it belongs to a character and its levels change them: `face` is how they look from then on when a line doesn't say, and `"away": true` makes them stop appearing. A level can also `add` and `flag` once, the first time it's reached.

## Drawings

- **Characters:** `cut` long, bob, short, spiky, tail, bun, curly, braids, buzz. `top` hoodie, shirt, blazer, tee, sweater, dress, coat, overalls. `extras` glasses, freckles, beard, earrings, scarf, headband, hat, bag. `skin`, `hair`, `eyes`, `color` and `under` are colors. A face's `mood` is one of: calm, happy, laugh, sad, cry, angry, surprised, shy, worried, smirk, sleepy, serious.
- **Places:** `scene` cafe, classroom, bedroom, street, park, beach, forest, library, rooftop, station, castle, plain (`plain` takes a `color`). `time` day, dusk, night.
- **Look:** `font` and `titleFont` are newsreader, nunito, playfair, elite, kalam. `style` is panel, band or clear. Also `box`, `text`, `accent`, `opacity`, `size`, `title` (a place) and `cast` (who shows on the title screen), `music`.

Your own files: `"file": "path.png"` in a face or a place, `"sounds": { "rain": "rain.ogg" }` and `"fonts": { "mine": "mine.ttf" }`, with paths next to this file. Nothing plays unless you add it.
