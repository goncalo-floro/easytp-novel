# {{nome}}

# Personagens
define ana = Character("Ana", image="ana", who_background="#c2415b")
define rui = Character("Rui", image="rui", who_background="#2f7f74")
define avo = Character("Avó Lena", image="avo", who_background="#8a5aa8")

image ana calm = "images/people/ana-calm.png"
image ana happy = "images/people/ana-happy.png"
image ana laugh = "images/people/ana-laugh.png"
image ana sad = "images/people/ana-sad.png"
image ana surprised = "images/people/ana-surprised.png"
image ana shy = "images/people/ana-shy.png"
image ana worried = "images/people/ana-worried.png"
image rui shy = "images/people/rui-shy.png"
image rui happy = "images/people/rui-happy.png"
image rui calm = "images/people/rui-calm.png"
image rui surprised = "images/people/rui-surprised.png"
image rui smirk = "images/people/rui-smirk.png"
image avo happy = "images/people/avo-happy.png"
image avo smirk = "images/people/avo-smirk.png"
image avo serious = "images/people/avo-serious.png"

# Cenários
image bg estacao = Transform("images/places/estacao.png", xysize=(1280, 720), fit="cover")
image bg cafe = Transform("images/places/cafe.png", xysize=(1280, 720), fit="cover")
image bg praia = Transform("images/places/praia.png", xysize=(1280, 720), fit="cover")
image bg biblioteca = Transform("images/places/biblioteca.png", xysize=(1280, 720), fit="cover")
image bg terraco = Transform("images/places/terraco.png", xysize=(1280, 720), fit="cover")
image bg quarto = Transform("images/places/quarto.png", xysize=(1280, 720), fit="cover")

default player = "Alex"

label start:
    call screen ask_name("Como te chamas?", "Alex")
    $ player = _return.strip() or "Alex"
    jump scene_estacao

# Finais
label end_ana:
    scene bg terraco with dissolve
    window hide
    $ reach("ana")
    call screen ending("ana")
    return

label end_rui:
    scene bg praia with dissolve
    window hide
    $ reach("rui")
    call screen ending("rui")
    return

label end_comboio:
    scene bg estacao with dissolve
    window hide
    $ reach("comboio")
    call screen ending("comboio")
    return

label end_tu:
    scene bg quarto with dissolve
    window hide
    $ reach("tu")
    call screen ending("tu")
    return

label stuck:
    window hide
    call screen ending(None)
    return
