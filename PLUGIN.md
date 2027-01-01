This tool makes the whole visual novel: the stage, dialogue, choices, stats, saving, going back, history, the endings gallery, phones, and drawn characters and places are already made and tested. Don't read the tool's code, and don't write game code for those things.

## Making one

1. `TOOL help guide` prints the format of the file. Read it once.
2. Write a `story.json`: characters with their expressions, scenes, choices, stats and endings. Six to ten scenes and two to four endings are enough for a first version. Put your effort into the writing.
3. `TOOL check story.json` lists every mistake with where it is, plays every path, and prints one way to reach each ending. Look at the warnings too. You don't need to play it yourself. `TOOL tree story.json` shows the story as folders.
4. `TOOL new story.json FOLDER` makes the project. `--base web` (browsers, phones and Windows) is the default, `--base renpy` makes a Ren'Py 8 project, `--base ink` an ink file for Unity, Godot or Unreal, and `--base script` a readable script with a table of lines. If the person didn't choose, use `web` and say so.
5. Tell the person how to open it, in one or two sentences: double-click `index.html`.

## Changing it later

Change `story.js` in the project (in the other formats, `story.json`) and run `TOOL update FOLDER`, which checks it and draws what is new. Pictures the person replaced stay as they are. Write code only for what the file can't describe.

People who prefer the mouse have a visual editor: the README at https://github.com/goncalo-floro/easytp-novel links to it. It opens the same file.
