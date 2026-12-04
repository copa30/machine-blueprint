"""Jaw crusher on the sheet: step the four phases, run, open the rpm, orbit, cut the frame, scrub. ~32 s."""


def build(r, Script, c):
    d = r["drive"]
    thumb = lambda v: (d["x"] + 9 + (d["w"] - 18) * v / 100, d["y"] + d["h"] / 2)
    ch = r["chart"]
    chart_at = lambda deg: (ch["x"] + 52 + (ch["w"] - 58) * deg / 360, ch["y"] + ch["h"] * 0.42)
    st = r["stage"]

    s = Script(start=(st["w"] * 0.55, st["h"] * 0.58))
    s.wait(2.4)
    s.move(c(r["next"]), 0.7).wait(0.1).click()     # enche -> aperta
    s.wait(1.5).click()                             # -> quebra
    s.wait(1.5).click()                             # -> solta
    s.wait(1.3)
    s.move(c(r["play"]), 0.5).wait(0.08).click()
    s.wait(0.45).move(c(r["speeds"][2]), 0.7).wait(0.08).click()   # 1/3
    s.wait(0.35).move(thumb(32), 0.55).wait(0.1).drag(thumb(88), 1.25)
    s.wait(2.3)
    s.move((st["w"] * 0.48, st["h"] * 0.55), 0.7).wait(0.1).drag((st["w"] * 0.34, st["h"] * 0.48), 1.7)
    s.wait(0.45).drag((st["w"] * 0.50, st["h"] * 0.56), 1.7)
    s.wait(0.4).move(c(r["toggles"]["frame"]), 0.75).wait(0.08).click()
    s.wait(1.8).click()
    s.wait(0.35).move(chart_at(40), 0.7).wait(0.1).drag(chart_at(300), 2.1)
    s.wait(0.4).move(c(r["speeds"][0]), 0.65).wait(0.08).click()    # 1/30
    s.wait(0.25).move((st["w"] * 0.72, st["h"] * 0.62), 0.7)
    s.wait(2.2)
    return s
