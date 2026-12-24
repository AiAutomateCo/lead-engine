"""One job, both hands busy: the phone on the floor, the furnace open behind it. Reuses the Two basements set."""
import os, sys, math, tempfile
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.environ.get("SET", os.path.join(HERE, "../../2026-12-two-basements/reel/source")))
from scene import *
import numpy as np

# ---------- the camera: 6 cm off the floor, level, so the phone stands tall and the furnace rises behind it
CAM, YAW, LENS, FSTOP = Vector((-.21, -.19, .058)), 19., 32.7, 8.
FWD, RIGHT = Vector((math.sin(R(YAW)), math.cos(R(YAW)), 0)), Vector((math.cos(R(YAW)), -math.sin(R(YAW)), 0))
def at(px, depth, z=0.):
    """A point on the floor plan that lands on column px of a 1080-wide picture."""
    p = CAM + FWD * depth + RIGHT * ((px - 540) / 1920 * 36 / LENS * depth); return Vector((p.x, p.y, z))
def cam_floor():
    c = camera(CAM, CAM + FWD, LENS, .42, FSTOP); c.rotation_euler = (R(90), 0, R(-YAW)); return c

# ---------- gloves: a knit pair with dipped palms, bent into working hands
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def glove_material():
    from PIL import Image
    p = f"{ASSETS}/m/garden_gloves_01/textures/garden_gloves_01_diff_1k.jpg"; a = np.asarray(Image.open(p).convert("RGB")).astype(np.float32) / 255
    a = a.copy(); a[684:772, 166:284] = a[776:864, 150:268]                # the maker's label: covered with knit
    green = smooth(.03, .16, a[..., 1] - a[..., 0])[..., None]; lum = a @ np.float32([.2, .6, .2])
    a = a * (1 - green) + green * (lum[..., None] ** 1.1) * np.float32([1.42, 1.62, 1.86]); out = os.path.join(tempfile.gettempdir(), "glove_col.png")
    Image.fromarray((a.clip(0, 1) * 255).astype(np.uint8)).save(out)
    m = D.materials["garden_gloves_01"]
    for n in m.node_tree.nodes:
        if n.type == "TEX_IMAGE" and "diff" in n.image.filepath: n.image = D.images.load(out)
    return m

def islands(o):
    n = len(o.data.vertices); p = list(range(n))
    def f(a):
        while p[a] != a: p[a] = p[p[a]]; a = p[a]
        return a
    for e in o.data.edges: a, b = map(f, e.vertices); p[a] = b
    d = {}
    for i in range(n): d.setdefault(f(i), []).append(i)
    return sorted(d.values(), key=len)

_g = {}
def glove(which, hand, wrist, V, W, curl=(60, 65, 35), thumb=45, spread=0., scale=1.07):
    """V points along the hand, W out of its back. curl bends the three finger joints, in degrees."""
    if not _g:
        r = prop("garden_gloves_01"); bpy.context.view_layer.update(); _g["o"] = o = [c for c in r.children_recursive if c.type == "MESH"][0]
        _g["isl"] = islands(o); _g["co"] = np.array([tuple(o.matrix_world @ v.co) for v in o.data.vertices]); _g["m"] = glove_material(); o.hide_render = True
    o, co, I = _g["o"], _g["co"], _g["isl"]; body, cuff, back = (I[2], I[1], 1) if which == 0 else (I[3], I[0], -1)
    P = co[body]; c = co[cuff].mean(0); w = np.linalg.svd(P - P.mean(0), full_matrices=False)[2][2]; w = w * np.sign(w[2]) * back
    v = P.mean(0) - c; v -= w * (v @ w); far = P[np.argsort(-(P - c) @ v)[:200]].mean(0) - c; v = far - w * (far @ w); v /= np.linalg.norm(v); u = np.cross(w, v)
    keep = body + cuff; Q = co[keep] - c; U, Y, Z = Q @ u, Q @ v, Q @ w
    # round the cuff out, then bend: thumb first, then the fingers around their joints
    Z = Z * (1 + .75 * (1 - smooth(.05, .11, Y))); k = smooth(.022, .056, U) * smooth(.06, .11, Y); a = np.radians(thumb) * k
    du = U - .022; U = np.where(k > 0, .022 + du * np.cos(a) + Z * np.sin(a), U); Z = np.where(k > 0, Z * np.cos(a) - du * np.sin(a), Z)
    fin = (1 - k); short = np.where(U < -.038, .020, np.where(U < -.014, .004, 0)); s = np.linspace(0, .32, 641); ds = s[1] - s[0]
    for i in range(len(U)):
        if Y[i] < .13 or fin[i] < .5: continue
        f = 1 + .10 * np.clip(-U[i] / .05, -1, 1)
        ph = sum(np.radians(q * f) * smooth(j - .013, j + .013, s + short[i]) for q, j in zip(curl, (.180, .216, .243)))
        C = (np.concatenate(([0], np.cumsum(np.cos(ph))[:-1])) * ds, -np.concatenate(([0], np.cumsum(np.sin(ph))[:-1])) * ds)
        y0 = np.interp(Y[i], s, C[0]); z0 = np.interp(Y[i], s, C[1]); p = np.interp(Y[i], s, ph)
        Y[i], Z[i] = y0 + Z[i] * np.sin(p), z0 + Z[i] * np.cos(p)
    V = Vector(V).normalized(); W = Vector(W); W = (W - V * W.dot(V)).normalized(); left = hand == "L"; X = V.cross(W) if left else W.cross(V)
    d = o.data.copy(); new = D.objects.new("glove", d); link(new); new.hide_render = False
    pos = {i: Vector(wrist) + (X * U[n] + V * Y[n] + W * Z[n]) * scale for n, i in enumerate(keep)}
    import bmesh
    bm = bmesh.new(); bm.from_mesh(d); bm.verts.ensure_lookup_table(); dead = []
    for x in bm.verts:
        if x.index in pos: x.co = pos[x.index]
        else: dead.append(x)
    bmesh.ops.delete(bm, geom=dead, context="VERTS")
    if left: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(d); bm.free(); new.modifiers.new("s", "SUBSURF").render_levels = 1
    for p in d.polygons: p.use_smooth = True
    if d.attributes.get("custom_normal"): d.attributes.remove(d.attributes["custom_normal"])
    return new

# ---------- cloth: a tube along a bent limb, with folds bunched at the joint and the end
def cloth(name, color):
    m = principled(name, color, .88, 0., Sheen_Weight=.25); nt = m.node_tree; N = nt.nodes; L = nt.links; b = N["Principled BSDF"]; tc = N.new("ShaderNodeTexCoord")
    n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 14; n.inputs["Detail"].default_value = 8; L.new(tc.outputs["Object"], n.inputs["Vector"])
    r = N.new("ShaderNodeValToRGB"); c = col(color); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .7
    r.color_ramp.elements[0].color = tuple(x * .62 for x in c[:3]) + (1,); r.color_ramp.elements[1].color = tuple(min(1, x * 1.15) for x in c[:3]) + (1,); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs["Base Color"])
    f = N.new("ShaderNodeTexNoise"); f.inputs["Scale"].default_value = 420; L.new(tc.outputs["Object"], f.inputs["Vector"])
    bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .35; bp.inputs["Distance"].default_value = .002; L.new(f.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"]); return m

def limb(name, pts, radii, mat, seed=1, folds=26, amp=.007, bend=.10, sag=.008, end=None):
    """pts: start, joint, end. radii: at the start, just before the joint, just after, and at the end."""
    A, J, B = (Vector(p) for p in pts); la, lb = (J - A).length, (B - J).length; L = la + lb; rng = np.random.default_rng(seed); n, m = 260, 112
    def path(s):
        if s < la - bend: return A.lerp(J, s / la)
        if s > la + bend: return J.lerp(B, (s - la) / lb)
        t = (s - la + bend) / (2 * bend); p, q = A.lerp(J, 1 - bend / la), J.lerp(B, bend / lb); return p.lerp(J, t).lerp(J.lerp(q, t), t)
    S = np.linspace(0, L, n); C = [path(s) for s in S]; T = [(C[min(i + 1, n - 1)] - C[max(i - 1, 0)]).normalized() for i in range(n)]
    up = Vector((0, 0, 1)); N0 = (up - T[0] * up.dot(T[0])).normalized(); th = np.linspace(0, 2 * np.pi, m, endpoint=False)
    inner = ((A - J).normalized() + (B - J).normalized()); inner = inner.normalized() if inner.length > .05 else Vector((0, 0, -1))
    rad = np.interp(S, [0, la - .04, la + .06, L], radii); cre = []
    for i in range(folds):
        k = i / folds
        s0 = la + rng.normal(0, .055) if k < .45 else (L - abs(rng.normal(0, .06)) - .005 if k < .8 else rng.uniform(0, L))
        cre.append((s0, rng.uniform(-.030, .030), rng.uniform(0, 6.28), rng.uniform(.55, 1.15) * amp, rng.uniform(.008, .015), rng.uniform(0, 6.28), rng.uniform(.6, 2.2), k < .45))
    v = []
    for i in range(n):
        N0 = (N0 - T[i] * N0.dot(T[i])).normalized(); B0 = T[i].cross(N0); dirs = [N0 * math.cos(a) + B0 * math.sin(a) for a in th]; r = np.full(m, rad[i])
        r += sag * np.array([max(0, -d.z) for d in dirs]); ins = np.array([d.dot(inner) for d in dirs])
        for s0, sl, ph, am, wd, c0, tight, joint in cre:
            x = (S[i] - s0 - sl * np.cos(th - ph)) / wd; win = np.exp((np.cos(th - c0) - 1) * tight) if not joint else np.clip(.35 + .8 * ins, 0, 1.2)
            r += am * win * (np.exp(-x * x) - .75 * np.exp(-((x - 1.35) ** 2) * 1.8))
        v += [tuple(C[i] + d * q) for d, q in zip(dirs, r)]
    f = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(n - 1) for j in range(m)] + [tuple(range(m))[::-1]]
    o = mesh(name, v, f, mat)
    for p in o.data.polygons: p.use_smooth = True
    if end:                                                                # a stitched cuff
        d = T[-1]; e = C[-1] - d * .012; w = end; prof = [(.80, w), (.98, w - .001), (1.0, w - .004), (1.005, w * .5), (1.0, .004), (.97, 0), (.80, .002)]; rr = radii[-1]
        c = lathe(name + "_cuff", [(p[0] * rr, p[1]) for p in prof], (0, 0, 0), mat, 64); c.location = e; c.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
        for z in (.005, w - .006):
            st = lathe(name + "_stitch", [(rr * 1.004, z - .0008), (rr * 1.016, z), (rr * 1.004, z + .0008)], (0, 0, 0), D.materials.get("thread") or principled("thread", "#8d9bb5", .8), 64); st.location = e; st.rotation_euler = c.rotation_euler
    return o

def arm(which, hand, shoulder, elbow, wrist, V, W, mat, seed, **k):
    e, w = Vector(elbow), Vector(wrist); d = (w - e).normalized()
    limb("sleeve" + hand, (shoulder, elbow, w + d * .012), (.082, .070, .064, .050), mat, seed, end=.052); return glove(which, hand, wrist, V, W, **k)

# ---------- the furnace with its lower door off: blower, board and wires, all switched off
def open_furnace(x, y):
    W, DP, H, T = .56, .7, 1.28, .012; f = -DP / 2; steel = worn_paint("cab", "#848b94", .42, .25); dark = worn_paint("in", "#3f4854", .5, .4); galv = worn_paint("galv", "#5d6773", .40, .55, 22); blk = principled("blk", "#101113", .5)
    def b(n, s, l, m, bv=.004, rot=(0, 0, 0)): return box(n, s, (x + l[0], y + l[1], l[2]), m, bv, rot)
    b("L", (T, DP, H), (-W / 2, 0, H / 2 + .04), steel); b("Rr", (T, DP, H), (W / 2, 0, H / 2 + .04), steel); b("K", (W, T, H), (0, DP / 2, H / 2 + .04), steel)
    b("Li", (.004, DP - .04, .46), (-W / 2 + .010, 0, .28), dark, 0); b("Ri", (.004, DP - .04, .46), (W / 2 - .010, 0, .28), dark, 0); b("Ki", (W, .004, .46), (0, DP / 2 - .010, .28), dark, 0)
    b("B", (W, DP, .05), (0, 0, .04), steel); b("deck", (W, DP, T), (0, 0, .505), dark, 0); b("sill", (W, .02, .04), (0, f, .06), steel); b("lintel", (W, .024, .045), (0, f, .505), steel)
    b("updoor", (W - .010, .022, .765), (0, f - .006, .915), steel, .007); b("grip", (.15, .008, .026), (0, f - .015, .575), blk, .003)
    for i in range(9): b("louv", (W * .62, .012, .008), (0, f - .017, 1.10 + i * .019), blk, .002)
    # blower: a scroll of sheet steel on rails, motor bracket in front
    seg = 60; v = []; R0 = .118
    for sx in (-.15, .15):
        for k in range(seg + 1): t = k / seg * 2 * math.pi; r = R0 + .050 * k / seg; v.append((sx, -r * math.cos(t) , r * math.sin(t)))
    q = [(k, k + 1, seg + 2 + k, seg + 1 + k) for k in range(seg)] + [tuple(range(seg + 1)), tuple(range(seg + 1, 2 * seg + 2))[::-1]]
    s = mesh("scroll", v, q, galv); s.location = (x + .015, y + .02, .285); bv = s.modifiers.new("b", "BEVEL"); bv.width = .004; bv.segments = 2; bv.limit_method = "ANGLE"
    for p in s.data.polygons: p.use_smooth = len(p.vertices) == 4
    s.modifiers.new("n", "WEIGHTED_NORMAL")
    b("seam", (.308, .004, .012), (.015, -.118, .33), galv, .001); b("flange", (.40, .016, .035), (.0, -.115, .455), galv, .002)
    for sx in (-.13, .13): tube("bolt", (x + sx, y - .135, .455), (x + sx, y - .118, .455), .009, blk, 6)
    for sx in (-.2, .22): b("rail", (.018, .5, .018), (sx, 0, .10), galv, .002)
    b("board", (.012, .17, .15), (-W / 2 + .022, -.21, .33), principled("pcb", "#1c5b39", .45), .002)
    for k in range(5): b("chip", (.018, .022, .018), (-W / 2 + .030, -.27 + k * .030, .29 + .03 * (k % 3)), blk if k % 2 else principled("relay", "#c9ccd0", .4), .002)
    tube("cap", (x - .10, y - .20, .085), (x - .10, y - .20, .165), .024, principled("cap", "#b9c0c8", .25, .9)); tube("capt", (x - .10, y - .20, .165), (x - .10, y - .20, .175), .020, blk)
    for k, c in enumerate(("#b3271d", "#e2c62f", "#2f59b8", "#e4e4e4", "#7a3fa0", "#e07a1f")):
        cu = D.curves.new("w", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .0030; sp = cu.splines.new("BEZIER"); sp.bezier_points.add(3)
        for q, p in zip(sp.bezier_points, [(x - .245, y - .23 + .02 * k, .36 - .012 * k), (x - .17 + .010 * k, y - .27 + .006 * k, .29 - .010 * k), (x - .10 + .006 * k, y - .27, .20 + .010 * k), (x - .06 + .02 * k, y - .15, .235 + .008 * k)]): q.co = p; q.handle_left_type = q.handle_right_type = "AUTO"
        link(D.objects.new("wire", cu)); cu.materials.append(principled("wm", c, .4))
    tube("gasup", (x + W / 2 + .10, y - .255, .0), (x + W / 2 + .10, y - .255, 2.15), .0135, blk)
    b("doorleaf", (.545, .016, .43), (-.70, .10, .222), steel, .006, (R(-13), 0, R(16)))

def nutdriver(tip, back):
    """Red handle, steel shaft."""
    t, b = Vector(tip), Vector(back); d = (b - t).normalized(); tube("shaft", t, b, .0042, principled("shaft", "#c8ced6", .2, 1.)); h = lathe("handle", [(.004, 0), (.013, .002), (.0165, .012), (.0145, .035), (.0165, .075), (.0165, .098), (.010, .107), (.001, .108)], (0, 0, 0), principled("grip", "#b3241c", .35)); h.location = b; h.rotation_euler = d.to_track_quat("Z", "Y").to_euler()

def screw(px, depth, turn):
    p = at(px, depth); m = D.materials.get("zinc") or principled("zinc", "#c3c8ce", .25, 1.); q = Euler((0, R(76), R(turn))).to_matrix(); a = p + Vector((0, 0, .0052)); d = q @ Vector((0, 0, 1))
    tube("head", a, a + d * .0035, .0052, m, 6); tube("wash", a + d * .0035, a + d * .0043, .0066, m); tube("shank", a + d * .004, a + d * .021, .0021, m, 12)

PHONE_PX, PHONE_D, LEAN, FACE = 285, .445, 10., 3.
def set_phone():
    p = at(PHONE_PX, PHONE_D); aim = math.degrees(math.atan2(p.x - CAM.x, p.y - CAM.y)); rot = -aim + FACE; z = PHONE["h"] / 2 * math.cos(R(LEAN)) + PHONE["d"] / 2 * math.sin(R(LEAN))
    ph = phone("phoneA", (p.x, p.y, z), (R(-LEAN), 0, R(rot)), "phoneA"); q = Vector((.034, .052, 0)); q.rotate(Euler((0, 0, R(rot))))
    mug((p.x + q.x, p.y + q.y, 0), principled("enamel", "#123a96", .16, 0., Coat_Weight=.6), principled("enamelrim", "#dfe4ea", .25)); return ph

def build_floor():
    clear(); wall = "#8f97a3"
    room(0, blocks("wA", wall, "x"), blocks("sA", wall, "y"), textured("floor", "concrete_floor_worn_001", .55, "#c9ced6", .60, .70, .45), 1)
    open_furnace(.52, 1.72); ph = set_phone(); shirt = cloth("shirt", "#3a5587")
    arm(0, "R", (1.18, .98, .84), (.97, 1.12, .50), (.72, 1.36, .375), (-.62, .62, .06), (.25, .30, .9), shirt, 3, curl=(62, 70, 38), thumb=52)
    arm(1, "L", (1.02, .62, .70), (.86, .90, .33), (.60, 1.26, .235), (-.55, .75, .02), (-.35, -.25, .9), shirt, 8, curl=(38, 45, 25), thumb=38)
    nutdriver((.40, 1.60, .455), (.545, 1.53, .40))
    for a in ((640, .50, 20), (742, .57, 130), (700, .46, 318)): screw(*a)
    
    return ph

def light_floor():
    light("bay", "AREA", (.50, 1.46, .492), "#ffdcb0", 4., .42, (.50, 1.54, .1), "work", size_y=.09)        # his work light, up inside the cabinet
    light("over", "SPOT", (1.05, -.10, 1.15), "#ffd9ae", 175, .10, (.80, 1.14, .23), "work", spot=33)                     # over his shoulder
    light("day", "AREA", (-.95, 2.3, 1.75), "#e3eaf6", 20, .7, (-.1, .6, .0), "work", size_y=.3)              # an ordinary grey morning through the window
    light("sleeve", "AREA", (.05, .35, .95), "#dfe8f8", 1.9, .35, (.80, 1.10, .28), "work")                    # daylight on the near side of his arms
    light("front", "AREA", (-1.05, -.55, .70), "#dfe6f2", 3.2, .5, (-.15, .1, .06), "work")                   # finds the edge of the phone
    m = D.materials["phoneA_metal"].node_tree.nodes["Principled BSDF"]; m.inputs["Base Color"].default_value = col("#7d8896"); m.inputs["Roughness"].default_value = .34
    p = CAM + RIGHT * .62 - FWD * .10; light("fill", "AREA", (p.x, p.y, .42), "#e4ecf8", 7., .30, at(470, .50, .05), "fill")                   # a separate pass: lifts the mug and the phone's edges
