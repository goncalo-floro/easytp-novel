# Joga sozinho e escreve o que aconteceu, para se comparar com as regras do browser. Só os testes o usam.
init 999 python:
    import os, json
    _trace = []
    _seed = [int(os.environ.get("NOVEL_SEED", "1"))]
    persistent.endings = [x for x in os.environ.get("NOVEL_ENDED", "").split(",") if x]

    def _roll(n):
        _seed[0] = _seed[0] * 16807 % 2147483647
        return _seed[0] % n

    def _look():
        out = {}
        for tag in renpy.get_showing_tags():
            out[tag] = " ".join(renpy.get_attributes(tag) or ())
        return {"stage": out, "stats": dict((k, getattr(store.stat, k)) for k in STATS), "flags": sorted(store.flags)}

    def _write(**what):
        what.update(_look())
        _trace.append(what)

    def _say(self, what, *args, **kwargs):
        _write(type="say", who=renpy.substitute(self.name) if self.name else "", text=renpy.substitute(what))

    renpy.character.ADVCharacter.__call__ = _say

    def menu(items, set_expr=None, args=None, kwargs=None, item_arguments=None, **more):
        shown = []
        for label, value in items:
            if value is not None:
                shown.append((label, value, not value.kwargs.get("locked", False)))
        _write(type="choices", choices=[[a, c] for a, b, c in shown])
        ready = [b for a, b, c in shown if c]
        picked = ready[_roll(len(ready))]
        return getattr(picked, "value", picked)

    def _screen(name, *args, **kwargs):
        if name == "ask_name":
            return args[1]
        if name == "chapter_card":
            _write(type="chapter", title=args[1])
        if name == "ending":
            _write(type="end", ending=args[0])
            with open(os.environ["NOVEL_OUT"], "w") as f:
                json.dump(_trace, f)
            renpy.quit()

    renpy.call_screen = renpy.exports.call_screen = _screen
    renpy.pause = renpy.exports.pause = lambda *a, **k: None
    config.skipping = None
    config.performance_test = False
    preferences.transitions = 0

label splashscreen:
    jump start
