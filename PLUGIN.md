This tool makes the whole visual novel: the stage, dialogue, choices, stats, saving, going back, history, the endings gallery, phones, and drawn characters and places are already made and tested. Don't read the tool's code, and don't write game code for those things.

## From a drawing or a photo

`TOOL draw drawing.jpg story.json` reads a plan of the story on paper. Don't open the picture. Each box becomes a scene, each line a choice, text beside a line is that choice's text, and a box nothing leaves is an ending. It reads from top to bottom, or from left to right, and ignores which way arrows point. It prints what it understood, with a number for each box: fix a misread name with `--names "2=The alley"`. Then write the characters and lines in `story.json`, where each scene says "Write what happens here.".

## Making one

1. `TOOL help guide` prints the format of the file. Read it once.
2. Write a `story.json`: characters with their expressions, scenes, choices, stats and endings. Six to ten scenes and two to four endings are enough for a first version. Put your effort into the writing.
3. `TOOL check story.json` lists every mistake with where it is, plays every path, and prints one way to reach each ending. Look at the warnings too. You don't need to play it yourself. `TOOL tree story.json` shows the story as folders.
4. `TOOL new story.json FOLDER` makes the project. `--base web` (browsers, phones and Windows) is the default, `--base renpy` makes a Ren'Py 8 project, `--base ink` an ink file for Unity, Godot or Unreal, and `--base script` a readable script with a table of lines. If the person didn't choose, use `web` and say so.
5. Tell the person how to open it, in one or two sentences: double-click `index.html`.

## Showing it

Don't take pictures, film, write tests or make the website yourself. The Showcase plugin does everything with one command, `all story.json texts.json`: it makes this story, photographs it, films it reading itself, makes a website with it inside, and runs all the tests. Read that plugin's skill before `TOOL new`, because it replaces it. It needs the `web` base.

## Changing it later

Change `story.js` in the project (in the other formats, `story.json`) and run `TOOL update FOLDER`, which checks it and draws what is new. Pictures the person replaced stay as they are. Write code only for what the file can't describe.

People who prefer the mouse have a visual editor: the README at https://github.com/goncalo-floro/easytp-novel links to it. It opens the same file.
