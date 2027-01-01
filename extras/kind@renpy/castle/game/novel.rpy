# As regras: stats, marcas e quem está no palco. Para mudares os valores das stats, muda STATS.
# The rules: stats, flags and who is on stage. To change the stats, change STATS.

define STATS = {
    "coragem": {"name": "Coragem", "of": "", "who": "", "start": 1, "min": 0, "max": 5, "show": True, "color": "#f0c04c", "levels": [{"from": 0, "name": "A tremer", "text": "", "face": "", "away": False, "add": {}, "flag": []}, {"from": 3, "name": "De cabeça erguida", "text": "", "face": "", "away": False, "add": {}, "flag": []}]},
    "iris": {"name": "Confiança", "of": "iris", "who": "Íris", "start": 1, "min": 0, "max": 5, "show": True, "color": "#9a7bd6", "levels": [{"from": 0, "name": "Desconfiada", "text": "", "face": "serious", "away": False, "add": {}, "flag": []}, {"from": 3, "name": "Do teu lado", "text": "", "face": "happy", "away": False, "add": {}, "flag": []}]},
}
define SPEAKERS = {"iris": {"first": "serious", "at": None, "size": 1}, "guarda": {"first": "serious", "at": None, "size": 1.05}}
define CHAPTERS = [{"title": "O relógio parado", "text": "", "scenes": ["salao", "guarda", "livros"]}, {"title": "Para lá dos muros", "text": "", "scenes": ["floresta", "rainha"]}]
define ENDINGS = {"sono": {"title": "O castelo adormecido", "text": "A manhã nunca chegou. Ninguém deu por isso.", "kind": "bad", "hint": "Há noites que não se podem deixar passar"}, "manha": {"title": "A décima segunda badalada", "text": "O relógio bate. O sol entra pelas janelas, e a Íris ri-se pela primeira vez.", "kind": "good", "hint": ""}, "noite": {"title": "Mais um bocadinho", "text": "Ficaram as três a ver as estrelas. A manhã soube esperar.", "kind": "secret", "hint": "Nem toda a gente quer ser salva"}}

default stat = Stats()
default flags = []
default been = []
default reached = first_levels()
default cast = {}
default chapter_now = None
default persistent.endings = []

init -10 python:
    class Stats(object):
        def __init__(self):
            for k, d in STATS.items():
                setattr(self, k, d["start"])

    def has(x):
        return x in store.flags

    def seen(x):
        return x in store.been

    def ended(x):
        return x in (persistent.endings or [])

    def level_of(k):
        now = None
        for l in STATS[k]["levels"]:
            if getattr(store.stat, k) >= l["from"]:
                now = l
        return now

    def first_levels():
        out = []
        for k, d in STATS.items():
            now = None
            for l in d["levels"]:
                if d["start"] >= l["from"]:
                    now = l
            if now:
                out.append("%s:%s" % (k, now["from"]))
        return out

    def add(flag="", unflag="", quiet=False, **stats):
        """add(coragem=1, flag="carta"): muda stats e marcas, e mostra o que mudou."""
        for k, n in stats.items():
            d = STATS[k]
            before = getattr(store.stat, k)
            now = max(d["min"], min(d["max"], before + n))
            if now == before:
                continue
            setattr(store.stat, k, now)
            if d["show"] and not quiet:
                renpy.notify(("+%s %s" if now > before else "%s %s") % (now - before, d["name"]))
            l = level_of(k)
            if l and "%s:%s" % (k, l["from"]) not in store.reached:
                store.reached.append("%s:%s" % (k, l["from"]))
                if l["add"] or l["flag"]:
                    add(flag=" ".join(l["flag"]), quiet=quiet, **l["add"])
        for f in flag.split():
            if f not in store.flags:
                store.flags.append(f)
        for f in unflag.split():
            if f in store.flags:
                store.flags.remove(f)
        if not quiet:
            faces()

    def trial(test, *changes):
        """O que aconteceria se estas mudanças já tivessem sido feitas."""
        keep = (dict(store.stat.__dict__), list(store.flags), list(store.reached))
        try:
            for c in changes:
                c = dict(c)
                when = c.pop("when", None)
                if when is None or when():
                    add(quiet=True, **c)
            return bool(test())
        finally:
            store.stat.__dict__.update(keep[0])
            store.flags[:] = keep[1]
            store.reached[:] = keep[2]

    # ---------- o palco ----------
    def mood(who):
        face, away = "", False
        for k, d in STATS.items():
            if d["of"] == who:
                l = level_of(k)
                if l and l["face"]:
                    face = l["face"]
                if l and l["away"]:
                    away = True
        return face, away

    def appear(who, face="", at=None, flip=None, size=None):
        """Mostra alguém. Sem face, fica com a do nível em que a stat dessa pessoa está."""
        usual, away = mood(who)
        if away:
            return leave(who)
        old = store.cast.get(who) if renpy.showing(who) else None
        new = dict(old) if old else {"at": None, "flip": False, "size": 1, "set": False, "face": ""}
        if face:
            new["face"], new["set"] = face, True
        elif not new["set"]:
            new["face"] = usual or SPEAKERS[who]["first"]
        if at is not None:
            new["at"] = at
        elif new["at"] is None:
            new["at"] = SPEAKERS[who]["at"]
            if new["at"] is None:
                taken = [c["at"] for w, c in store.cast.items() if w != who and renpy.showing(w)]
                new["at"] = next((x for x in (50, 22, 78, 36, 64) if not any(abs(x - t) < 14 for t in taken)), 50)
        if flip is not None:
            new["flip"] = flip
        if size is not None:
            new["size"] = size
        store.cast[who] = new
        renpy.show((who, new["face"]), at_list=[spot(new["at"], new["flip"], new["size"], SPEAKERS[who]["size"])])

    def leave(who):
        store.cast.pop(who, None)
        renpy.hide(who)

    def clear():
        for who in SPEAKERS:
            if renpy.showing(who):
                renpy.hide(who)
        store.cast = {}

    def faces():
        for who, c in list(store.cast.items()):
            if renpy.showing(who) and not c["set"]:
                face, away = mood(who)
                if away:
                    leave(who)
                elif face and face != c["face"]:
                    appear(who)

    def change_place(place, keep=False):
        renpy.scene()
        renpy.show(("bg", place))
        if keep:
            for who, c in list(store.cast.items()):
                appear(who)
        else:
            store.cast = {}

    def enter(scene, keep=False):
        if scene not in store.been:
            store.been.append(scene)
        if not keep:
            clear()
        for i, c in enumerate(CHAPTERS):
            if scene in c["scenes"] and store.chapter_now != i:
                store.chapter_now = i
                renpy.call_screen("chapter_card", i + 1, c["title"], c["text"])

    def reach(ending):
        if ending not in persistent.endings:
            persistent.endings = persistent.endings + [ending]

transform spot(x=50, flip=False, size=1, big=1):
    anchor (0.5, 1.0)
    pos (x / 100.0, 1.0)
    xysize (424, 662)
    fit "contain"
    xzoom (-1.0 if flip else 1.0)
    zoom size * big
