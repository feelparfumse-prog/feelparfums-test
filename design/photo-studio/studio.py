"""FEEL PARFUMS virtual photo studio (Blender / Cycles).

Usage: python studio.py <shot|all|glob> [--draft] [--out DIR]
Every bottle, label and set is modelled here from scratch.
"""
import bpy, bmesh, math, random, sys, os, fnmatch, time
from mathutils import Vector, noise
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
TMP = os.path.join(HERE, "tmp"); os.makedirs(TMP, exist_ok=True)
SERIF = os.path.join(HERE, "serif.ttf"); SANS = os.path.join(HERE, "sans.ttf")


def lin(h):
    h = h.lstrip("#"); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple((x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4) for x in c) + (1,)


# ---------------------------------------------------------------- materials
def mat(name, color="#ffffff", rough=.5, metal=0, trans=0, ior=1.45, coat=0, sheen=0, sss=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Transmission Weight"].default_value = trans
    b.inputs["IOR"].default_value = ior
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Sheen Weight"].default_value = sheen
    if sss:
        b.inputs["Subsurface Weight"].default_value = sss
        b.inputs["Subsurface Radius"].default_value = (.3, .2, .12)
        b.inputs["Subsurface Scale"].default_value = .15
    return m


def glass(name, tint="#ffffff", rough=0.0, ior=1.5):
    """Clear glass that lets light through in shadow rays (keeps renders clean)."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
    out = n.new("ShaderNodeOutputMaterial"); g = n.new("ShaderNodeBsdfGlass")
    g.inputs["Color"].default_value = lin(tint); g.inputs["Roughness"].default_value = rough
    g.inputs["IOR"].default_value = ior
    t = n.new("ShaderNodeBsdfTransparent"); t.inputs["Color"].default_value = [c**.6 for c in lin(tint)[:3]]+[1]
    p = n.new("ShaderNodeLightPath"); mx = n.new("ShaderNodeMixShader")
    l.new(p.outputs["Is Shadow Ray"], mx.inputs[0]); l.new(g.outputs[0], mx.inputs[1]); l.new(t.outputs[0], mx.inputs[2])
    l.new(mx.outputs[0], out.inputs["Surface"])
    return m


def liquid(name, color, density):
    m = glass(name, "#ffffff", ior=1.36)
    n, l = m.node_tree.nodes, m.node_tree.links
    a = n.new("ShaderNodeVolumeAbsorption"); a.inputs["Color"].default_value = lin(color)
    a.inputs["Density"].default_value = density
    l.new(a.outputs[0], [x for x in n if x.type == "OUTPUT_MATERIAL"][0].inputs["Volume"])
    return m


def stone(name, base, vein, scale=2.2, rough=.55, bump=.25, kind="travertine"):
    m = mat(name, base, rough); n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping")
    l.new(tc.outputs["Object"], mp.inputs[0])
    ns = n.new("ShaderNodeTexNoise"); ns.inputs["Detail"].default_value = 12; ns.inputs["Roughness"].default_value = .62
    l.new(mp.outputs[0], ns.inputs["Vector"])
    rp = n.new("ShaderNodeValToRGB"); l.new(ns.outputs["Fac"], rp.inputs[0])
    if kind == "travertine":
        mp.inputs["Scale"].default_value = (.5*scale, .5*scale, 3.2*scale); ns.inputs["Scale"].default_value = 1.6
        ns.inputs["Distortion"].default_value = .5
        rp.color_ramp.elements[0].position = .33; rp.color_ramp.elements[1].position = .62
    elif kind == "birch":
        mp.inputs["Scale"].default_value = (.9*scale, .9*scale, 9*scale); ns.inputs["Scale"].default_value = 1.0
        ns.inputs["Detail"].default_value = 3; rp.color_ramp.elements[0].position = .33; rp.color_ramp.elements[1].position = .38
    else:  # marble
        mp.inputs["Scale"].default_value = (scale*.5,)*3; ns.inputs["Scale"].default_value = 1.1
        ns.inputs["Distortion"].default_value = 1.9
        rp.color_ramp.elements[0].position = .485; rp.color_ramp.elements[1].position = .515
        for ps in (.455, .5): e = rp.color_ramp.elements.new(ps); e.color = lin(base) if ps == .455 else lin(vein)
    rp.color_ramp.elements[0].color = lin(base if kind == "marble" else vein); rp.color_ramp.elements[-1].color = lin(base)
    if kind == "marble":
        for e in rp.color_ramp.elements: e.color = lin(vein) if abs(e.position-.5) < .001 else lin(base)
    l.new(rp.outputs[0], b.inputs["Base Color"])
    pit = n.new("ShaderNodeTexNoise"); pit.inputs["Scale"].default_value = 9 if kind == "travertine" else 30
    pit.inputs["Detail"].default_value = 8
    l.new(mp.outputs[0], pit.inputs["Vector"])
    r2 = n.new("ShaderNodeValToRGB"); r2.color_ramp.elements[0].position = .34; r2.color_ramp.elements[1].position = .44
    l.new(pit.outputs["Fac"], r2.inputs[0])
    bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .04
    l.new(r2.outputs[0], bp.inputs["Height"]); l.new(bp.outputs[0], b.inputs["Normal"])
    return m


def plaster(name, color, bump=.12, scale=3.0, rough=.9):
    m = mat(name, color, rough); n, l = m.node_tree.nodes, m.node_tree.links
    tc = n.new("ShaderNodeTexCoord"); ns = n.new("ShaderNodeTexNoise")
    ns.inputs["Scale"].default_value = scale; ns.inputs["Detail"].default_value = 10; ns.inputs["Roughness"].default_value = .65
    l.new(tc.outputs["Object"], ns.inputs["Vector"])
    bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .12
    l.new(ns.outputs["Fac"], bp.inputs["Height"]); l.new(bp.outputs[0], n["Principled BSDF"].inputs["Normal"])
    return m


def wood(name, a, b_, rough=.5, scale=1.0):
    m = mat(name, a, rough); n, l = m.node_tree.nodes, m.node_tree.links
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (7*scale, 7*scale, .7*scale)
    l.new(tc.outputs["Object"], mp.inputs[0])
    ns = n.new("ShaderNodeTexNoise"); ns.inputs["Scale"].default_value = 2.4; ns.inputs["Detail"].default_value = 10; ns.inputs["Distortion"].default_value = .6
    l.new(mp.outputs[0], ns.inputs["Vector"])
    rp = n.new("ShaderNodeValToRGB"); rp.color_ramp.elements[0].color = lin(b_); rp.color_ramp.elements[1].color = lin(a)
    rp.color_ramp.elements[0].position = .35; rp.color_ramp.elements[1].position = .65
    l.new(ns.outputs["Fac"], rp.inputs[0]); l.new(rp.outputs[0], n["Principled BSDF"].inputs["Base Color"])
    bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .15; bp.inputs["Distance"].default_value = .03
    l.new(ns.outputs["Fac"], bp.inputs["Height"]); l.new(bp.outputs[0], n["Principled BSDF"].inputs["Normal"])
    return m


# ---------------------------------------------------------------- geometry
def link(o, m=None, smooth=True):
    bpy.context.collection.objects.link(o)
    if m: o.data.materials.append(m)
    if smooth and o.type == "MESH":
        for p in o.data.polygons: p.use_smooth = True
    return o


def outline(shape, w, d, r, n=10):
    """Closed 2D outline: 'rect' rounded box, 'round' circle/ellipse, 'oct' chamfered."""
    pts = []
    if shape == "round":
        N = 96
        return [(w/2*math.cos(2*math.pi*i/N), d/2*math.sin(2*math.pi*i/N)) for i in range(N)]
    if shape == "oct":
        c = r
        raw = [(w/2, -d/2+c), (w/2, d/2-c), (w/2-c, d/2), (-w/2+c, d/2), (-w/2, d/2-c), (-w/2, -d/2+c), (-w/2+c, -d/2), (w/2-c, -d/2)]
        # tiny edge rounding by splitting the corners
        out = []
        for i, p in enumerate(raw):
            a, b = Vector(raw[i-1]), Vector(raw[(i+1) % 8]); p = Vector(p); e = .025
            p1 = p+(a-p).normalized()*e; p2 = p+(b-p).normalized()*e
            for t in (0, .33, .67, 1):
                q = (1-t)**2*p1+2*t*(1-t)*p+t*t*p2; out.append((q.x, q.y))
        return out
    for cx, cy, a0 in ((w/2-r, -d/2+r, -90), (w/2-r, d/2-r, 0), (-w/2+r, d/2-r, 90), (-w/2+r, -d/2+r, 180)):
        for i in range(n+1):
            a = math.radians(a0+90*i/n); pts.append((cx+r*math.cos(a), cy+r*math.sin(a)))
    return pts


def loft(name, shape, profile, m, r=.1, flip=False):
    """Stack of outlines. profile = [(w, d, z), ...]; caps both ends."""
    bm = bmesh.new(); rings = []
    for w, d, z in profile:
        rr = min(r, w/2-.001, d/2-.001) if shape != "round" else 0
        rings.append([bm.verts.new((x, y, z)) for x, y in outline(shape, w, d, rr)])
    n = len(rings[0])
    for a, b in zip(rings, rings[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i+1) % n], b[(i+1) % n], b[i]))
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if flip: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me), m)
    me.set_sharp_from_angle(angle=math.radians(38))
    return o


def edge(w, d, z0, z1, e, k=5, shoulder=None):
    """Profile with softly rounded bottom and top edges."""
    s = shoulder or e; P = []
    for i in range(k+1):
        a = math.pi/2*i/k; P.append((w-2*e+2*e*math.sin(a), d-2*e+2*e*math.sin(a), z0+e-e*math.cos(a)))
    for i in range(k+1):
        a = math.pi/2*i/k; P.append((w-2*s+2*s*math.cos(a), d-2*s+2*s*math.cos(a), z1-s+s*math.sin(a)))
    return P


def box(name, size, loc, m, bev=.02, rot=0, tilt=(0, 0)):
    o = loft(name, "rect", edge(size[0], size[1], 0, size[2], bev), m, r=bev)
    o.location = loc; o.rotation_euler = (tilt[0], tilt[1], math.radians(rot)); return o


def blob(name, r, loc, m, squash=(1, 1, 1), amp=.18, freq=1.3, seed=0, sub=5):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    off = Vector((seed*7.13, seed*3.7, seed*1.9))
    for v in bm.verts:
        k = 1+amp*noise.fractal(v.co*freq+off, 1, 2, 4)
        v.co = Vector((v.co.x*squash[0], v.co.y*squash[1], v.co.z*squash[2]))*k*r
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me), m); o.location = loc
    o.rotation_euler[2] = seed*1.7; return o


def tube(name, pts, rad, m, taper=True):
    c = bpy.data.curves.new(name, "CURVE"); c.dimensions = "3D"; c.bevel_depth = rad; c.bevel_resolution = 3; c.resolution_u = 8
    s = c.splines.new("NURBS"); s.points.add(len(pts)-1); s.use_endpoint_u = True; s.order_u = 3
    for i, (q, p) in enumerate(zip(s.points, pts)):
        q.co = (*p, 1); q.radius = 1-(.75*i/(len(pts)-1) if taper else 0)
    o = bpy.data.objects.new(name, c); c.materials.append(m); bpy.context.collection.objects.link(o); return o


def leaf(name, L, W, loc, rot, m, curl=.35, fold=.25, nx=8, ny=18):
    bm = bmesh.new(); g = []
    for j in range(ny+1):
        t = j/ny; w = W*math.sin(math.pi*t**.8)**.85*.5 if 0 < t < 1 else .001
        g.append([bm.verts.new((w*(2*i/nx-1), L*t, -curl*L*(t-.3)**2+fold*abs(w*(2*i/nx-1)))) for i in range(nx+1)])
    for a, b in zip(g, g[1:]):
        for i in range(nx): bm.faces.new((a[i], a[i+1], b[i+1], b[i]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me), m); o.location = loc; o.rotation_euler = rot; return o


def petal(name, s, loc, rot, m, seed=0):
    bm = bmesh.new(); N = 14; g = []
    for j in range(N+1):
        t = j/N; row = []
        for i in range(N+1):
            u = 2*i/N-1; w = math.sqrt(max(0, 1-(2*t-1)**2))*.52*(1+.25*t)
            x, y = u*w, t
            z = .55*(u*w)**2+.35*(t-.45)**2+.05*noise.noise(Vector((x*3+seed, y*3, seed)))
            row.append(bm.verts.new((x*s, y*s, z*s)))
        g.append(row)
    for a, b in zip(g, g[1:]):
        for i in range(N): bm.faces.new((a[i], a[i+1], b[i+1], b[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0005)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me), m); o.location = loc; o.rotation_euler = rot
    md = o.modifiers.new("t", "SOLIDIFY"); md.thickness = .006*s; return o


def cloth(name, w, d, loc, m, amp=.22, seed=0, rot=0, freq=.9, n=300, flat=None):
    """Satin drape: long smooth folds that meander. flat=(x,y,r) keeps an area calm for the bottle."""
    bm = bmesh.new(); g = []; rnd = random.Random(seed)
    ph = [rnd.uniform(0, 6.28) for _ in range(6)]
    for j in range(n+1):
        row = []
        for i in range(n+1):
            x, y = w*(i/n-.5), d*(j/n-.5)
            wv = .55*math.sin(y*.55*freq+ph[0])+.35*math.sin(y*1.05*freq+x*.3+ph[1])+.7*noise.noise(Vector((x*.28, y*.22, seed)))
            u = (x+wv)*freq
            f = (.5+.5*math.sin(u*2.1+ph[2]))**2.4*.75+(.5+.5*math.sin(u*3.7+y*.35+ph[3]))**3*.38+(.5+.5*math.sin(u*6.3-y*.5+ph[4]))**3*.10
            f *= .55+.6*(.5+.5*noise.noise(Vector((x*.35+9, y*.4, seed*1.3))))
            z = amp*f
            if flat:
                k = min(1, math.hypot(x-flat[0], y-flat[1])/flat[2]); k = max(0, (k-.42)/.58); z *= k*k*(3-2*k)
            row.append(bm.verts.new((x, y, z+.004)))
        g.append(row)
    for a, b in zip(g, g[1:]):
        for i in range(n): bm.faces.new((a[i], a[i+1], b[i+1], b[i]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me), m); o.location = loc; o.rotation_euler[2] = math.radians(rot)
    o.cycles.shadow_terminator_offset = .25; o.cycles.shadow_terminator_geometry_offset = .3; return o


# ---------------------------------------------------------------- labels
def label_png(key, title, sub, conc, ink, paper=None, style="serif", W=1200, H=900):
    """Transparent label art; ink printed on glass or on a paper stock."""
    im = Image.new("RGBA", (W, H), (*[int(paper.lstrip('#')[i:i+2], 16) for i in (0, 2, 4)], 255) if paper else (*[int(ink.lstrip('#')[i:i+2], 16) for i in (0, 2, 4)], 0))
    d = ImageDraw.Draw(im); inkc = (*[int(ink.lstrip('#')[i:i+2], 16) for i in (0, 2, 4)], 255)

    def spaced(txt, y, font, tr):
        ws = [d.textlength(c, font=font) for c in txt]; tot = sum(ws)+tr*(len(txt)-1); x = (W-tot)/2
        for c, w in zip(txt, ws): d.text((x, y), c, font=font, fill=inkc, anchor="ls"); x += w+tr
        return tot
    if style == "serif":
        fs = 200
        while True:
            f = ImageFont.truetype(SERIF, fs);
            if d.textlength(title, font=f)+6*len(title) < W*.88: break
            fs -= 4
        spaced(title, H*.50, f, 6)
        spaced(sub.upper(), H*.68, ImageFont.truetype(SANS, 44), 14)
        d.line((W*.44, H*.77, W*.56, H*.77), fill=inkc, width=3)
        spaced(conc, H*.88, ImageFont.truetype(SANS, 36), 6)
        if paper: d.rectangle((36, 36, W-36, H-36), outline=inkc, width=3)
    else:
        fs = 150
        while True:
            f = ImageFont.truetype(SANS, fs)
            if d.textlength(title, font=f) < W*.8: break
            fs -= 4
        d.text((W*.09, H*.24), sub, font=ImageFont.truetype(SANS, 52), fill=inkc, anchor="ls")
        d.line((W*.09, H*.31, W*.91, H*.31), fill=inkc, width=4)
        d.text((W*.09, H*.60), title, font=f, fill=inkc, anchor="ls")
        d.line((W*.09, H*.74, W*.91, H*.74), fill=inkc, width=4)
        d.text((W*.09, H*.87), conc, font=ImageFont.truetype(SANS, 46), fill=inkc, anchor="ls")
    p = os.path.join(TMP, f"label_{key}.png"); im.save(p); return p


def label_mat(png, metal=0, rough=.45, paper=False):
    m = mat("label", "#ffffff", rough, metal); n, l = m.node_tree.nodes, m.node_tree.links
    t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(png); t.interpolation = "Cubic"
    l.new(t.outputs["Color"], n["Principled BSDF"].inputs["Base Color"])
    if not paper: l.new(t.outputs["Alpha"], n["Principled BSDF"].inputs["Alpha"])
    return m


def label(w, h, z, m, front, radius=None):
    """Flat label at y=-front, or wrapped on a cylinder of the given radius."""
    N = 40; bm = bmesh.new(); uv = bm.loops.layers.uv.new(); rows = []
    for zz, v in ((z-h/2, 0), (z+h/2, 1)):
        row = []
        for i in range(N+1):
            u = i/N; x = w*(u-.5)
            if radius: a = x/radius; p = (radius*math.sin(a), -radius*math.cos(a), zz)
            else: p = (x, -front, zz)
            row.append((bm.verts.new(p), u, v))
        rows.append(row)
    for i in range(N):
        q = (rows[0][i], rows[0][i+1], rows[1][i+1], rows[1][i]); f = bm.faces.new([a[0] for a in q])
        for lp, a in zip(f.loops, q): lp[uv].uv = (a[1], a[2])
    me = bpy.data.meshes.new("label"); bm.to_mesh(me); bm.free()
    return link(bpy.data.objects.new("label", me), m)


# ---------------------------------------------------------------- bottles
def metal(kind):
    return {
        "gold": lambda: mat("gold", "#c9a873", .22, 1), "palegold": lambda: mat("pg", "#dcc6a0", .28, 1),
        "steel": lambda: mat("steel", "#cfcfcd", .24, 1), "gun": lambda: mat("gun", "#3a3835", .3, 1),
        "black": lambda: mat("blk", "#0d0d0d", .22, 0, coat=.6), "ivory": lambda: mat("ivo", "#efe7d8", .28, 0, coat=.4),
        "oak": lambda: wood("oak", "#c39a6b", "#8f6238", .5, 1.3), "walnut": lambda: wood("wal", "#5d3b25", "#2c1a10", .45, 1.3),
        "ash": lambda: wood("ash", "#dcc9ab", "#bfa27a", .55, 1.3),
        "marble": lambda: stone("mcap", "#efebe4", "#8f877c", 2.6, .2, .0, "marble"),
        "blackstone": lambda: stone("bcap", "#23211f", "#6b6259", 3, .35, .05, "marble"),
        "bronze": lambda: mat("bronze", "#7d5a38", .3, 1), "copper": lambda: mat("cop", "#b87f5f", .24, 1),
    }[kind]()


def bottle(b, loc=(0, 0, 0), rot=0, scale=1.0, lying=False, cap=True):
    """b: dict(form, liquid, density, fill, cap, collar, glass, title, sub, conc, ink, paper, style)."""
    before = set(bpy.data.objects); form = b["form"]
    gm = glass("glass", b.get("glass", "#ffffff"), b.get("frost", 0)); lm = liquid("juice", b["liquid"], b.get("density", 1.2))
    fill = b.get("fill", .86); collar = metal(b.get("collar", "gold")); capm = metal(b.get("cap", "gold"))
    png = label_png(b["key"], b["title"], b["sub"], b["conc"], b["ink"], b.get("paper"), b.get("style", "serif"))
    lmtl = label_mat(png, b.get("inkmetal", 0), .3 if b.get("inkmetal") else .5, bool(b.get("paper")))

    def body(shape, w, d, h, r, e, sh, wall, base):
        loft("glass", shape, edge(w, d, 0, h, e, shoulder=sh), gm, r=r)
        ih = h-wall*1.1
        # air cavity then the juice inside it (juice slightly overlaps glass to avoid air gaps)
        loft("air", shape, edge(w-2*wall, d-2*wall, base+(ih-base)*fill, ih, .012, shoulder=max(sh-wall, .02)), gm, r=max(r-wall, .015), flip=True)
        loft("juice", shape, edge(w-2*wall, d-2*wall, base, base+(ih-base)*fill-.002, max(e-wall*.3, .03), shoulder=.008), lm, r=max(r-wall, .015))
        tube("dip", [(0, 0, base+.03), (.02, 0, h*.5), (0, 0, h)], .017, mat("dip", "#f4f4f4", .3, 0, .85), taper=False)

    def neck(z, r, h):
        loft("collar", "round", edge(2*r, 2*r, z-.01, z+h, .012), collar)
    if form == "orvaine":       # tall softened tablet, sphere stopper
        w, d, h = 1.18, .56, 1.5
        body("rect", w, d, h, .17, .06, .15, .085, .17); neck(h, .19, .15)
        if cap:
            o = blob("cap", .30, (0, 0, h+.39), capm, amp=0); loft("capring", "round", edge(.34, .34, h+.12, h+.17, .01), collar)
        label(.86, .645, .78, lmtl, d/2+.004)
    elif form == "veldhaar":    # apothecary cylinder, stone lid
        R, h = .56, 1.24
        body("round", 2*R, 2*R, h, 0, .05, .09, .075, .15); neck(h, .27, .09)
        if cap: loft("cap", "round", edge(.80, .80, h+.08, h+.47, .03), capm)
        label(.92, .69, .62, lmtl, 0, R+.004)
    elif form == "solvento":    # faceted octagonal flask, turned wood cap
        w, d, h = 1.06, .66, 1.36
        body("oct", w, d, h, .2, .045, .12, .085, .15); neck(h, .19, .11)
        if cap: loft("cap", "round", edge(.46, .46, h+.09, h+.62, .05), capm)
        label(.64, .48, .72, lmtl, d/2+.004)
    elif form == "halvorn":     # slim square column, cube cap
        w, d, h = .78, .78, 1.66
        body("rect", w, d, h, .045, .03, .04, .08, .2); neck(h, .24, .07)
        if cap: loft("cap", "rect", edge(.70, .70, h+.06, h+.62, .02), capm, r=.03)
        label(.62, .465, .92, lmtl, d/2+.004)
    elif form == "karsame":     # full-bodied oval flacon, tall fluted cap
        prof = []; H = 1.28; K = 26
        def ov(s, z0, z1, f=1.0):
            P = []
            for i in range(K+1):
                t = i/K; a = math.pi*(.13+.75*t); rr = math.sin(a)**.62
                P.append(((1.30*rr-2*s), (.70*rr-2*s), z0+(z1-z0)*t))
            return P
        loft("glass", "round", [(.86, .42, 0)]+ov(0, .03, H), gm)
        full = ov(.085, .16, H-.09); cut = int(K*fill)
        loft("juice", "round", full[:cut+1], lm); loft("air", "round", [(w, d, z+.002 if i == 0 else z) for i, (w, d, z) in enumerate(full[cut:])], gm, flip=True)
        neck(H, .2, .1)
        if cap:
            o = loft("cap", "round", edge(.44, .44, H+.08, H+.72, .035), capm)
            for i in range(28):
                a = 2*math.pi*i/28; loft("fl", "round", edge(.036, .036, H+.12, H+.68, .008), capm).location = (.22*math.cos(a), .22*math.sin(a), 0)
        label(.72, .54, .66, lmtl, .35+.006)
    root = bpy.data.objects.new("root", None); bpy.context.collection.objects.link(root)
    for o in set(bpy.data.objects)-before-{root}: o.parent = root
    root.location = loc; root.rotation_euler = (math.radians(-90) if lying else 0, 0, math.radians(rot)); root.scale = (scale,)*3
    return root


# ---------------------------------------------------------------- light, camera, render
def area(loc, target, size, power, color=(1, 1, 1), sy=None, spread=180):
    l = bpy.data.lights.new("a", "AREA"); l.energy = power; l.size = size; l.color = color
    if sy: l.shape = "RECTANGLE"; l.size_y = sy
    l.spread = math.radians(spread)
    o = bpy.data.objects.new("a", l); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o


def sun(az, el, power, color=(1, .93, .82), angle=1.2):
    l = bpy.data.lights.new("s", "SUN"); l.energy = power; l.angle = math.radians(angle); l.color = color
    o = bpy.data.objects.new("s", l); bpy.context.collection.objects.link(o)
    o.rotation_euler = (math.radians(90-el), 0, math.radians(az)); return o


def world(color="#efe6d8", s=.5):
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links; bg = n["Background"]
    # vertical gradient so glass always has something to refract
    tc = n.new("ShaderNodeTexCoord"); sp = n.new("ShaderNodeSeparateXYZ"); rp = n.new("ShaderNodeValToRGB")
    l.new(tc.outputs["Generated"], sp.inputs[0]); l.new(sp.outputs["Z"], rp.inputs[0])
    c = lin(color); rp.color_ramp.elements[0].color = [x*.35 for x in c[:3]]+[1]; rp.color_ramp.elements[1].color = c
    rp.color_ramp.elements[0].position = 0; rp.color_ramp.elements[1].position = .7
    l.new(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = s


def camera(loc, target, lens=70, fstop=None, focus=None):
    c = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", c); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat("-Z", "Y").to_euler(); c.lens = lens
    if fstop:
        c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = (Vector(focus or target)-Vector(loc)).length
    bpy.context.scene.camera = o; return o


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = "CYCLES"; c = s.cycles
    c.device = "CPU"; c.use_denoising = True; c.max_bounces = 10; c.transmission_bounces = 10; c.glossy_bounces = 4
    c.diffuse_bounces = 3; c.transparent_max_bounces = 16; c.caustics_reflective = False; c.caustics_refractive = False
    c.sample_clamp_indirect = 6; c.use_adaptive_sampling = True; c.adaptive_threshold = .04
    s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Medium High Contrast"
    s.render.use_persistent_data = False
    return s


def render(path, w, h, spp, draft=False, exposure=0):
    s = bpy.context.scene; s.render.resolution_x = w; s.render.resolution_y = h
    s.render.resolution_percentage = 40 if draft else 100
    s.cycles.samples = 24 if draft else spp; s.view_settings.exposure = exposure
    s.render.image_settings.file_format = "PNG"; s.render.filepath = path
    t = time.time(); bpy.ops.render.render(write_still=True); print(f"DONE {os.path.basename(path)} {time.time()-t:.0f}s", flush=True)


def gobo(kind, az, el, target=(0, 0, 1), seed=1, dist=7, count=26, size=1.0):
    """Off-camera flags that throw foliage or window shadows."""
    t = math.radians(90-el); a = math.radians(az); rnd = random.Random(seed)
    d = Vector((math.sin(t)*math.sin(a), -math.sin(t)*math.cos(a), math.cos(t))); c = Vector(target)+d*dist
    q = d.to_track_quat("Z", "Y"); m = mat("gobo", "#111111", 1); obs = []
    R = lambda x, y: c+q@Vector((x, y, 0))
    if kind == "leaves":
        for i in range(count):
            x, y = rnd.uniform(-3.4, 3.4), rnd.uniform(-3, 3)
            if abs(x) < .75*size and abs(y) < .95: continue
            o = leaf("gb", rnd.uniform(.9, 1.7)*size, rnd.uniform(.25, .5)*size, R(x, y), (0, 0, 0), m)
            o.rotation_mode = "QUATERNION"
            from mathutils import Quaternion
            o.rotation_quaternion = q @ Quaternion((0, 0, 1), rnd.uniform(0, 6.28)) @ Quaternion((1, 0, 0), rnd.uniform(-.5, .5)); obs.append(o)
    elif kind == "window":
        def bar(x, y, w, h):
            bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.data.materials.append(m)
            o.location = R(x, y); o.scale = (w, h, 1); o.rotation_mode = "QUATERNION"; o.rotation_quaternion = q; obs.append(o)
        bar(-6.1, 0, 8, 16); bar(6.1, 0, 8, 16); bar(0, 6.3, 16, 8); bar(0, -6.2, 16, 8)
        bar(.72, 0, .11, 8); bar(-.95, 0, .11, 8); bar(0, 1.0, 8, .11)
    elif kind == "slats":
        for i in range(-9, 10):
            bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.data.materials.append(m)
            o.location = R(0, i*.62); o.scale = (12, .27, 1); o.rotation_mode = "QUATERNION"; o.rotation_quaternion = q; obs.append(o)
    for o in obs: o.visible_camera = o.visible_glossy = o.visible_transmission = o.visible_diffuse = False
