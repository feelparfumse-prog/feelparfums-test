from studio import *
V = "Eau de Parfum  100 ml"; T = "Eau de Toilette  100 ml"; X = "Extrait de Parfum  50 ml"
DK, LT = "#2a2520", "#efe4cf"
P = {
 "soie-blanche":     dict(form="orvaine", title="Soie Blanche", sub="Maison Orvaine", conc=V, liquid="#f5cfae", density=.7, cap="ivory", collar="palegold", ink=DK),
 "rose-minerale":    dict(form="orvaine", title="Rose Minérale", sub="Maison Orvaine", conc=V, liquid="#ee7f72", density=1.0, cap="marble", collar="copper", ink=DK),
 "figue-dombre":     dict(form="orvaine", title="Figue d’Ombre", sub="Maison Orvaine", conc=V, liquid="#a3b04a", density=1.3, cap="walnut", collar="gold", ink=DK),
 "iris-velours":     dict(form="orvaine", title="Iris Velours", sub="Maison Orvaine", conc=X, liquid="#9b78a8", density=1.3, cap="palegold", collar="palegold", ink=DK),
 "rook-riet":        dict(form="veldhaar", title="Rook & Riet", sub="Atelier Veldhaar", conc=V, liquid="#b8661a", density=2.4, cap="blackstone", collar="gun", ink=DK, paper="#ece3d1"),
 "zilt":             dict(form="veldhaar", title="Zilt", sub="Atelier Veldhaar", conc=T, liquid="#9fc4c0", density=.8, cap="marble", collar="steel", ink=DK, paper="#f2eee6"),
 "grafiet":          dict(form="veldhaar", title="Grafiet", sub="Atelier Veldhaar", conc=X, liquid="#4a3326", density=4.5, cap="gun", collar="gun", ink="#e9e1d2", paper="#24211f"),
 "limonaia":         dict(form="solvento", title="Limonaia", sub="Casa Solvento", conc=T, liquid="#f3d24a", density=1.1, cap="ash", collar="palegold", ink=DK),
 "neroli-sospeso":   dict(form="solvento", title="Neroli Sospeso", sub="Casa Solvento", conc=T, liquid="#f6dc92", density=.9, cap="ivory", collar="gold", ink=DK),
 "pineta":           dict(form="solvento", title="Pineta", sub="Casa Solvento", conc=T, liquid="#7fa262", density=1.3, cap="oak", collar="bronze", ink=DK),
 "cedar-room":       dict(form="halvorn", title="Cedar Room", sub="Studio Halvorn", conc=V, liquid="#c47a30", density=1.5, cap="walnut", collar="gun", ink=DK, style="sans"),
 "cold-vetiver":     dict(form="halvorn", title="Cold Vetiver", sub="Studio Halvorn", conc=T, liquid="#9dbfa0", density=1.0, cap="steel", collar="steel", ink=DK, style="sans"),
 "white-birch":      dict(form="halvorn", title="White Birch", sub="Studio Halvorn", conc=V, liquid="#f1dfba", density=.7, cap="ash", collar="steel", ink=DK, style="sans"),
 "ambre-safran":     dict(form="karsame", title="Ambre Safran", sub="Officine Karsamé", conc=X, liquid="#d2600f", density=2.6, cap="gold", collar="gold", ink="#f4e6c8"),
 "prune-de-minuit":  dict(form="karsame", title="Prune de Minuit", sub="Officine Karsamé", conc=V, liquid="#8a1c3c", density=3.0, cap="bronze", collar="bronze", ink="#f0dcc8"),
}
for k, v in P.items(): v["key"] = k
#            backdrop   ground            gobo      sun az, el, power, props
SET = {
 "soie-blanche":    ("#e6dccd", "cloth:#efe6d8", "window", -50, 34, 4.2, "none"),
 "rose-minerale":   ("#d3b3a4", "trav:#e3cfc0:#c4a491", "leaves", -48, 32, 4.4, "petals"),
 "figue-dombre":    ("#9c9b7d", "trav:#d3cab2:#a59b80", "leaves", 46, 34, 4.6, "figs"),
 "iris-velours":    ("#a8979f", "cloth:#8f7b88", None, -40, 38, 3.8, "none"),
 "rook-riet":       ("#5b4f43", "slate", "slats", -58, 30, 5.0, "reeds"),
 "zilt":            ("#b7bcb8", "trav:#dcd9d0:#b3aea3", None, 50, 36, 4.2, "pebbles"),
 "grafiet":         ("#34302c", "slate", "slats", 52, 28, 5.4, "slates"),
 "limonaia":        ("#e6d9b8", "plaster:#f0e4c4", "leaves", -52, 36, 5.0, "citrus"),
 "neroli-sospeso":  ("#ddd3c2", "plaster:#e6ddcd", "leaves", 48, 34, 4.4, "blossom"),
 "pineta":          ("#8b8d78", "log", "leaves", -46, 30, 4.8, "pine"),
 "cedar-room":      ("#8f745c", "cedar", "window", 50, 30, 5.0, "cedar"),
 "cold-vetiver":    ("#c3c6be", "marble", "slats", -54, 34, 3.8, "roots"),
 "white-birch":     ("#e8e2d6", "plaster:#f0ebe1", "window", 48, 32, 4.2, "birch"),
 "ambre-safran":    ("#b98f5f", "trav:#d9bf98:#ab8a5d", "window", -52, 28, 5.0, "amber"),
 "prune-de-minuit": ("#553a3b", "cloth:#5a2a33", None, -46, 34, 5.0, "plums"),
}


def ground(spec, rnd, flat=(0, 0, .95)):
    """Returns z of the surface the bottle stands on."""
    k, *c = spec.split(":")
    if k == "cloth":
        m = mat("cloth", c[0], .62, sheen=.35); box("g", (30, 30, .3), (0, 0, -.32), plaster("gp", c[0]))
        cloth("cl", 15, 15, (0, -1.5, 0), m, .30, seed=rnd.randint(1, 50), rot=28, freq=1.45, n=800 if c[0] == "#5a2a33" else 300, flat=(-.55, 1.4, 1.5)); return .012
    if k == "trav":
        box("g", (30, 30, .3), (0, 0, -.75), plaster("gp", c[0]))
        m = stone("tr", c[0], c[1], 1.4); box("b1", (3.3, 2.6, .45), (.2, .1, -.45), m, .015, 7); box("b2", (1.5, 1.4, 1.25), (1.9, 1.5, -.45), m, .015, -14); return 0
    if k == "plaster":
        m = plaster("gp", c[0], .1); box("g", (30, 30, .3), (0, 0, -.75), m); box("b1", (2.5, 2.2, .45), (0, 0, -.45), m, .02, -9); return 0
    if k == "slate":
        m = stone("sl", "#2d2a27", "#4a443d", 1.8, .42, .35); box("g", (30, 30, .3), (0, 0, -.75), plaster("gp", "#2a2623"))
        box("b1", (3.6, 2.8, .2), (-.2, .1, -.2), m, .012, 9); box("b0", (4.2, 3.2, .25), (.3, .2, -.45), m, .012, -6); return 0
    if k == "log":
        box("g", (30, 30, .3), (0, 0, -.75), plaster("gp", "#6d7258")); loft("log", "round", edge(2.7, 2.6, -.45, 0, .03), wood("lg", "#9a7a58", "#5d4735", .7, .7)); return 0
    if k == "cedar":
        m = wood("cd", "#a0714f", "#6b452e", .55, .8); box("g", (30, 30, .3), (0, 0, -.75), plaster("gp", "#6e4a31"))
        o = box("b1", (.8, 1.9, 3.6), (1.8, 0, -.23), m, .02, 0, (0, math.radians(-90))); box("b2", (.9, .9, 1.5), (-1.55, 1.25, -.45), m, .02, 20); return .17
    if k == "marble":
        m = stone("mb", "#e9e7e1", "#8d8c86", 1.5, .16, 0, "marble"); box("g", (30, 30, .3), (0, 0, -.3), m); return 0


def props(kind, rnd, spread=1.0, dense=1.0, z=0, clear=.85):
    def place(rmin=clear, rmax=1.75):
        if clear == 0: rmin = 0
        while True:
            x, y = rnd.uniform(-rmax, rmax)*spread, rnd.uniform(-1.15, .9)*spread
            if math.hypot(x, y*1.1) > rmin*spread: return x, y
    N = lambda n: int(n*dense)
    if kind == "petals":
        ms = [mat("pt", c, .5, sss=.25, sheen=.2) for c in ("#d98a80", "#e7aea3", "#c96f68", "#efc9bd")]
        for i in range(N(15)): x, y = place(.72, 1.55); petal("p", rnd.uniform(.28, .46), (x, y, z+.03), (rnd.uniform(-.25, .3), rnd.uniform(-.3, .3), rnd.uniform(0, 6.3)), rnd.choice(ms), i)
    if kind == "figs":
        m = mat("fg", "#4d3547", .42, coat=.2, sss=.1); g = mat("lf", "#5c6b3a", .55, sss=.1); g2 = mat("lf2", "#76844d", .55)
        for i, (x, y, s) in enumerate([(-1.05, -.25, .3), (-1.35, .35, .33), (1.0, -.5, .28)][:max(3, N(3))]+[(rnd.uniform(-1.6, 1.6)*spread, rnd.uniform(-1.2, 1.2)*spread, .3) for _ in range(N(4)-4)]):
            blob("f", s, (x, y, z+s*.82), m, (1, 1, .88), .05, 1.2, i); tube("st", [(x, y, z+s*1.55), (x+.02, y+.01, z+s*1.8), (x+.05, y+.02, z+s*2.05)], .035, g)
        for i in range(N(6)): x, y = place(.8, 1.5); leaf("l", rnd.uniform(.7, 1.0), rnd.uniform(.35, .5), (x, y, z+.06), (.12, rnd.uniform(-.2, .2), rnd.uniform(0, 6.3)), rnd.choice((g, g2)))
    if kind == "reeds":
        ms = [mat("rd", c, .7) for c in ("#a98a5c", "#8a6d45", "#c4a878")]
        for i in range(N(24)):
            x = rnd.choice((rnd.uniform(-1.7, -.75), rnd.uniform(.85, 1.8))) if dense < 1.5 else rnd.uniform(-2, 2); y = rnd.uniform(.35, 1.2); b = rnd.uniform(-.35, .35); h = rnd.uniform(1.7, 3.2)
            if dense >= 1.5: tube("r", [(x, -1.8, z+.05+i*.002), (x+b*.4, 0, z+.1+i*.003), (x+b, 1.8, z+.05+i*.002)], .02, rnd.choice(ms))
            else: tube("r", [(x, y, z), (x+b*.3, y, z+h*.5), (x+b, y-.1, z+h)], .018, rnd.choice(ms))
    if kind == "pebbles":
        ms = [stone("pb", a, b, 2.5, .6, .05, "marble") for a, b in (("#a9a59c", "#d8d3c8"), ("#d9d4c9", "#a39d90"), ("#6f6d69", "#a9a59c"), ("#c2b9a8", "#e8e2d6"))]
        for i in range(N(11)): x, y = place(.85, 1.55); s = rnd.uniform(.13, .34); blob("pb", s, (x, y, z+s*.5), rnd.choice(ms), (1.15, .9, .58), .1, .8, i)
        sm = mat("salt", "#ffffff", .25, 0, .35)
        for i in range(N(70)): x, y = place(.68, 1.5); s = rnd.uniform(.012, .035); box("s", (s*2, s*2, s*1.6), (x, y, z), sm, s*.15, rnd.uniform(0, 90))
    if kind == "slates":
        m = stone("sk", "#24221f", "#4d463e", 2, .32, .5)
        for i, (x, y, w, h, r) in enumerate([(-1.35, .75, .8, 1.5, 18), (-1.75, .2, .5, .7, -12), (1.35, .85, .9, .95, -22), (1.15, -.35, .42, .2, 30)]): blob("sl", 1, (x*spread, y*spread, z+h*.35), m, (w*.5, w*.42, h*.55), .22, 1.1, i+3, 5)
    if kind == "citrus":
        n1 = mat("lm", "#eebf2e", .38, sss=.15); nn, ll = n1.node_tree.nodes, n1.node_tree.links
        t = nn.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = 26; tc = nn.new("ShaderNodeTexCoord"); ll.new(tc.outputs["Object"], t.inputs["Vector"]); bp = nn.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .35; bp.inputs["Distance"].default_value = .02; ll.new(t.outputs[0], bp.inputs["Height"]); ll.new(bp.outputs[0], nn["Principled BSDF"].inputs["Normal"])
        g = mat("lf", "#4f6a35", .4, coat=.2); base = [(-1.02, -.2, .36), (1.08, -.05, .39), (.95, -.72, .3)]
        for i, (x, y, s) in enumerate(base if dense < 1.5 else [(-1.1, .3, .42), (.1, .75, .45), (1.05, .1, .43), (-.3, -.55, .4), (.75, -.8, .38), (-1.3, -.8, .4)]):
            o = blob("c", s, (x, y, z+s*.92), n1, (1.22, 1, 1), .025, 1.1, i, 5)
            tip = blob("t", s*.22, (x+1.2*s*math.cos(i*1.7), y+1.2*s*math.sin(i*1.7), z+s*.92), n1, (1.2, .8, .8), .02)
        for i in range(N(5)): x, y = place(.85, 1.4); leaf("l", rnd.uniform(.5, .75), rnd.uniform(.2, .28), (x, y, z+.08), (.15, .1, rnd.uniform(0, 6.3)), g)
    if kind == "blossom":
        w = mat("bl", "#fbf6ea", .5, sss=.3); y_ = mat("st", "#e0b04a", .6); g = mat("lf", "#6f8454", .45)
        for i in range(N(7)):
            x, y = place(.72, 1.3); r0 = rnd.uniform(0, 6.3); s = rnd.uniform(.2, .3); zz = z+.07
            for k in range(5): petal("p", s, (x, y, zz), (.38, 0, r0+k*1.2566), w, i*5+k)
            for k in range(9): a = k*.7; tube("s", [(x, y, zz), (x+.035*math.cos(a), y+.035*math.sin(a), zz+.09), (x+.06*math.cos(a), y+.06*math.sin(a), zz+.13)], .008, y_, False)
        for i in range(N(5)): x, y = place(.8, 1.35); leaf("l", rnd.uniform(.5, .7), .2, (x, y, z+.05), (.12, .1, rnd.uniform(0, 6.3)), g)
    if kind == "pine":
        g = [mat("pn", c, .5) for c in ("#4c6139", "#5f7547", "#3d5031")]; b = mat("tw", "#6b4a30", .8)
        for i in range(max(4, N(4))):
            x, y = [(-1.25, -.35), (1.25, .1), (-1.0, .75), (.95, -.75)][i % 4]; x += (i//4)*.5; a = rnd.uniform(0, 6.3); L = 1.15
            dx, dy = math.cos(a), math.sin(a); tube("b", [(x-dx*L/2, y-dy*L/2, z+.09), (x, y, z+.16), (x+dx*L/2, y+dy*L/2, z+.12)], .02, b)
            for k in range(70):
                t = k/70-.5; px, py = x+dx*L*t, y+dy*L*t; aa = a+rnd.choice((-1, 1))*rnd.uniform(.35, 1.0); l_ = rnd.uniform(.28, .42)
                tube("n", [(px, py, z+.14), (px+math.cos(aa)*l_*.6, py+math.sin(aa)*l_*.6, z+.16+rnd.uniform(-.06, .12)), (px+math.cos(aa)*l_, py+math.sin(aa)*l_, z+.13+rnd.uniform(-.1, .2))], .0065, rnd.choice(g))
    if kind == "cedar":
        ms = [wood("cs", c, e, .6, 1.5) for c, e in (("#b9764a", "#7d4627"), ("#9c5d38", "#5f331c"))]
        for i in range(N(9)):
            x, y = place(.85, 1.35); w = rnd.uniform(.12, .2); L = rnd.uniform(.35, .75); o = box("ck", (w, w*rnd.uniform(.6, 1), L), (x, y, z+w*.5), ms[i % 2], .012); o.rotation_euler = (math.radians(90), 0, rnd.uniform(0, 3.1))
        for i in range(N(14)):
            x, y = place(.75, 1.4); a = rnd.uniform(0, 6.3); l_ = rnd.uniform(.15, .35); tube("sp", [(x, y, z+.02), (x+l_*.5*math.cos(a), y+l_*.5*math.sin(a), z+.05), (x+l_*math.cos(a), y+l_*math.sin(a), z+.02)], .012, ms[0])
    if kind == "roots":
        ms = [mat("rt", c, .8) for c in ("#b49a70", "#8f7650", "#cdb88f")]
        for i in range(N(46)):
            x0 = rnd.uniform(-.95, -.8) if dense < 1.5 else rnd.uniform(-1, 1); y0 = rnd.uniform(-.5, .4)
            w = [(x0*spread+rnd.uniform(-.2, .2)+(-.12*k), y0+.32*(k-2)+rnd.uniform(-.13, .13), z+.04+rnd.uniform(0, .16)) for k in range(6)]; tube("r", w, .011, rnd.choice(ms))
    if kind == "birch":
        m = stone("bk", "#ebe5da", "#4b443d", 1.1, .75, .12, "birch")
        for i, (x, y, r, h) in enumerate([(-1.25, .9, .26, 6), (1.35, 1.2, .34, 6), (-1.9, 1.5, .3, 6)] if dense < 1.5 else [(-1.2+.62*k, .1*k, .27, 0) for k in range(5)]):
            o = loft("lg", "round", edge(2*r, 2*r*.96, -.45, h or 4, .02), m)
            o.location = (x, y, 0) if h else (x, -2, z+r)
            if not h: o.rotation_euler = (math.radians(-90), 0, math.radians(rnd.uniform(-7, 7)))
    if kind == "amber":
        am = glass("am", "#e07a1c", .06, 1.54); sf = mat("sf", "#b3301a", .6)
        for i in range(N(9)): x, y = place(.85, 1.4); s = rnd.uniform(.13, .28); blob("a", s, (x, y, z+s*.6), am, (1.1, .95, .75), .38, 1.5, i, 4)
        for i in range(N(80)): x, y = place(.7, 1.45); a = rnd.uniform(0, 6.3); l_ = rnd.uniform(.08, .16); tube("sf", [(x, y, z+.015), (x+l_*.5*math.cos(a), y+l_*.5*math.sin(a), z+.035), (x+l_*math.cos(a+.5), y+l_*math.sin(a+.5), z+.015)], .008, sf)
    if kind == "plums":
        m = mat("pl", "#3c1426", .28, coat=.35, sss=.08)
        for i, (x, y, s) in enumerate([(-1.05, -.3, .34), (-1.42, .35, .36), (1.1, -.35, .33)] if dense < 1.5 else [(-1, .4, .42), (0, .85, .44), (.95, .3, .42), (-.35, -.4, .43), (.65, -.75, .4), (-1.3, -.75, .41)]):
            blob("p", s, (x, y, z+s*.95+.03), m, (1, .94, .98), .03, 1, i, 5)


def studio_set(key, still=False):
    s = reset(); bg, gr, gb, az, el, pw, pr = SET[key]; rnd = random.Random(sum(map(ord, key)))
    world("#efe6d8" if lin(bg)[0] > .3 else "#a89a88", .5 if lin(bg)[0] > .3 else .3)
    box("w", (40, .3, 20), (0, 3.6, -5), plaster("wall", bg)); z = ground(gr, rnd)
    sun(az, el, pw, (1, .92, .80))
    if gb and not still: gobo(gb, az, el, (0, .6, 1.1), rnd.randint(1, 99))
    side = 1 if az < 0 else -1
    area((side*5, -2.5, 3), (0, 0, 1), 3, 120, (1, .96, .9)); area((-side*2.6, 2.2, 3.2), (0, 0, .9), 1.6, 70, (1, .95, .88))
    return rnd, z, pr


CAMZ = {"orvaine": 1.02, "veldhaar": .82, "solvento": .98, "halvorn": 1.12, "karsame": .98}
SC = {"orvaine": 1.0, "veldhaar": 1.16, "solvento": 1.02, "halvorn": .92, "karsame": 1.0}


def main_shot(k):
    rnd, z, pr = studio_set(k); f = P[k]["form"]; props(pr, rnd, z=z); bottle(P[k], (0, 0, z), rnd.choice((-1, 1))*rnd.uniform(7, 13), SC[f])
    camera((0, -10, 1.75+z), (0, 0, CAMZ[f]+.06+z), 88, 7, (0, -.3, 1)); return 960, 1200, 26


def detail_shot(k):
    rnd, z, pr = studio_set(k); f = P[k]["form"]; props(pr, rnd, z=z); bottle(P[k], (0, 0, z), -12 if k in ("rook-riet", "zilt", "pineta") else rnd.choice((-1, 1))*22, SC[f])
    camera((-2.4, -7.2, 2.3+z), (.05, 0, CAMZ[f]+.32+z), 118, 2.2, (0, -.35, CAMZ[f]+z)); return 960, 1200, 18


def still_shot(k):
    rnd, z, pr = studio_set(k, True)
    if pr != "none": props(pr, rnd, .82, 2.2, z, 0)
    camera((-.3, -4.6, 5.2), (0, -.05, .1), 88, 3.2, (0, -.2, .15)); return 960, 1200, 14


def big(kind):
    s = reset(); rnd = random.Random(7)
    if kind.startswith("hero"):
        world("#efe4d2", .5); box("w", (40, .3, 20), (0, 3.4, -5), plaster("wall", "#dccdb7", .1))
        tr = stone("tr", "#e6d8c3", "#bfa786", 1.1, .55, .3); box("g", (40, 12, .4), (0, 0, -.4), tr, .02)
        box("b1", (2.7, 2.2, .62), (2.35, .5, 0), tr, .015, -8); box("b2", (1.5, 1.5, 1.9), (3.75, 1.75, 0), tr, .015, 12); box("b3", (3.2, 1.6, .28), (.55, .35, 0), tr, .015, 5)
        bottle(P["rose-minerale"], (2.15, .15, .62), -10, 1.12); bottle(P["limonaia"], (.72, -.02, .28), 14, .92)
        bottle(P["ambre-safran"], (3.7, 1.55, 1.9), -8, .85)
        pt = [mat("pt", c, .5, sss=.25) for c in ("#e3a79b", "#efcabd")]
        for i in range(9): petal("p", rnd.uniform(.25, .42), (rnd.uniform(-.9, 3.4), rnd.uniform(-1.5, -.75), .03), (rnd.uniform(-.2, .3), rnd.uniform(-.3, .3), rnd.uniform(0, 6.3)), pt[i % 2], i)
        sun(-56, 30, 4.8, (1, .90, .76)); gobo("leaves", -56, 30, (1.4, 1.5, 1.6), 12, 7, 30, 1.25); area((5, -3, 3), (1.5, 0, 1), 3, 130, (1, .95, .9))
        if kind == "hero": camera((.8, -11.5, 2.0), (.8, 0, 1.55), 57, 7, (2, 0, 1)); return 2240, 1260, 32
        camera((2.0, -11.5, 2.6), (2.0, 0, 2.35), 60, 7, (2, 0, 1)); return 1080, 1620, 30
    if kind == "women":
        world("#efe0d6", .5); box("w", (40, .3, 20), (0, 3.6, -5), plaster("wall", "#d9b8a9")); box("g", (30, 30, .3), (0, 0, -.32), plaster("g", "#e0c4b6"))
        cloth("cl", 15, 15, (0, -1.5, 0), mat("c", "#e6cabc", .5, sheen=.3), .32, 9, 28, 1.4, flat=(-.55, 1.5, 2.2))
        bottle(P["rose-minerale"], (.42, -.1, .012), -12, 1.05); bottle(P["neroli-sospeso"], (-.95, .55, .012), 14, .9); sun(-50, 32, 4.4, (1, .9, .8)); gobo("window", -50, 32, (0, .6, 1.2)); area((5, -2, 3), (0, 0, 1), 3, 120)
        camera((-.1, -10, 2.1), (-.1, 0, 1.12), 78, 6, (.3, -.3, 1)); return 1040, 1300, 28
    if kind == "men":
        world("#b5a693", .55); box("w", (40, .3, 20), (0, 3.2, -5), wood("wall", "#7a5a40", "#4d3524", .6, .35)); m = stone("sl", "#2b2825", "#4a443d", 1.6, .36, .3); box("g", (30, 8, .3), (0, 0, -.3), m)
        box("b", (1.7, 1.5, .55), (.75, .5, 0), m, .012, 8); bottle(P["cedar-room"], (-.62, -.25, 0), 16, 1.0); bottle(P["cold-vetiver"], (.75, .35, .55), -12, .95)
        sun(54, 28, 6, (1, .86, .68)); gobo("window", 54, 28, (0, .6, 1.4)); area((-5, -2, 3), (0, 0, 1), 2.5, 300, (1, .93, .84)); camera((.05, -10, 2.0), (.05, 0, 1.3), 74, 6, (0, -.3, 1)); return 1040, 1300, 28
    if kind == "unisex":
        world("#ece5d8", .5); box("w", (40, .3, 20), (0, 3.6, -5), plaster("wall", "#c9c0ab")); m = stone("tr", "#ddd2bd", "#b5a688", 1.3); box("g", (30, 8, .3), (0, 0, -.3), m)
        box("b", (1.5, 1.4, .9), (-.85, .7, 0), m, .012, 12); bottle(P["white-birch"], (.55, -.15, 0), -14, 1); bottle(P["zilt"], (-.85, .5, .9), 8, .95)
        props("pebbles", rnd, .9, .5); sun(-54, 30, 4.8, (1, .91, .79)); gobo("leaves", -54, 30, (0, .8, 1.4), 5, 7, 26, 1.1); area((5, -2, 3), (0, 0, 1), 3, 120); camera((-.1, -10, 2.0), (-.1, 0, 1.28), 72, 6, (0, -.2, 1)); return 1040, 1300, 28
    if kind == "niche":
        world("#8f8375", .28); box("w", (40, .3, 20), (0, 3.6, -5), plaster("wall", "#3b352f")); m = stone("sl", "#2d2a27", "#51493f", 1.6, .3, .3); box("g", (30, 8, .3), (0, 0, -.3), m); box("b", (2.2, 1.6, .5), (.9, .6, 0), m, .012, -8)
        bottle(P["rook-riet"], (-.45, -.2, 0), 10, 1.2); bottle(P["grafiet"], (1.0, .5, .5), -12, 1.05); props("reeds", rnd, 1, .8); sun(-56, 26, 6, (1, .84, .64)); area((5, -1, 3), (0, 0, 1), 2, 170, (1, .92, .82)); area((-2, 3, 3), (0, 0, 1), 2, 110, (1, .85, .7))
        camera((.15, -10, 1.95), (.15, 0, 1.16), 78, 5, (-.3, -.4, 1)); return 1300, 1040, 28
    if kind == "editorial":
        world("#8a7a68", .22); box("w", (40, .3, 20), (0, 4.2, -5), plaster("wall", "#423830")); box("g", (30, 30, .3), (0, 0, -.32), plaster("g", "#3a322b"))
        cloth("cl", 17, 17, (0, -1, 0), mat("c", "#7a5c40", .38, sheen=.3, coat=.15), .8, 21, 32, .85, 320, flat=(.5, .85, 1.7)); bottle(P["ambre-safran"], (0, 0, .012), 10, 1.15)
        sun(148, 24, 5, (1, .78, .5)); area((-4.5, -2.5, 3.4), (0, 0, 1), 2, 260, (1, .88, .72)); area((3.5, 1.5, 2.2), (0, 0, .8), 1.2, 130, (1, .75, .48)); camera((-1.9, -7.6, 1.75), (.35, 0, .98), 70, 2.4, (0, -.35, 1)); return 1760, 1240, 32
    if kind == "extraits":
        world("#ead9c0", .45); box("w", (40, .3, 20), (0, 3.2, -5), plaster("wall", "#c6aa82", .1)); m = plaster("pl", "#cfb48d", .1); box("g", (30, 8, .3), (0, 0, -.3), m)
        for x, y, h, r in ((-1.75, .5, .5, 8), (0, .2, 1.05, -6), (1.75, .5, .26, 10)): loft("pd", "round", edge(1.45, 1.45, 0, h, .015), m).location = (x, y, 0)
        bottle(P["iris-velours"], (-1.75, .4, .5), 12, 1); bottle(P["ambre-safran"], (0, .1, 1.05), -8, 1); bottle(P["grafiet"], (1.75, .4, .26), -10, 1.1)
        sun(-52, 34, 5, (1, .9, .76)); gobo("window", -52, 34, (.1, .8, 1.5), 1, 7); area((5, -2, 3), (0, 0, 1), 3, 140); camera((0, -11.5, 2.3), (0, 0, 1.55), 72, 8, (0, 0, 1)); return 1680, 1200, 30
    if kind == "collection":
        world("#efe4d2", .5); box("w", (40, .3, 20), (0, 3.4, -5), plaster("wall", "#d8c9b3")); m = stone("tr", "#e2d5c0", "#bca687", 1.1); box("g", (40, 8, .4), (0, 0, -.4), m)
        for k, x, r in (("figue-dombre", -2.9, 12), ("rook-riet", -1.45, -8), ("pineta", -.05, 10), ("cold-vetiver", 1.3, -14), ("prune-de-minuit", 2.7, 8)): bottle(P[k], (x, .1*(-1)**int(x), 0), r, SC[P[k]["form"]])
        sun(-60, 26, 5, (1, .88, .72)); gobo("window", -60, 26, (0, 1, 1.4), 1, 7); area((5, -3, 3), (0, 0, 1), 3, 150); camera((-.1, -12, 2.0), (-.1, 0, 1.1), 57, 8, (0, 0, 1)); return 1760, 1100, 30



# ---------------------------------------------------------------- redesign: campaign plates
HERO = "rose-minerale"
def plate(kind):
    """Wide and tall campaign plates. Hero plates keep the bottle addressable for a matte."""
    rnd = random.Random(11)
    if kind.startswith("plate-hero"):
        reset(); tall = kind.endswith("mobile"); world("#efe4d2", .5); box("w", (40, .3, 24), (0, 3.0, -6), plaster("wall", "#d6c6af", .1))
        tr = stone("tr", "#e6d8c3", "#b89e7c", 1.1, .55, .32); box("g", (40, 12, .4), (0, 0, -.4), tr, .02)
        box("b1", (2.5, 2.1, .5), (.1, .3, 0), tr, .015, -7); box("b2", (1.7, 1.5, 1.55), (-2.35, 1.5, 0), tr, .015, 11); box("b3", (2.6, 1.7, .9), (2.75, 1.45, 0), tr, .015, -13); box("b4", (1.5, 1.2, .22), (1.75, -.35, 0), tr, .015, 16)
        n0 = set(bpy.data.objects); bottle(P[HERO], (0, .05, .5), 9, 1.0); hero = [o for o in set(bpy.data.objects)-n0 if o.type in ("MESH", "CURVE")]
        pt = [mat("pt", c, .5, sss=.25) for c in ("#e3a79b", "#efcabd", "#d98f84")]
        spots = [(-1.05, -.55, .5), (-.75, -.72, .5), (.95, -.45, .5), (1.5, -.75, .22), (1.95, -.55, .22), (-1.6, -1.05, 0), (-2.3, -.8, 0), (.35, -1.15, 0), (2.7, -1.2, 0), (-.5, -1.35, 0)]
        for i, (x, y, z) in enumerate(spots): petal("p", rnd.uniform(.3, .46), (x, y, z+.03), (rnd.uniform(-.2, .3), rnd.uniform(-.3, .3), rnd.uniform(0, 6.3)), pt[i % 3], i)
        sun(-54, 30, 5.0, (1, .90, .76)); gobo("leaves", -54, 30, (0, 1.4, 1.9), 12, 7, 34, 1.3); area((5, -3, 3), (0, 0, 1), 3, 150, (1, .95, .9)); area((-2.4, 2.0, 3.0), (0, 0, 1.4), 1.4, 60, (1, .95, .88))
        if tall: camera((0, -11, 1.9), (0, 0, 1.36), 77, 7, (0, -.2, 1.4)); r = (1080, 2000, 34)
        else: camera((0, -11, 1.9), (0, 0, 1.97), 51, 7, (0, -.2, 1.4)); r = (2400, 1200, 34)
        return (*r, hero)
    if kind.startswith("mood-"):
        k = {"tender": "soie-blanche", "bright": "limonaia", "calm": "zilt", "nostalgic": "pineta", "bold": "ambre-safran", "mysterious": "prune-de-minuit"}[kind[5:]]
        rnd, z, pr = studio_set(k); f = P[k]["form"]; props(pr, rnd, z=z)
        if kind == "mood-tender": props("petals", rnd, 1.25, .8, z+.06)
        if pr not in ("none", "citrus"): props(pr, rnd, 2.1, .7, z if SET[k][1].startswith("cloth") else -.45, 1.0)
        bottle(P[k], (0, 0, z), -9, SC[f]); camera((-1.45, -10, 1.9+z), (-1.45, 0, 1.1+z), 62, 7, (0, -.3, 1)); return 2000, 1250, 22, None
    if kind == "niche-wide":
        reset(); world("#8f8375", .28); box("w", (40, .3, 20), (0, 3.6, -5), plaster("wall", "#3b352f")); m = stone("sl", "#2d2a27", "#51493f", 1.6, .3, .3); box("g", (40, 8, .3), (0, 0, -.3), m); box("b", (2.4, 1.6, .5), (2.75, .6, 0), m, .012, -8); box("bb", (1.6, 1.2, 1.1), (4.6, 1.6, 0), m, .012, 10)
        bottle(P["rook-riet"], (1.1, -.2, 0), 10, 1.15); bottle(P["grafiet"], (2.75, .5, .5), -12, 1.05); bottle(P["zilt"], (-.75, .55, 0), 14, .95)
        ms = [mat("rd", c, .7) for c in ("#a98a5c", "#8a6d45", "#c4a878")]
        for i in range(30): x = rnd.choice((rnd.uniform(-.1, .35), rnd.uniform(3.7, 5.0), rnd.uniform(-2.2, -1.6))); y = rnd.uniform(.4, 1.2); b = rnd.uniform(-.35, .35); h = rnd.uniform(1.8, 3.3); tube("r", [(x, y, 0), (x+b*.3, y, h*.5), (x+b, y-.1, h)], .017, rnd.choice(ms))
        sun(-56, 26, 6, (1, .84, .64)); gobo("window", -56, 26, (1.2, .6, 1.2)); area((7, -1, 3), (2, 0, 1), 2, 220, (1, .92, .82)); area((-2, 3, 3), (1, 0, 1), 2, 130, (1, .85, .7)); camera((.2, -11, 1.95), (.2, 0, 1.25), 46, 6, (1.1, -.4, 1)); return 2200, 1000, 24, None
    if kind == "satin":
        reset(); world("#efe6d8", .5); m = mat("c", "#eadfcd", .42, sheen=.25, coat=.08); cloth("cl", 16, 16, (0, 0, 0), m, .5, 5, 34, 1.05, 500); sun(-52, 26, 4.2, (1, .92, .8)); area((5, -2, 4), (0, 0, 0), 3, 140); camera((0, -6.5, 6.5), (0, .4, 0), 60); return 2000, 1100, 14, None


PLATES = ["plate-hero", "plate-hero-mobile"]+["mood-"+m for m in ("tender", "bright", "calm", "nostalgic", "bold", "mysterious")]+["niche-wide", "satin"]
def shoot_plate(name, out, draft):
    w, h, spp, hero = plate(name); render(os.path.join(out, name+".png"), w, h, spp, draft)
    if hero:  # matte: bottle solid white, everything else cut out
        e = bpy.data.materials.new("e"); e.use_nodes = True; n = e.node_tree.nodes; n.clear(); o_ = n.new("ShaderNodeOutputMaterial"); em = n.new("ShaderNodeEmission"); e.node_tree.links.new(em.outputs[0], o_.inputs[0])
        for o in bpy.data.objects:
            if o.type in ("MESH", "CURVE"):
                if o in hero:
                    if o.name.startswith("label"): o.hide_render = True
                    for i in range(len(o.material_slots)): o.material_slots[i].material = e
                else: o.is_holdout = True
        s = bpy.context.scene; s.render.film_transparent = True; s.cycles.use_denoising = False; s.view_settings.view_transform = "Standard"; s.view_settings.look = "None"; s.render.image_settings.color_mode = "RGBA"
        render(os.path.join(out, name+"-matte.png"), w, h, 32, draft); s.render.image_settings.color_mode = "RGB"

BIG = ["hero", "hero-mobile", "women", "men", "unisex", "niche", "editorial", "extraits", "collection"]
if __name__ == "__main__":
    pats = [a for a in sys.argv[1:] if not a.startswith("--")]; draft = "--draft" in sys.argv; out = os.path.join(HERE, "draft" if draft else "out"); os.makedirs(out, exist_ok=True)
    jobs = [("big", b, b) for b in BIG]+[("m", k, k+"-1") for k in P]+[("d", k, k+"-2") for k in P]+[("s", k, k+"-3") for k in P]
    jobs = [j for p in pats for j in jobs if fnmatch.fnmatch(j[2], p)]
    for p in pats:
        for n in PLATES:
            if fnmatch.fnmatch(n, p) and (draft or "--force" in sys.argv or not os.path.exists(os.path.join(out, n+".png"))): shoot_plate(n, out, draft)
    for t, k, name in jobs:
        path = os.path.join(out, name+".png")
        if not draft and os.path.exists(path) and "--force" not in sys.argv: continue
        try: w, h, spp = big(k) if t == "big" else {"m": main_shot, "d": detail_shot, "s": still_shot}[t](k); render(path, w, h, spp, draft)
        except Exception as e:
            import traceback; traceback.print_exc()
