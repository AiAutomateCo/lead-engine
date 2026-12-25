"""The two basements, in 3D. Everything is built here from code plus CC0 props and textures from Poly Haven."""
import bpy, math, random, os, sys
from mathutils import Vector, Euler
ASSETS = os.environ.get("ASSETS", os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets"))
random.seed(4)
R = math.radians
D = bpy.data

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def col(h, a=1.0):
    h = h.lstrip("#"); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c) + (a,)

# ---------- materials
def principled(name, base="#808080", rough=.5, metal=0., **kw):
    m = D.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = col(base) if isinstance(base, str) else base
    b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    for k, v in kw.items(): b.inputs[k.replace("_", " ")].default_value = v
    return m

def textured(name, tex, scale=1., tint=None, value=1., rough_mul=1., bump=.6, metal=0.):
    m = D.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N["Principled BSDF"]; b.inputs["Metallic"].default_value = metal
    tc = N.new("ShaderNodeTexCoord"); mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale,) * 3
    L.new(tc.outputs["Object"], mp.inputs["Vector"])
    def img(kind, data):
        t = N.new("ShaderNodeTexImage"); t.image = D.images.load(f"{ASSETS}/t/{tex}_{kind}.jpg", check_existing=True)
        if data: t.image.colorspace_settings.name = "Non-Color"
        t.projection = "BOX"; t.projection_blend = .15; L.new(mp.outputs[0], t.inputs[0]); return t
    c = img("col", False); hsv = N.new("ShaderNodeHueSaturation"); hsv.inputs["Value"].default_value = value
    L.new(c.outputs[0], hsv.inputs["Color"]); out = hsv.outputs[0]
    if tint:
        mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1
        L.new(out, mx.inputs[6]); mx.inputs[7].default_value = col(tint); out = mx.outputs[2]
    L.new(out, b.inputs["Base Color"])
    r = img("rough", True); ml = N.new("ShaderNodeMath"); ml.operation = "MULTIPLY"; ml.inputs[1].default_value = rough_mul; ml.use_clamp = True
    L.new(r.outputs[0], ml.inputs[0]); L.new(ml.outputs[0], b.inputs["Roughness"])
    # height from the colour: works for box-projected surfaces, where a normal map would need real UVs
    bw = N.new("ShaderNodeRGBToBW"); L.new(c.outputs[0], bw.inputs[0])
    bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .02
    L.new(bw.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"])
    return m

def blocks(name, paint, axis):
    """Painted concrete block. axis is the wall's horizontal direction, x or y."""
    m = principled(name, paint, .7); nt = m.node_tree; N = nt.nodes; L = nt.links; b = N["Principled BSDF"]
    g = N.new("ShaderNodeNewGeometry"); sp = N.new("ShaderNodeSeparateXYZ"); cb = N.new("ShaderNodeCombineXYZ"); L.new(g.outputs["Position"], sp.inputs[0])
    L.new(sp.outputs["X" if axis == "x" else "Y"], cb.inputs[0]); L.new(sp.outputs["Z"], cb.inputs[1])
    k = N.new("ShaderNodeTexBrick"); L.new(cb.outputs[0], k.inputs["Vector"]); k.inputs["Scale"].default_value = 1
    for n, v in (("Brick Width", .40), ("Row Height", .20), ("Mortar Size", .007), ("Mortar Smooth", .5), ("Bias", 0)): k.inputs[n].default_value = v
    c = col(paint); k.inputs["Color1"].default_value = c; k.inputs["Color2"].default_value = tuple(x * .80 for x in c[:3]) + (1,); k.inputs["Mortar"].default_value = tuple(x * .45 for x in c[:3]) + (1,)
    n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 2.2; n.inputs["Detail"].default_value = 10; L.new(g.outputs["Position"], n.inputs["Vector"])
    r = N.new("ShaderNodeMapRange"); r.inputs[1].default_value = .32; r.inputs[2].default_value = .62; r.inputs[3].default_value = .45; r.inputs[4].default_value = 1; L.new(n.outputs[0], r.inputs[0])
    mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1; L.new(k.outputs["Color"], mx.inputs[6]); L.new(r.outputs[0], mx.inputs[7]); L.new(mx.outputs[2], b.inputs["Base Color"])
    f = N.new("ShaderNodeTexNoise"); f.inputs["Scale"].default_value = 90; f.inputs["Detail"].default_value = 6; L.new(g.outputs["Position"], f.inputs["Vector"])
    ad = N.new("ShaderNodeMath"); ad.operation = "MULTIPLY_ADD"; ad.inputs[1].default_value = -1.; L.new(k.outputs["Fac"], ad.inputs[0]); ml = N.new("ShaderNodeMath"); ml.operation = "MULTIPLY"; ml.inputs[1].default_value = .35; L.new(f.outputs[0], ml.inputs[0]); L.new(ml.outputs[0], ad.inputs[2])
    bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .8; bp.inputs["Distance"].default_value = .012; L.new(ad.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"])
    return m

def emissive(name, color, strength):
    m = D.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; N.clear()
    e = N.new("ShaderNodeEmission"); o = N.new("ShaderNodeOutputMaterial")
    e.inputs[0].default_value = col(color); e.inputs[1].default_value = strength
    m.node_tree.links.new(e.outputs[0], o.inputs[0]); return m

def curtain(name):
    """A lit window with half-drawn curtains."""
    m = D.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; N.clear()
    tc = N.new("ShaderNodeTexCoord"); sp = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Generated"], sp.inputs[0])
    w = N.new("ShaderNodeTexWave"); w.inputs["Scale"].default_value = 9; w.inputs["Distortion"].default_value = 1.4; w.inputs["Detail"].default_value = 1; L.new(tc.outputs["Generated"], w.inputs["Vector"])
    side = N.new("ShaderNodeValToRGB"); e = side.color_ramp.elements; e[0].position = 0; e[0].color = (.30, .30, .30, 1); e[1].position = 1; e[1].color = (.30, .30, .30, 1)
    for q, v in ((.27, .34), (.30, 1.), (.70, 1.), (.73, .34)): k = side.color_ramp.elements.new(q); k.color = (v, v, v, 1)
    L.new(sp.outputs[0], side.inputs[0])
    up = N.new("ShaderNodeMapRange"); up.inputs[3].default_value = .45; up.inputs[4].default_value = 1.1; L.new(sp.outputs[2], up.inputs[0])
    fold = N.new("ShaderNodeMapRange"); fold.inputs[3].default_value = .7; fold.inputs[4].default_value = 1.; L.new(w.outputs[1], fold.inputs[0])
    a = N.new("ShaderNodeMath"); a.operation = "MULTIPLY"; L.new(side.outputs[0], a.inputs[0]); L.new(up.outputs[0], a.inputs[1])
    b = N.new("ShaderNodeMath"); b.operation = "MULTIPLY"; L.new(a.outputs[0], b.inputs[0]); L.new(fold.outputs[0], b.inputs[1])
    st = N.new("ShaderNodeMath"); st.name = "Level"; st.operation = "MULTIPLY"; L.new(b.outputs[0], st.inputs[0]); st.inputs[1].default_value = 1.
    em = N.new("ShaderNodeEmission"); em.inputs[0].default_value = col("#ff9f45"); L.new(st.outputs[0], em.inputs[1]); o = N.new("ShaderNodeOutputMaterial"); L.new(em.outputs[0], o.inputs[0]); return m

def worn_paint(name, base, rough=.42, metal=.0, scale=6.):
    """Painted sheet metal with uneven gloss and grime in the low parts."""
    m = principled(name, base, rough, metal); nt = m.node_tree; N = nt.nodes; L = nt.links; b = N["Principled BSDF"]
    tc = N.new("ShaderNodeTexCoord"); n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 9
    L.new(tc.outputs["Object"], n.inputs["Vector"])
    r = N.new("ShaderNodeMapRange"); r.inputs[1].default_value = .3; r.inputs[2].default_value = .75; r.inputs[3].default_value = rough - .14; r.inputs[4].default_value = rough + .25
    L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs["Roughness"])
    c = N.new("ShaderNodeValToRGB"); d = col(base); c.color_ramp.elements[0].color = tuple(x * .78 for x in d[:3]) + (1,); c.color_ramp.elements[1].color = d
    c.color_ramp.elements[0].position = .30; c.color_ramp.elements[1].position = .68
    L.new(n.outputs[0], c.inputs[0]); L.new(c.outputs[0], b.inputs["Base Color"])
    return m

# ---------- shapes
def link(o, parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    return o

def mesh(name, verts, faces, mat):
    me = D.meshes.new(name); me.from_pydata(verts, [], faces); me.update(); o = link(D.objects.new(name, me))
    if mat: me.materials.append(mat)
    return o

def box(name, size, loc, mat, bevel=.004, rot=(0, 0, 0)):
    x, y, z = (s / 2 for s in size)
    v = [(a, b, c) for a in (-x, x) for b in (-y, y) for c in (-z, z)]
    o = mesh(name, v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat)
    o.location = loc; o.rotation_euler = rot
    if bevel:
        b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 3; b.harden_normals = False
        for p in o.data.polygons: p.use_smooth = True
        o.modifiers.new("n", "WEIGHTED_NORMAL")
    return o

def tube(name, a, b, r, mat, seg=24):
    a, b = Vector(a), Vector(b); d = b - a
    v = [(r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z) for z in (0, d.length) for i in range(seg)]
    f = [(i, (i + 1) % seg, seg + (i + 1) % seg, seg + i) for i in range(seg)] + [tuple(range(seg))[::-1], tuple(range(seg, 2 * seg))]
    o = mesh(name, v, f, mat); o.location = a; o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    for p in o.data.polygons: p.use_smooth = len(p.vertices) == 4
    return o

def prop(asset, names=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.):
    """Brings in a Poly Haven model. `names` picks parts of a set."""
    with D.libraries.load(f"{ASSETS}/m/{asset}/{asset}.blend") as (f, t): t.objects = f.objects
    root = link(D.objects.new(asset, None)); 
    for o in t.objects:
        if o is None or o.type != "MESH" or o.name.startswith("wdg") or (names and o.name.split(".")[0] not in names):
            continue
        link(o)
        if names: o.location = (0, 0, 0)
        if not o.parent or o.parent.type != "MESH": o.parent = root
    root.location = loc; root.rotation_euler = rot; root.scale = (scale,) * 3
    return root

def light(name, kind, loc, color, power, size=.1, target=None, group="amb", spot=None, size_y=None):
    l = D.lights.new(name, kind); l.color = col(color)[:3]; l.energy = power
    if kind == "AREA":
        l.size = size
        if size_y: l.shape = "RECTANGLE"; l.size_y = size_y
    elif kind != "SUN": l.shadow_soft_size = size
    if spot: l.spot_size = R(spot); l.spot_blend = .7
    o = link(D.objects.new(name, l)); o.location = loc; o["group"] = group
    if target: o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o

# ---------- the set
PHONE = dict(w=.0745, h=.1535, d=.0082)

def phone(name, loc, rot, group, parent=None):
    root = link(D.objects.new(name, None)); root.location = loc; root.rotation_euler = rot
    body = box(name + "_body", (PHONE["w"], PHONE["d"], PHONE["h"]), (0, 0, 0), principled(name + "_metal", "#20242c", .28, 1.), 0)
    r = body.modifiers.new("r", "BEVEL"); r.width = .0128; r.segments = 10; r.limit_method = "WEIGHT"
    at = body.data.attributes.new("bevel_weight_edge", "FLOAT", "EDGE")
    for e in body.data.edges:
        a, b = (body.data.vertices[i].co for i in e.vertices)
        at.data[e.index].value = 1. if abs(a.y - b.y) > 1e-4 else 0.
    r2 = body.modifiers.new("e", "BEVEL"); r2.width = .0011; r2.segments = 3; r2.limit_method = "ANGLE"; r2.angle_limit = R(50)
    for p in body.data.polygons: p.use_smooth = True
    body.modifiers.new("n", "WEIGHTED_NORMAL"); body.parent = root
    # the screen: a rounded sheet just in front of the body
    w, h, rad = PHONE["w"] / 2 - .0022, PHONE["h"] / 2 - .0022, .0108; pts = []
    for cx, cz, a0 in ((w - rad, h - rad, 0), (-w + rad, h - rad, 90), (-w + rad, -h + rad, 180), (w - rad, -h + rad, 270)):
        pts += [(cx + rad * math.cos(R(a0 + k * 9)), -PHONE["d"] / 2 - .0002, cz + rad * math.sin(R(a0 + k * 9))) for k in range(11)]
    glass = principled(name + "_glass", "#020304", .06, 0., Coat_Weight=1.)
    s = mesh(name + "_screen", pts, [tuple(range(len(pts)))], glass); s.parent = root; s["screen"] = group; s.pass_index = 7
    return root

def furnace(x, y, lit, face="#8e949b", group="fire"):
    W, DP, H = .56, .7, 1.28; steel = worn_paint(f"cab{x}", face, .4, .25); dark = worn_paint(f"in{x}", "#3a3d42", .5, .7); T = .012
    galv = worn_paint(f"galv{x}", "#9aa0a6", .40, .30, 22); blk = principled(f"blk{x}", "#101113", .5); brass = principled(f"br{x}", "#b08a4a", .3, 1.)
    def b(n, s, l, m, bv=.004, rot=(0, 0, 0)): return box(n, s, (x + l[0], y + l[1], l[2]), m, bv, rot)
    b("L", (T, DP, H), (-W / 2, 0, H / 2 + .04), steel); b("R", (T, DP, H), (W / 2, 0, H / 2 + .04), steel); b("K", (W, T, H), (0, DP / 2, H / 2 + .04), steel)
    b("T", (W + T, DP + T, T), (0, 0, H + .04), steel); b("B", (W, DP, .05), (0, 0, .04), steel); b("shelf", (W, DP, T), (0, 0, .50), dark)
    f = -DP / 2
    b("lowdoor", (W - .012, .016, .44), (0, f - .004, .27), steel, .006); b("rim", (W, .02, .03), (0, f, .515), steel); b("lintel", (W, .02, .03), (0, f, .95), steel)
    b("updoor", (W - .012, .02, .345), (0, f - .005, 1.14), steel, .006)
    for i in range(7): b("louv", (W * .62, .012, .008), (0, f - .016, 1.05 + i * .019), blk, .002)
    b("badge", (.13, .004, .035), (0, f - .017, 1.265), galv, .002)
    b("hx", (W - .04, .02, .30), (0, .02, .76), dark)                       # the plate the flames go into
    for i in range(5):
        fx = -.19 + i * .095
        c = tube("port", (x + fx, y + .008, .72), (x + fx, y + .0, .72), .034, blk); 
        tube("burner", (x + fx, y - .25, .72), (x + fx, y - .115, .72), .021, galv)
        tube("bell", (x + fx, y - .13, .72), (x + fx, y - .105, .72), .029, galv)
        if lit: flame((x + fx, y - .105, .722), group, i)
    tube("manifold", (x - .24, y - .27, .72), (x + .24, y - .27, .72), .013, blk)
    b("valve", (.10, .075, .085), (.12, -.255, .845), principled(f"vl{x}", "#7d8288", .35, .8), .008); tube("knob", (x + .12, y - .315, .85), (x + .12, y - .29, .85), .018, brass)
    tube("vpipe", (x + .12, y - .265, .80), (x + .12, y - .27, .72), .010, brass); tube("gas", (x + .17, y - .255, .845), (x + W / 2 + .10, y - .255, .845), .0135, blk)
    tube("gasup", (x + W / 2 + .10, y - .255, .60), (x + W / 2 + .10, y - .255, 2.15), .0135, blk)
    b("board", (.14, .012, .10), (-.15, -.12, .885), principled(f"pcb{x}", "#1f5a3a", .5), .002)
    for k, c in enumerate(("#a3261d", "#d9c23a", "#2a4fa0", "#d8d8d8")):       # wires
        cu = D.curves.new("w", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .0022; sp = cu.splines.new("BEZIER"); sp.bezier_points.add(2)
        P = [(x - .20 + k * .025, y - .13, .84), (x - .10 + k * .05, y - .24 - .01 * k, .79 - .012 * k), (x + .09 + .01 * k, y - .28, .87)]
        for q, p in zip(sp.bezier_points, P): q.co = p; q.handle_left_type = q.handle_right_type = "AUTO"
        link(D.objects.new("wire", cu)); cu.materials.append(principled("wm", c, .4))
    # plenum, duct and flue
    b("plen", (W - .04, .44, .40), (0, .12, 1.53), galv, .003); b("seam", (W - .01, .47, .022), (0, .12, 1.62), galv, .002)
    b("trunk", (2.2, .42, .26), (-.55, .10, 1.86), galv, .003)
    for i in range(4): b("tseam", (.022, .445, .285), (-1.5 + i * .55, .10, 1.86), galv, .002)
    tube("flue", (x + .15, y - .235, 1.31), (x + .15, y - .235, 2.2), .052, galv); tube("collar", (x + .15, y - .235, 1.315), (x + .15, y - .235, 1.35), .066, galv)
    for z in (1.62, 1.98): tube("crimp", (x + .15, y - .235, z), (x + .15, y - .235, z + .022), .0555, galv)
    # the door that's been taken off, leaning on the side
    return b("doorleaf", (.50, .016, .42), (-.62, -.12, .245), steel, .006, (R(-14), 0, R(12)))

def breaker_panel(x, y, z):
    """The grey steel panel in every Chicago basement: tall, one door, conduit out of the top."""
    g = worn_paint("panel", "#7b8187", .45, .3, 9); dk = principled("panel_dark", "#24272b", .5, .4)
    box("panel", (.37, .10, .72), (x, y - .05, z), g, .004); box("cover", (.385, .012, .735), (x, y - .105, z), g, .005); box("door", (.29, .010, .56), (x, y - .114, z - .02), g, .004)
    box("latch", (.022, .012, .055), (x + .12, y - .121, z - .02), dk, .003)
    for sx in (-.165, .165):
        for sz in (-.34, .34): tube("screw", (x + sx, y - .118, z + sz), (x + sx, y - .110, z + sz), .007, dk)
    for dx in (-.09, .03): tube("conduit", (x + dx, y - .055, z + .36), (x + dx, y - .055, 2.2), .0135, worn_paint("emt", "#a4aab0", .35, .8, 20))

def flame(loc, group, i):
    m = D.materials.get("flame") 
    if not m:
        m = D.materials.new("flame"); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; N.clear()
        tc = N.new("ShaderNodeTexCoord"); sx = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Generated"], sx.inputs[0])
        ra = N.new("ShaderNodeValToRGB"); e = ra.color_ramp.elements; e[0].color = col("#1f55ff"); e[1].color = col("#ff5a0a"); e[1].position = .97
        k = ra.color_ramp.elements.new(.58); k.color = col("#3f7bff"); k = ra.color_ramp.elements.new(.80); k.color = col("#ff8a3a"); L.new(sx.outputs[1], ra.inputs[0])
        em = N.new("ShaderNodeEmission"); em.name = "E"; em.inputs[1].default_value = 6; L.new(ra.outputs[0], em.inputs[0])
        tr = N.new("ShaderNodeBsdfTransparent"); mx = N.new("ShaderNodeMixShader"); lw = N.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value = .35
        mp = N.new("ShaderNodeMath"); mp.operation = "POWER"; mp.inputs[1].default_value = .6; L.new(lw.outputs[1], mp.inputs[0])
        L.new(mp.outputs[0], mx.inputs[0]); L.new(em.outputs[0], mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2]); o = N.new("ShaderNodeOutputMaterial"); L.new(mx.outputs[0], o.inputs[0])
    seg, rings = 20, 14; v = []; 
    for j in range(rings + 1):
        t = j / rings; r = .026 * (math.sin(math.pi * min(1, t * .92 + .10)) ** .8) * (1 - t * .35)
        v += [(r * math.cos(2 * math.pi * s / seg), t * .125, r * math.sin(2 * math.pi * s / seg) + .02 * t * t) for s in range(seg)]
    f = [(j * seg + s, j * seg + (s + 1) % seg, (j + 1) * seg + (s + 1) % seg, (j + 1) * seg + s) for j in range(rings) for s in range(seg)]
    o = mesh("flame", v, f, m); o.location = loc; o["group"] = group; o["flame"] = i
    for p in o.data.polygons: p.use_smooth = True
    return o

TURN = -33
ROOM = dict(w=2.7, d=2.5, h=2.2)

def room(x0, wall, sidewall, floor, mirror=1):
    w, d, h = ROOM["w"], ROOM["d"], ROOM["h"]
    box("floor", (w + .4, d + .8, .2), (x0, d / 2 - .3, -.1), floor, 0)
    box("back", (w + .4, .2, h + .2), (x0, d + .1, h / 2 + .1), wall, 0)
    for s in (-1, 1): box("side", (.2, d + .2, h + .2), (x0 + s * (w / 2 + .1), d / 2, h / 2 + .1), sidewall, 0)
    joist = textured("joist", "wooden_planks" if os.path.exists(f"{ASSETS}/t/wooden_planks_col.jpg") else "dark_brick_wall", .9, "#a98f78", .55)
    box("deck", (w + .4, d + .2, .05), (x0, d / 2, h + .20), joist, 0)
    for i in range(6): box("joist", (.05, d, .19), (x0 - w / 2 + .22 + i * .45, d / 2, h + .09), joist, .003)
    # a small high window with snow against it
    wx = x0 - mirror * .78
    box("winhole", (.74, .03, .36), (wx, d - .005, 1.78), principled("wf", "#c9cdd2", .5), .004)
    g = box("winglass", (.66, .02, .28), (wx, d - .02, 1.78), None, 0); g.data.materials.append(emissive(f"night{x0}", "#5f8fe0", 1.2)); g["group"] = "moon"; g["keep"] = 1
    box("winbar", (.018, .03, .30), (wx, d - .035, 1.78), principled("wf2", "#c9cdd2", .5), .002)
    sn = principled("snowsill", "#e8f0ff", .7)
    box("snowsill", (.66, .03, .07), (wx, d - .03, 1.66), sn, .012, (0, R(3), 0))
    metal = worn_paint("cop", "#8a5a3c", .3, 1., 20); iron = worn_paint("iron", "#4a4d52", .5, .8, 20)
    tube("p1", (x0 - w / 2, d - .16, 2.06), (x0 + w / 2, d - .16, 2.06), .014, metal); tube("p2", (x0 - w / 2, d - .22, 2.02), (x0 + w / 2, d - .22, 2.02), .014, metal)
    tube("p3", (x0 - mirror * 1.22, d - .12, 0), (x0 - mirror * 1.22, d - .12, 2.2), .05, iron)

GAP = 1.0
CAM_W = (1.85, -14.9, 1.95)
CAM_Z = (1.85, -14.9, 3.55)   # the end card: more sky for the words
BX = ROOM["w"] + GAP      # where the second basement's middle is

def stool_with_phone(x, y, name, group, turn=0, box_instead=False):
    """A phone propped up on something. The whole group turns to face the close-up camera."""
    before = set(D.objects); ph = _stool(name, group, box_instead)
    pivot = link(D.objects.new(name + "_pivot", None))
    for o in set(D.objects) - before - {pivot}:
        if not o.parent: o.parent = pivot
    pivot.location = (x, y, 0); pivot.rotation_euler = (0, 0, R(turn)); return ph

def lathe(name, profile, loc, mat, seg=48):
    v = [(r * math.cos(2 * math.pi * k / seg), r * math.sin(2 * math.pi * k / seg), z) for r, z in profile for k in range(seg)]
    f = [(j * seg + k, j * seg + (k + 1) % seg, (j + 1) * seg + (k + 1) % seg, (j + 1) * seg + k) for j in range(len(profile) - 1) for k in range(seg)]
    o = mesh(name, v, f, mat); o.location = loc
    for p in o.data.polygons: p.use_smooth = True
    return o

def mug(loc, mat, rim):
    o = lathe("mug", [(.001, .004), (.036, .004), (.0395, .010), (.0395, .086), (.0405, .0885), (.0395, .090), (.037, .0885), (.037, .012), (.001, .010)], loc, mat)
    lathe("rim", [(.0398, .0865), (.0412, .0885), (.0398, .0908), (.0372, .0888)], loc, rim)
    lathe("coffee", [(.001, .072), (.037, .072)], loc, principled("coffee", "#1a0d06", .08))
    cu = D.curves.new("handle", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .0045; cu.bevel_resolution = 6; sp = cu.splines.new("BEZIER"); sp.bezier_points.add(3)
    for q, (x, z) in zip(sp.bezier_points, ((.037, .074), (.066, .066), (.064, .034), (.038, .022))): q.co = (x, 0, z); q.handle_left_type = q.handle_right_type = "AUTO"
    h = link(D.objects.new("handle", cu)); cu.materials.append(mat); h.location = loc; h.rotation_euler = (0, 0, R(28))

def _stool(name, group, cold):
    if cold:
        prop("cardboard_box_01", loc=(0, .03, 0), rot=(0, 0, R(98)), scale=1.28); top = .452
        prop("cardboard_box_01", loc=(-.02, .025, top), rot=(0, 0, R(-9)), scale=.27)
    else:
        prop("wooden_stool_01", rot=(0, 0, R(10))); top = .442
        mug((-.020, .008, top), principled("enamel", "#123a96", .16, 0., Coat_Weight=.6), principled("enamelrim", "#dfe4ea", .25))
        prop("adjustable_wrench", loc=(.105, -.085, top + .012), rot=(R(90), 0, R(28)))
    return phone(name, (-.012, -.052 if not cold else -.063, top + .0752), (R(-9), 0, 0), group)

def build():
    clear()
    wa = "#b9aa92"; wb = "#a3adbd"
    fl = textured("floor", "concrete_floor_worn_001", .55, None, .55, .72, .35)
    room(0, blocks("wA", wa, "x"), blocks("sA", wa, "y"), fl, 1); room(BX, blocks("wB", wb, "x"), blocks("sB", wb, "y"), fl, 1)
    furnace(.52, 1.72, True); furnace(BX + .52, 1.72, True, "#8a919a", "fireB")
    pa = stool_with_phone(-.42, .55, "phoneA", "phoneA", TURN); pb = stool_with_phone(BX - .42, .55, "phoneB", "phoneB", TURN, True)
    prop("worn_metal_rack", loc=(-.98, 2.12, 0), rot=(0, 0, 0), scale=.8); prop("cardboard_box_01", loc=(-1.0, 2.1, .62), rot=(0, 0, R(5)), scale=.75)
    prop("metal_toolbox", loc=(-.02, .92, 0), rot=(0, 0, R(24)))
    prop("pipe_wrench", loc=(.36, 1.02, .02), rot=(R(90), 0, R(40))); prop("adjustable_wrench", loc=(-.06, .93, .15), rot=(R(78), 0, R(20))); prop("screwdriver", loc=(.04, .90, .15), rot=(R(72), 0, R(60)))
    prop("propane_torch", loc=(.30, .74, 0), rot=(0, 0, R(-50)))
    prop("plastic_crate_01", loc=(BX - 1.02, 2.0, 0), rot=(0, 0, R(12)))
    prop("cardboard_box_01", loc=(BX - 1.0, 1.3, 0), rot=(0, 0, R(-10)), scale=.95); breaker_panel(-.12, 2.5, 1.40); breaker_panel(BX - .12, 2.5, 1.40)
    # ground between and above the basements
    soil = textured("soil", "excavated_soil_wall", .42, "#cdb9a6", 1.7, 1., 1.)
    w, d = ROOM["w"], ROOM["d"]
    box("soil", (GAP - .4, d, 2.36), (BX / 2, d / 2 + .02, 1.18), soil, 0)
    for s in (-1, 1): box("soilout", (3, d, 2.36), (BX / 2 + s * (BX / 2 + w / 2 + .2 + 1.5), d / 2 + .02, 1.18), soil, 0)
    box("under", (16, d + .8, 5.), (BX / 2, d / 2 - .28, -2.701), soil, 0)
    street()
    return pa, pb

def street():
    snow = textured("snow", "snow_02", .7, "#dfe9ff", 1.05, 1., .5); brick = textured("brick", "dark_brick_wall", .62, "#b9a79c", 1.5, 1., .8); trim = principled("trim", "#aeb4bb", .5)
    top = ROOM["h"] + .24
    me = D.meshes.new("bank"); nx, ny = 160, 14; W = 15.; x1 = BX / 2 - W / 2
    from mathutils import noise
    v = [(x1 + W * i / nx, -.30 + (j / ny) * 2.6, top + .10 * min(1, j / 2.) + .05 * noise.noise((i * .11, j * .4, 2)) + .022 * noise.noise((i * .45, j * .9, 5))) for j in range(ny + 1) for i in range(nx + 1)]
    v += [(x1 + W * i / nx, -.27, top - .05 + .035 * noise.noise((i * .3, 9, 1))) for i in range(nx + 1)]
    f = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    b0 = (ny + 1) * (nx + 1); f += [(b0 + i, b0 + i + 1, i + 1, i) for i in range(nx)]
    me.from_pydata(v, [], f); me.materials.append(snow); o = link(D.objects.new("bank", me))
    for p in me.polygons: p.use_smooth = True
    for x0, g in ((0, "winA"), (BX, "winB")):
        box("front", (3.05, .3, 2.35), (x0, 1.75, top + 1.17), brick, 0); box("band", (3.12, .36, .10), (x0, 1.74, top + .42), trim, .01)
        for wx, ww in ((-.80, .74), (0, .74), (.80, .74)):
            box("frame", (ww + .10, .10, 1.24), (x0 + wx, 1.60, top + 1.32), trim, .01); w = box("pane", (ww, .02, 1.14), (x0 + wx, 1.545, top + 1.32), None, 0); w["pane"] = g
            m = curtain(f"{g}{wx}"); w.data.materials.append(m); box("bar", (ww, .03, .025), (x0 + wx, 1.53, top + 1.36), trim, .003)
            box("sill", (ww + .22, .22, .06), (x0 + wx, 1.52, top + .68), snow, .02)
        # low roof under snow, with a chimney
        e = top + 2.35; hw = 1.78; v = [(x0 - hw, 1.30, e), (x0 + hw, 1.30, e), (x0 + hw, 4.2, e), (x0 - hw, 4.2, e), (x0 - .55, 2.7, e + 1.05), (x0 + .55, 2.7, e + 1.05)]
        r = mesh("roof", v, [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4), (3, 2, 1, 0)], snow); so = r.modifiers.new("t", "SOLIDIFY"); so.thickness = .16; so.offset = 1; bv = r.modifiers.new("b", "BEVEL"); bv.width = .06; bv.segments = 4
        box("eave", (hw * 2, .05, .12), (x0, 1.31, e - .05), trim, .01); box("chim", (.34, .34, 1.2), (x0 + .85, 2.5, e + .9), brick, .01); box("chimcap", (.42, .42, .10), (x0 + .85, 2.5, e + 1.54), snow, .04)
        light("street", "AREA", (x0 - .6, -2.4, top + 3.4), "#8fb0ff", 130, 1.6, (x0, 1.4, top + 1.2), "moon")
    light("soil", "AREA", (BX / 2, -2.2, 1.9), "#8fa6cf", 26, .8, (BX / 2, .2, 1.1), "moon")
    light("soilL", "AREA", (-3., -2.4, 1.2), "#8fa6cf", 30, 1.5, (-3., .2, .3), "moon"); light("soilR", "AREA", (BX + 3., -2.4, 1.2), "#8fa6cf", 30, 1.5, (BX + 3., .2, .3), "moon")
    light("under", "AREA", (BX / 2, -3.4, .2), "#7d93c4", 150, 5., (BX / 2, .2, -1.4), "moon")

def lights():
    # warm work light in A, clipped up on the right and aimed at the furnace and stool
    light("work", "AREA", (1.0, .1, 1.7), "#ffbe7a", 48, .2, (.2, 1.6, .8), "work")
    light("workfill", "AREA", (-1.0, -.6, 1.7), "#ffd3a1", 22, .7, (-.4, 1.2, .6), "work")
    light("fireglow", "AREA", (.52, 1.30, .74), "#ff8a35", 9, .34, (.2, 0, .45), "fire", size_y=.14)
    light("fireglowB", "AREA", (BX + .52, 1.30, .74), "#ff8a35", 9, .34, (BX + .2, 0, .45), "fireB", size_y=.14)
    light("lampB", "AREA", (BX + .9, .2, 1.9), "#ffbe7a", 30, .3, (BX + .1, 1.6, .8), "lampB")
    # moonlight through the high windows, and a little cool light from the open front
    for x0 in (0, BX):
        light("moon", "AREA", (x0 - .78, 2.42, 1.80), "#7fa8ff", 9 if x0 == 0 else 30, .6, (x0 - .3, .6, .3), "moon", size_y=.26)
    light("coolfront", "AREA", (BX - 1.2, -.9, 1.9), "#7ea3ec", 26, 1.0, (BX - .2, 1.2, .6), "moon")

GROUPS = ("work", "fire", "moon", "phoneA", "phoneB")   # and "fireB", "lampB": the second house before its heat quits

def only(groups, screen=5.):
    """Leaves on just these lights. Rendering them apart lets the edit flicker and dim each one."""
    for o in list(D.objects):
        g = o.get("group")
        if g and o.type == "LIGHT": o.hide_render = g not in groups
        if o.get("flame") is not None: o.hide_render = g not in groups
        if o.get("pane"): o.data.materials[0].node_tree.nodes["Level"].inputs[1].default_value = 1.1 if (o["pane"] == "winA" and "work" in groups) or (o["pane"] == "winB" and "lampB" in groups) else 0
        if o.get("keep"): 
            o.data.materials[0].node_tree.nodes["Emission"].inputs[1].default_value = 1.2 if "moon" in groups else 0
        if o.get("screen"):
            b = o.data.materials[0].node_tree.nodes["Principled BSDF"]
            b.inputs["Emission Color"].default_value = col("#5a90ff"); b.inputs["Emission Strength"].default_value = screen if o["screen"] in groups else 0

def camera(loc, target, lens, focus=None, fstop=2.8):
    c = D.cameras.new("cam"); o = link(D.objects.new("cam", c)); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    c.sensor_fit = "VERTICAL"; c.sensor_height = 36; c.lens = lens
    if focus is not None: c.dof.use_dof = True; c.dof.focus_distance = focus; c.dof.aperture_fstop = fstop
    bpy.context.scene.camera = o; return o

def setup(w, h, samples, exposure=0.):
    s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.samples = samples; s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = .02; s.cycles.use_denoising = True; s.cycles.max_bounces = 6; s.cycles.diffuse_bounces = 3; s.cycles.glossy_bounces = 3
    s.cycles.transparent_max_bounces = 8; s.cycles.caustics_reflective = False; s.cycles.caustics_refractive = False; s.cycles.sample_clamp_indirect = 4
    s.render.resolution_x = w; s.render.resolution_y = h; s.render.use_persistent_data = True; s.render.threads_mode = "AUTO"
    if not s.world: s.world = D.worlds.new("w"); s.world.use_nodes = True
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1)
    s.render.film_transparent = True; s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Medium High Contrast"; s.view_settings.exposure = exposure
    return s

def closeup(x0, back=.56, side=.0, up=.515, aim=.460, lens=54, fstop=1.4):
    """Looks at the propped phone square on, with the furnace glowing over its shoulder."""
    a = R(TURN); piv = Vector((x0 - .42, .55, 0)); q = lambda x, y, z: piv + Vector((x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a), z))
    p = q(-.012, -.055, .52); c = q(-.012 + side, -.055 - back, up); return camera(c, q(.014, -.055, aim), lens, (c - p).length, fstop)

def cam_A(**k): return closeup(0, **k)
def cam_C(**k): return closeup(BX, **k)

def cam_W(): return camera(CAM_W, (CAM_W[0], 1, CAM_W[2]), 40)
def cam_Z(): return camera(CAM_Z, (CAM_Z[0], 1, CAM_Z[2]), 40)
def over_phone(x0):
    """Low, across the phone to the furnace behind it."""
    return camera((x0 - .81, -.64, .77), (x0 + .35, 1.6, .80), 34)
def cam_B(): return over_phone(0)
def cam_D(): return over_phone(BX)
