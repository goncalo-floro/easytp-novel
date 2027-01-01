# {{nome}}

# Personagens
define ana = Character("Ana", image="ana", who_background="#c2415b")

image ana calm = "images/people/ana-calm.png"
image ana happy = "images/people/ana-happy.png"
image ana sad = "images/people/ana-sad.png"

# Cenários
image bg inicio = Transform("images/places/inicio.png", xysize=(1280, 720), fit="cover")

default player = ""

label start:
    jump scene_inicio

# Finais
label end_fim:
    window hide
    $ reach("fim")
    call screen ending("fim")
    return

label stuck:
    window hide
    call screen ending(None)
    return
