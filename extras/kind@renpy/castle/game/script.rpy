# {{nome}}

# Personagens
define iris = Character("Íris", image="iris", who_background="#7f5cc4")
define guarda = Character("Guarda", image="guarda", who_background="#3f7a58")

image iris serious = "images/people/iris-serious.png"
image iris happy = "images/people/iris-happy.png"
image iris surprised = "images/people/iris-surprised.png"
image iris worried = "images/people/iris-worried.png"
image iris angry = "images/people/iris-angry.png"
image guarda serious = "images/people/guarda-serious.png"
image guarda sleepy = "images/people/guarda-sleepy.png"
image guarda surprised = "images/people/guarda-surprised.png"

# Cenários
image bg salao = Transform("images/places/salao.png", xysize=(1280, 720), fit="cover")
image bg biblioteca = Transform("images/places/biblioteca.png", xysize=(1280, 720), fit="cover")
image bg floresta = Transform("images/places/floresta.png", xysize=(1280, 720), fit="cover")
image bg manha = Transform("images/places/manha.png", xysize=(1280, 720), fit="cover")

default player = ""

label start:
    jump scene_salao

# Finais
label end_sono:
    scene bg salao with dissolve
    window hide
    $ reach("sono")
    call screen ending("sono")
    return

label end_manha:
    scene bg manha with dissolve
    window hide
    $ reach("manha")
    call screen ending("manha")
    return

label end_noite:
    scene bg floresta with dissolve
    window hide
    $ reach("noite")
    call screen ending("noite")
    return

label stuck:
    window hide
    call screen ending(None)
    return
