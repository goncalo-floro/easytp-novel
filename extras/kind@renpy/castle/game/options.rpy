init -2 python:
    gui.init(1280, 720)

define _game_menu_screen = "preferences"
define config.name = "{{nome}}"
define gui.show_name = False
define config.version = "1.0"
define build.name = "nome"
define config.save_directory = "nome-598900248"
define config.has_sound = True
define config.has_music = True
define config.has_voice = False
define config.main_menu_music = None
define config.enter_transition = dissolve
define config.exit_transition = dissolve
define config.after_load_transition = dissolve
define config.end_game_transition = dissolve
define config.window = "auto"
define config.old_substitutions = False
default preferences.text_cps = 45
default preferences.afm_time = 15

init python:
    build.classify("**~", None)
    build.classify("**.bak", None)
    build.classify("**/.**", None)
    build.classify("**/#**", None)
    build.documentation("*.md")
