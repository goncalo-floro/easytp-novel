# Os ecrãs: a caixa das falas, as escolhas e os menus. As cores e as letras estão logo aqui em cima.
# The screens: the dialogue box, the choices and the menus. Colors and fonts are right here at the top.

define ACCENT = "#f0c04c"
define INK = "#fdf8ef"
define ON_ACCENT = "#1d1526"
define FONT = "fonts/playfair-regular.ttf"
define BOLD = "fonts/playfair-bold.ttf"
define TITLE = "fonts/playfair-bold.ttf"

init python:
    renpy.config.font_replacement_map[FONT, True, False] = (BOLD, False, False)

style default:
    font FONT
    size 27
    color INK
    language "unicode"
    line_spacing 2

style button_text:
    color INK
    hover_color ACCENT
    selected_color ACCENT
    insensitive_color "#ffffff66"

style bar:
    left_bar Solid(ACCENT)
    right_bar Solid("#ffffff33")
    thumb None
    ysize 12

style slider is bar
style slider:
    hover_left_bar Solid(INK)
    ysize 22

style vscrollbar:
    xsize 8
    base_bar Solid("#ffffff22")
    thumb Solid(ACCENT)
    unscrollable "hide"

# ---------- as falas ----------
screen say(who, what):
    window:
        id "window"
        text what id "what"
        if who is not None:
            window:
                id "namebox"
                style "namebox"
                text who id "who"

style window:
    xalign 0.5
    yalign 1.0
    xfill True
    ysize 212
    background Composite((1280, 212), (0, 0), Transform(Solid("#241433"), alpha=0.88), (0, 0), Solid(ACCENT, xysize=(1280, 3)))
    padding (150, 34, 150, 40)

style namebox:
    xpos 0
    ypos -56
    background None
    padding (0, 0)

style say_label:
    font BOLD
    size 28
    color "#ffffff"
    outlines [(2, "#00000055", 0, 1)]

style say_dialogue:
    size 28
    layout "subtitle"
    text_align 0.0

init python:
    config.window_icon = "gui/icon.png"
    config.character_id_prefixes = ["namebox"]
    _real_character = Character

    def Character(name=None, kind=adv, **args):
        """who_background é a cor da etiqueta com o nome."""
        color = args.pop("who_background", None)
        if color and name is not None:
            args["namebox_background"] = Frame(Transform("gui/name.png", matrixcolor=TintMatrix(color)), 8, 8)
            args["namebox_padding"] = (16, 3, 16, 5)
        return _real_character(name, kind=kind, **args)

# ---------- as escolhas ----------
screen choice(items):
    style_prefix "choice"
    add Solid("#00000055")
    vbox:
        for i in items:
            $ closed = i.kwargs.get("locked", False)
            $ small = i.kwargs.get("hint") or (i.kwargs.get("needs") if closed else "")
            button:
                action (NullAction() if closed else i.action)
                if closed:
                    background Transform(Frame("gui/button.png", 16, 16), alpha=0.6)
                    hover_background Transform(Frame("gui/button.png", 16, 16), alpha=0.6)
                vbox:
                    style "vbox"
                    xalign 0.5
                    if closed:
                        text "Trancado: " + i.caption style "choice_locked"
                    else:
                        text i.caption style "choice_open"
                    if small:
                        text small style ("choice_hint" if closed else "choice_open_hint")

style choice_vbox:
    xalign 0.5
    ypos 250
    yanchor 0.5
    spacing 12

style choice_button:
    xsize 760
    padding (26, 12, 26, 14)
    background Frame("gui/button.png", 16, 16)
    hover_background Frame("gui/button_hover.png", 16, 16)

style choice_open:
    xalign 0.5
    text_align 0.5
    hover_color ON_ACCENT

style choice_open_hint is choice_open:
    size 20

style choice_locked:
    xalign 0.5
    text_align 0.5
    color "#ffffffaa"

style choice_hint is choice_locked:
    size 20

# ---------- a barra de baixo ----------
init python:
    config.overlay_screens.append("quick_menu")

default quick_menu = True

screen quick_menu():
    zorder 100
    if quick_menu and not main_menu and not any(renpy.get_screen(s) for s in ("chapter_card", "ending", "ask_name")):
        hbox:
            style_prefix "quick"
            xalign 0.5
            yalign 1.0
            yoffset -4
            spacing 4
            textbutton "Voltar" action Rollback()
            textbutton "Histórico" action ShowMenu("history")
            textbutton "Auto" action Preference("auto-forward", "toggle")
            textbutton "Saltar" action Skip() alternate Skip(fast=True, confirm=True)
            textbutton "Como está tudo" action ShowMenu("how_things_are")
            textbutton "Gravar" action ShowMenu("save")
            textbutton "Carregar" action ShowMenu("load")
            textbutton "Opções" action ShowMenu("preferences")
            textbutton "Início" action MainMenu()

style quick_button:
    padding (9, 2)

style quick_button_text:
    size 17
    outlines [(1, "#000000aa", 0, 1)]

# ---------- o início ----------
screen main_menu():
    tag menu
    add "bg salao"
    add "iris serious" at spot(74, big=1)
    add Transform(Solid("#08050e"), alpha=0.62) xsize 620
    vbox:
        xpos 76
        yalign 0.5
        xsize 500
        spacing 12
        text "{{{{nome}}" style "big_title"
        text "O relógio parou e a rainha desapareceu. Tens até de manhã."
        null height 8
        vbox:
            style_prefix "main"
            spacing 9
            textbutton "Começar" action Start()
            textbutton "Carregar" action ShowMenu("load")
            textbutton "Finais" + " %d/%d" % (len(persistent.endings), len(ENDINGS)) action ShowMenu("gallery")
            textbutton "Opções" action ShowMenu("preferences")
            if renpy.variant("pc"):
                textbutton "Fechar" action Quit(confirm=False)

style big_title:
    font TITLE
    size 64
    line_leading 2
    outlines [(3, "#00000066", 0, 2)]

style main_button:
    xsize 280
    padding (18, 8)
    background Frame("gui/button.png", 16, 16)
    hover_background Frame("gui/button_hover.png", 16, 16)

style main_button_text:
    color INK
    hover_color ON_ACCENT

# ---------- as janelas ----------
screen sheet(title):
    modal True
    add Transform(Solid("#05030a"), alpha=0.66)
    key "game_menu" action Return()
    frame:
        background Frame("gui/panel.png", 16, 16)
        align (0.5, 0.5)
        xsize 900
        ysize 610
        padding (36, 22, 36, 28)
        vbox:
            spacing 14
            fixed:
                ysize 54
                text title font TITLE size 40
                textbutton "Fechar" action Return() xalign 1.0 yalign 0.5
            transclude

screen file_slots(title):
    use sheet(title):
        grid 3 2:
            spacing 16
            for i in range(1, 7):
                button:
                    xsize 265
                    padding (10, 10)
                    background Solid("#ffffff18")
                    hover_background Solid("#ffffff33")
                    action FileAction(i)
                    vbox:
                        spacing 4
                        fixed:
                            xysize (245, 138)
                            add FileScreenshot(i, empty=Solid("#00000055")) xysize (245, 138) fit "cover"
                        text FileTime(i, format="%d/%m/%Y, %H:%M", empty="Vazio") size 20

screen save():
    tag menu
    use file_slots("Gravar")

screen load():
    tag menu
    use file_slots("Carregar")

screen preferences():
    tag menu
    use sheet("Opções"):
        vbox:
            spacing 12
            text "Velocidade do texto"
            bar value Preference("text speed") style "slider"
            text "Auto"
            bar value Preference("auto-forward time") style "slider"
            text "Música"
            bar value Preference("music volume") style "slider"
            text "Sons"
            bar value Preference("sound volume") style "slider"
            null height 6
            hbox:
                spacing 24
                textbutton "Ecrã inteiro" action Preference("display", "toggle")
                if not main_menu:
                    textbutton "Início" action MainMenu()

screen history():
    tag menu
    predict False
    use sheet("Histórico"):
        viewport:
            mousewheel True
            draggable True
            scrollbars "vertical"
            yinitial 1.0
            vbox:
                spacing 14
                xsize 790
                for h in _history_list:
                    vbox:
                        if h.who:
                            text h.who font BOLD color ACCENT
                        text renpy.filter_text_tags(h.what, allow=["i", "b"]) substitute False

define config.history_length = 200

screen how_things_are():
    tag menu
    use sheet("Como está tudo"):
        viewport:
            mousewheel True
            draggable True
            scrollbars "vertical"
            vbox:
                spacing 16
                xsize 790
                for k, d in STATS.items():
                    if d["show"]:
                        $ value = getattr(stat, k)
                        $ level = level_of(k)
                        vbox:
                            spacing 3
                            hbox:
                                text (d["who"] + ": " if d["who"] else "") + d["name"] xsize 730
                                text str(value) font BOLD
                            bar:
                                value StaticValue(value - d["min"], d["max"] - d["min"])
                                left_bar Solid(d["color"])
                            if level and (level["name"] or level["text"]):
                                text ". ".join(x for x in (level["name"], level["text"]) if x) size 21 color "#ffffffbb"

screen gallery():
    tag menu
    use sheet("Finais"):
        viewport:
            mousewheel True
            draggable True
            scrollbars "vertical"
            vbox:
                spacing 10
                xsize 790
                for k, e in ENDINGS.items():
                    frame:
                        background Solid("#ffffff22" if ended(k) else "#ffffff0d")
                        xfill True
                        padding (18, 10)
                        vbox:
                            text (e["title"] if ended(k) else "? ? ?") font BOLD
                            text (ENDING_KINDS.get(e["kind"], "Final") if ended(k) else e["hint"] or "Por descobrir") size 21 color "#ffffffbb"

define ENDING_KINDS = {"good": "Final feliz", "bad": "Final triste", "open": "Final em aberto", "secret": "Final secreto"}

screen ending(k):
    modal True
    add Transform(Solid("#08050e"), alpha=0.8)
    vbox:
        align (0.5, 0.5)
        xmaximum 800
        spacing 20
        if k:
            text ENDING_KINDS.get(ENDINGS[k]["kind"], "Final") xalign 0.5 color ACCENT
            text ENDINGS[k]["title"] font TITLE size 64 xalign 0.5 text_align 0.5
            text renpy.substitute(ENDINGS[k]["text"]) xalign 0.5 text_align 0.5
            text "{n} de {m} finais".replace("{n}", str(len(persistent.endings))).replace("{m}", str(len(ENDINGS))) size 22 xalign 0.5 color "#ffffffbb" substitute False
        else:
            text "A história pára aqui." font TITLE size 48 xalign 0.5
        hbox:
            style_prefix "main"
            xalign 0.5
            spacing 14
            textbutton "Voltar" action Rollback()
            textbutton "Início" action Return()

screen chapter_card(n, title, text):
    modal True
    add Transform(Solid("#08050e"), alpha=0.86)
    button:
        xfill True
        yfill True
        action Return()
        vbox:
            align (0.5, 0.5)
            spacing 12
            if len(CHAPTERS) > 1:
                text "Capítulo" + " %d" % n color ACCENT xalign 0.5
            text title font TITLE size 64 xalign 0.5 text_align 0.5
            if text:
                text text xalign 0.5 color "#ffffffcc"
    key "dismiss" action Return()
    if _preferences.afm_enable:
        timer 2.4 action Return()

screen ask_name(question, default_name):
    default typed = default_name
    add Solid("#120d1c")
    vbox:
        align (0.5, 0.45)
        spacing 26
        text question font TITLE size 52 xalign 0.5
        frame:
            background Solid("#ffffff22")
            padding (20, 12)
            xsize 440
            xalign 0.5
            input value ScreenVariableInputValue("typed", returnable=True) length 24 xalign 0.5 color INK
        textbutton "Continuar" action Return(typed) xalign 0.5 style "main_button" text_style "main_button_text"

screen confirm(message, yes_action, no_action):
    modal True
    zorder 200
    add Transform(Solid("#05030a"), alpha=0.66)
    frame:
        background Frame("gui/panel.png", 16, 16)
        align (0.5, 0.5)
        xsize 620
        padding (36, 30)
        vbox:
            spacing 24
            text _(message) xalign 0.5 text_align 0.5
            hbox:
                xalign 0.5
                spacing 60
                textbutton "OK" action yes_action
                textbutton "Voltar" action no_action
    key "game_menu" action no_action

screen notify(message):
    zorder 100
    frame at notify_in:
        background Frame("gui/button.png", 16, 16)
        pos (26, 22)
        padding (20, 8, 20, 10)
        text message size 22
    timer 2.6 action Hide("notify")

transform notify_in:
    on show:
        alpha 0 xoffset -20
        linear .2 alpha 1 xoffset 0
    on hide:
        linear .3 alpha 0

screen skip_indicator():
    zorder 100
    text "Saltar" + "..." pos (26, 80) size 20
