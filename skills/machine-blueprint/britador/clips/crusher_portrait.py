"""Jaw crusher, figure layout, tall frame for a vertical clip. ~24 s."""


def build(r, Script, c):
    d = r["drive"]
    thumb = lambda v: (d["x"] + 9 + (d["w"] - 18) * v / 100, d["y"] + d["h"] / 2)
    st = r["stage"]

    s = Script(start=(st["w"] * 0.55, st["h"] * 0.48))
    s.wait(2.2)
    s.move(c(r["next"]), 0.7).wait(0.08).click()
    s.wait(1.3).click()
    s.wait(1.3).click()
    s.wait(1.0)
    s.move(c(r["play"]), 0.5).wait(0.08).click()
    s.wait(0.4).move(thumb(30), 0.6).wait(0.1).drag(thumb(80), 1.2)
    s.wait(1.8)
    s.move((st["w"] * 0.62, st["h"] * 0.42), 0.6).wait(0.1).drag((st["w"] * 0.38, st["h"] * 0.46), 1.6)
    s.wait(0.4).drag((st["w"] * 0.58, st["h"] * 0.44), 1.6)
    s.wait(0.35).move(c(r["toggles"]["frame"]), 0.7).wait(0.08).click()
    s.wait(1.6).click()
    s.wait(0.3).move(c(r["speeds"][0]), 0.6).wait(0.08).click()
    s.wait(0.2).move((st["w"] * 0.7, st["h"] * 0.4), 0.6)
    s.wait(1.8)
    return s
