"""Render the shared GLB with Blender 4.4 / Cycles.

Run with the project's bpy-enabled Python, or with Blender --background --python.
"""
from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path


HERE = Path(__file__).resolve().parent
PROJECT = HERE.parent
PIXELS_PER_METER = 48.775
HIDDEN_IN_MODEL_VIEWS = ("WallsUpper", "DoorsUpper", "WindowsUpper", "HighLights")


def arguments():
    values = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model", type=Path, help="GLB path; defaults to the shared model.glb")
    parser.add_argument("--view", choices=("overview","plan",*json.loads((HERE / 'layout.json').read_text(encoding='utf8'))["cameras"]), default="overview")
    parser.add_argument("--width", type=int, default=1800)
    parser.add_argument("--height", type=int, help="Optional fixed height; model views otherwise fit their projected bounds")
    parser.add_argument("--samples", type=int, default=10)
    parser.add_argument("--output", type=Path, help="Output PNG path")
    parser.add_argument("--save-blend", type=Path, help="Optional inspectable Blender scene")
    parser.add_argument("--save-only", action="store_true")
    return parser.parse_args(values)


def model_path(requested):
    if requested:
        return requested.resolve()
    candidates = [HERE / "model.glb", HERE.parent / "model.glb", PROJECT / "model.glb"]
    return next((p for p in candidates if p.exists()), candidates[0])


def run():
    args = arguments()
    path = model_path(args.model)
    if not path.is_file():
        raise SystemExit(f"The shared GLB is not ready: {path}. Supply --model if it is elsewhere.")
    if args.width < 64 or args.samples < 1:
        raise SystemExit("--width must be at least 64 and --samples at least 1")

    import bpy
    from mathutils import Vector
    from bpy_extras.object_utils import world_to_camera_view

    import os
    cache = os.environ.get("PARIS_IMPORT_CACHE")
    # Only reuse the raw import when rendering the very same source path.
    if cache:
        if Path(cache).suffix.lower() != ".blend" or (args.save_blend and Path(cache).resolve()==args.save_blend.resolve()):
            raise ValueError("Raw cache must have a separate .blend path")
        import hashlib
        cache = str(Path(cache).with_suffix(''))+'-'+hashlib.sha256(str(path.resolve()).encode()).hexdigest()[:12]+'.blend'
    cached = bool(cache and Path(cache).exists() and Path(cache).stat().st_mtime_ns>path.stat().st_mtime_ns)
    if cached:
        bpy.ops.wm.open_mainfile(filepath=cache)
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = args.samples
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 15
    bpy.context.preferences.filepaths.save_version=0
    scene.cycles.use_denoising = True
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.033
    scene.cycles.max_bounces = 10
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 8
    scene.cycles.transparent_max_bounces = 10
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.film_transparent = False
    scene.render.image_settings.color_depth = "8"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = 0.24 if args.view in ("overview", "plan") else -0.85
    scene.view_settings.gamma = 1.0
    scene.render.fps = 24

    if not cached:
        bpy.ops.import_scene.gltf(filepath=str(path))
        if cache:
            bpy.context.preferences.filepaths.save_version=0
            bpy.ops.wm.save_as_mainfile(filepath=cache,copy=True,compress=False)
    imported = list(scene.objects)
    for item in imported:
        if item.name.startswith("BounceProxy"):
            item.hide_render = True
            item.hide_set(True)
        if 'openAngle' in item and args.view not in ('overview','plan','nightbay'):
            if item.get('opening') in ('south_living','diagonal_living','diagonal_kitchen','upper_bed3','bay_center','upper_bed2'):
                item.rotation_mode = 'XYZ'
                item.rotation_euler.z = item['openAngle'] * .74
    bpy.context.view_layer.update()
    model_view = args.view in ("overview", "plan")
    night = args.view in ("evening", "listening", "supper", "nightbay")
    hidden = []
    for obj in imported:
        if model_view and any(token in obj.name for token in HIDDEN_IN_MODEL_VIEWS):
            for item in [obj, *obj.children_recursive]:
                item.hide_render = True
                hidden.append(item.name)

    def principled(material):
        if not material.use_nodes:
            material.use_nodes = True
        return next((n for n in material.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)

    def socket(node, name, value):
        if name in node.inputs:
            node.inputs[name].default_value = value

    for material in bpy.data.materials:
        node = principled(material)
        if not node:
            continue
        name = material.name.lower().split(".")[0]
        if name == "reeded":
            socket(node, "Transmission Weight", .94)
            socket(node, "Roughness", .099)
            socket(node, "IOR", 1.46)
            socket(node, "Alpha", .72)
        elif name == "saddle":
            socket(node, "Roughness", .49)
            socket(node, "Coat Weight", .075)
            socket(node, "Coat Roughness", .38)
        elif name == "milk glass":
            socket(node, "Emission Color", (1.0, .66, .35, 1))
            socket(node, "Emission Strength", .42 if night else .045)
        elif name == "buffet concealed glow":
            socket(node, "Emission Strength", 1.4 if night else .08)
        elif name == "warm flax pleats" or (name == "linen" and node.inputs["Emission Strength"].default_value > 0):
            socket(node, "Emission Strength", .22 if night else .025)
        elif "glass" in name:
            socket(node, "Transmission Weight", 0.0)
            socket(node, "Roughness", 0.09)
            socket(node, "IOR", 1.45)
            socket(node, "Alpha", 0.14)
        elif "mirror" in name:
            socket(node, "Metallic", 1.0)
            socket(node, "Roughness", 0.025)
        elif name in {"velvet", "wine", "powder", "stripe", "floral"}:
            socket(node, "Sheen Weight", .43 if name == "velvet" else .23)
            socket(node, "Sheen Roughness", .6)
            socket(node, "Roughness", .79)
        elif name == "cane":
            socket(node, "Coat Weight", .12)
            socket(node, "Coat Roughness", .38)
        elif name == "bookleather":
            socket(node, "Sheen Weight", .13)
            socket(node, "Coat Weight", .12)
        elif name in {"ebony", "walnut", "porcelain"}:
            socket(node, "Coat Weight", .4 if name == "ebony" else .22)
            socket(node, "Coat Roughness", .14 if name=="ebony" else .26)
        elif name in {"gilt", "copper", "bronze", "brass"}:
            socket(node, "Metallic", .84)
            socket(node, "Roughness", .4)
            socket(node, "Anisotropic IOR Level", .32)
        elif name in {"celadon", "celadonrim", "jian", "shellstone", "blackstone", "lacquer"}:
            socket(node, "Roughness", .3 if name=="shellstone" else .23)
            socket(node, "Coat Weight", .38 if name in {"jian", "celadon"} else .22)
            socket(node, "Coat Roughness", .18)
        elif any(k in name for k in ("chrome", "steel")):
            socket(node, "Metallic", 0.9)
            socket(node, "Roughness", 0.2)
        elif name == "cove":
            socket(node, "Emission Color", (1.0, .72, .42, 1))
            socket(node, "Emission Strength", 2.05 if night else 0.0)
        elif name == "light":
            socket(node, "Emission Color", (1.0, 0.82, 0.6, 1))
            socket(node, "Emission Strength", 2.34 if night else .14)
        elif any(k in name for k in ("wall", "linen", "rug", "cream")):
            socket(node, "Roughness", 0.72)
        elif any(k in name for k in ("wood", "tile", "ceramic")):
            socket(node, "Roughness", .78 if name=="wettiles" else .50 if name=="tiles" else .32 if name=="ceramic" else .48)

    for m in bpy.data.materials:
        pbr = principled(m)
        if not pbr:
            continue
        name = m.name.lower().split(".")[0]
        if name in {"damask","silk","cedar","tatami","earth","shoji","paper","clay","river","wall", "marble", "tiles", "wettiles", "ceramic", "rug", "sofa", "taupe", "fabric", "pine", "olive", "oat", "linen", "slate", "honey", "white", "cream", "curtain", "sage", "wood", "wooddark", "woodlight", "woodpanel", "woodtop", "darkrug"}:
            nodes, links = m.node_tree.nodes, m.node_tree.links
            uv = nodes.new("ShaderNodeTexCoord")
            weave = name in {"damask","silk","darkrug","rug","sofa","taupe","fabric","pine","olive","oat","linen","curtain","sage","slate","honey"}
            fine = nodes.new("ShaderNodeTexNoise")
            fine.inputs["Scale"].default_value = 205 if name == "rug" else 395 if weave else 165 if name.startswith("wood") else 245
            fine.inputs["Detail"].default_value = 2.4
            fine.inputs["Roughness"].default_value = .65
            links.new(uv.outputs["Object"], fine.inputs["Vector"])
            bump = nodes.new("ShaderNodeBump")
            bump.inputs["Strength"].default_value = .38 if weave else .18
            bump.inputs["Distance"].default_value = .0028 if name == "rug" else .0014 if weave else .00048
            links.new(fine.outputs["Fac"], bump.inputs["Height"])
            if pbr.inputs["Normal"].is_linked:
                links.new(pbr.inputs["Normal"].links[0].from_socket,bump.inputs["Normal"])
            links.new(bump.outputs[0],pbr.inputs["Normal"])
            if weave:
                socket(pbr,"Sheen Weight",.17 if name in ("olive","sage","pine") else .22)
                socket(pbr,"Sheen Roughness",.75)
                socket(pbr,"Roughness",.84)
            if name.startswith("wood"):
                socket(pbr,"Coat Weight",.095 if name=="woodpanel" else .17 if name=="woodtop" else .125)
                socket(pbr,"Coat Roughness",.4)
                socket(pbr,"Roughness",.43 if name=="woodtop" else .54 if name=="woodpanel" else .48)
            if name=="marble":
                socket(pbr,"Roughness",.32)
                socket(pbr,"Coat Weight",.21)
                socket(pbr,"Coat Roughness",.28)
            if name=="wall":
                socket(pbr,"Roughness",.91)

    points = [obj.matrix_world @ Vector(v) for obj in imported if obj.type == "MESH" and not obj.hide_render for v in obj.bound_box]
    if not points:
        raise SystemExit("The GLB did not contain visible meshes")
    lower = Vector(tuple(min(p[i] for p in points) for i in range(3)))
    upper = Vector(tuple(max(p[i] for p in points) for i in range(3)))
    center = (lower + upper) / 2

    def material(name, color, roughness=0.7):
        result = bpy.data.materials.new(name)
        result.use_nodes = True
        node = principled(result)
        socket(node, "Base Color", (*color, 1))
        socket(node, "Roughness", roughness)
        return result

    def aim(obj, target):
        obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()

    def area(name, position, target, power, size, color=(1.0, 0.94, 0.84), shape="DISK"):
        data = bpy.data.lights.new(name, "AREA")
        data.energy = power
        data.color = color
        data.shape = shape
        data.size = size
        obj = bpy.data.objects.new(name, data)
        scene.collection.objects.link(obj)
        obj.visible_glossy = False  # Keep artificial fill cards out of the mirrors.
        obj.location = position
        aim(obj, target)
        return obj

    world = bpy.data.worlds.new("WarmWhiteEnvironment")
    scene.world = world
    world.use_nodes = True
    background = world.node_tree.nodes.get("Background")
    background.inputs["Color"].default_value = (0.83, 0.86, 0.9, 1)
    background.inputs["Strength"].default_value = 0.42 if model_view else 1.30

    bpy.ops.mesh.primitive_plane_add(size=200, location=(center.x, center.y, lower.z - 0.035))
    ground = bpy.context.object
    ground.name = "SeamlessWarmBackdrop"
    ground.data.materials.append(material("BackdropWarmWhite", (0.79, 0.77, 0.73), 0.82))

    if not model_view:
        ground.hide_render = True
        sky = world.node_tree.nodes.new("ShaderNodeTexEnvironment")
        sky.image = bpy.data.images.load(str(HERE / "../../fourth-floor-milano/model/materials" / "lythwood_terrace_2k.hdr"),check_existing=True)
        tex = world.node_tree.nodes.new("ShaderNodeTexCoord")
        direction = world.node_tree.nodes.new("ShaderNodeMapping")
        direction.inputs['Rotation'].default_value[2] = 1.42
        world.node_tree.links.new(tex.outputs['Generated'],direction.inputs['Vector'])
        world.node_tree.links.new(direction.outputs['Vector'],sky.inputs['Vector'])
        # Retain the original HDR for indirect illumination. Use the neighbourhood
        # drawn by outlook.js on camera rays only (including alpha-blended glass).
        outside=world.node_tree.nodes.new("ShaderNodeTexEnvironment")
        outside.image=bpy.data.images.load(str(HERE / "../../fourth-floor-milano/model/materials" / ("outlook-evening.jpg" if night else "outlook-day.jpg")))
        world.node_tree.links.new(tex.outputs['Generated'],outside.inputs['Vector'])
        ray=world.node_tree.nodes.new("ShaderNodeLightPath")
        view_bg=world.node_tree.nodes.new("ShaderNodeBackground")
        view_bg.inputs["Strength"].default_value=1.28 if night else 5.2
        mix=world.node_tree.nodes.new("ShaderNodeMixShader")
        world.node_tree.links.new(sky.outputs['Color'],background.inputs['Color'])
        world.node_tree.links.new(outside.outputs['Color'],view_bg.inputs['Color'])
        world.node_tree.links.new(ray.outputs['Is Camera Ray'],mix.inputs[0])
        world.node_tree.links.new(background.outputs[0],mix.inputs[1])
        world.node_tree.links.new(view_bg.outputs[0],mix.inputs[2])
        output=next(n for n in world.node_tree.nodes if n.type=='OUTPUT_WORLD')
        world.node_tree.links.new(mix.outputs[0],output.inputs['Surface'])
        background.inputs["Strength"].default_value = 1.9
        # Soft sunlight from the long glazed side of the plan.
        sun = bpy.data.lights.new("Afternoon sun","SUN")
        sun.energy = 4.35
        sun.angle = .061
        sun.color = (1,.956,.88)
        sunlight = bpy.data.objects.new("Afternoon sun",sun)
        scene.collection.objects.link(sunlight)
        sunlight.rotation_euler = Vector((.44,-1,-.55) if args.view in ("bedroom","nw","ne","easel") else (.39,1,-.53) if args.view in ("bay","east") else (-.37,1,-.57)).to_track_quat("-Z","Y").to_euler()
        scene.cycles.sample_clamp_indirect = 5.0
    camera_data = bpy.data.cameras.new("ArchitecturalCamera")
    camera = bpy.data.objects.new("ArchitecturalCamera", camera_data)
    scene.collection.objects.link(camera)
    scene.camera = camera
    camera_data.clip_start = 0.04
    camera_data.clip_end = 300
    camera_data.dof.use_dof = False

    if model_view:
        target = Vector((center.x, center.y, 0.55))
        if args.view == "plan":
            camera.location = target + Vector((0, 0, 45))
            camera.rotation_euler = (0, 0, 0)
        else:
            azimuth = math.radians(12)
            elevation = math.radians(60)
            distance = 45
            camera.location = target + Vector((distance * math.cos(elevation) * math.sin(azimuth), -distance * math.cos(elevation) * math.cos(azimuth), distance * math.sin(elevation)))
            aim(camera, target)
        camera_data.type = "ORTHO"
        camera_data.ortho_scale = 10
        bpy.context.view_layer.update()
        rotation = camera.matrix_world.to_3x3()
        right, up = rotation.col[0], rotation.col[1]
        px = [right.dot(p - target) for p in points]
        py = [up.dot(p - target) for p in points]
        projected_width, projected_height = max(px) - min(px), max(py) - min(py)
        shift = right * ((max(px) + min(px)) / 2) + up * ((max(py) + min(py)) / 2)
        camera.location += shift
        target += shift
        aspect = max(1.2, min(2.0, projected_width / max(projected_height, 0.01)))
        scene.render.resolution_x = args.width
        scene.render.resolution_y = args.height or round(args.width / aspect)
        bpy.context.view_layer.update()
        projection = [world_to_camera_view(scene, camera, p) for p in points]
        xrange = max(p.x for p in projection) - min(p.x for p in projection)
        yrange = max(p.y for p in projection) - min(p.y for p in projection)
        camera_data.ortho_scale *= max(xrange, yrange) * 1.055
        area("LargeSoftbox", (center.x - 10, center.y - 10, 18), center, 4200, 10)
        area("NorthFill", (center.x + 9, center.y + 8, 13), center, 2200, 17, (0.87, 0.92, 1.0))
        area("WarmEdge", (center.x - 10, center.y + 6, 11), center, 1300, 13)
    else:
        def pixel(x, y, h):
            return Vector(((x - 24) / PIXELS_PER_METER, -(y - 23.5) / PIXELS_PER_METER, h))

        # This full-height ceiling is added only to the interior camera scenes.
        footprint = [(0, 0), (5.857, 0), (5.857, -0.009), (17.475, -0.009), (17.475, -0.014), (22.072, -0.014), (22.072, -5.777), (22.063, -5.777), (22.063, -13.563), (20.8582, -13.8812), (18.5594, -13.8812), (18.2412, -13.563), (11.9424, -13.563), (0, -7.4103)]
        mesh = bpy.data.meshes.new("InteriorCeilingMesh")
        mesh.from_pydata([(x, y, 2.8) for x, y in footprint], [], [list(range(len(footprint)))])
        mesh.update()
        ceiling = bpy.data.objects.new("InteriorWhiteCeiling", mesh)
        scene.collection.objects.link(ceiling)
        ceiling.data.materials.append(material("CeilingWhite", (0.88, 0.87, 0.83), 0.85))
        spec = json.loads((HERE / 'layout.json').read_text(encoding='utf8'))
        pos, focus, lens = spec['cameras'][args.view]
        camera.location, target = pixel(*pos), pixel(*focus)
        camera_data.lens = lens
        camera_data.clip_start = .034
        room = {
            'evening':'living','lamp':'living','detail':'living','listening':'east',
            'tea':'east','studio':'east','detailtea':'east','alcove':'east',
            'supper':'kitchen','sink':'kitchen','credenza':'dining',
            'reading':'bay','nightbay':'bay','easel':'nw'
        }.get(args.view,args.view)
        # Window side, room centre, bounce power. Each side uses its existing reveal.
        windows = {
          'living':[(349,512,1.92),(366,374,1),280],
          'east':[(746,655,1.92),(758,510,1),358],
          'sw':[(180,449,1.92),(170,349,.87),202],
          'nw':[(147,48,1.87),(136,146,.8),176],
          'bedroom':[(360,51,1.9),(344,115,.76),190],
          'ne':[(990,54,1.97),(1004,145,.97),205],
          'bay':[(982,679,1.95),(996,532,.94),260],
          'bathroom':[(1084,368,1.96),(1019,372,.96),71],
          'laundry':[(398,546,1.79),(455,556,.86),153],
          'kitchen':[(539,609,1.94),(549,557,.98),155],
          'dining':[(634,371,2.09),(550,409,.96),193],
          'entry':[(711,292,1.91),(804,262,1),115]
        }
        side, middle, power = windows[room]
        w = 1.32 if room=='bathroom' else 2.23 if room in ('entry','kitchen','laundry') else 2.95
        area("Light through opening",pixel(*side),pixel(*middle),power*(.077 if night else .88),w,(.55,.69,1.) if night else (1,.947,.85))
        mx,mz,_=middle
        area("Soft ceiling",pixel(mx,mz,2.67),pixel(mx,mz,.35), (21 if room=='bathroom' else 54 if night else 35)*(0.26 if night else 1),w,(1.,.786,.57) if night else (1,.968,.91))
        if room in ('east','dining','living','entry','bay','bedroom'):
            area("Reflected light",pixel(pos[0],pos[1],2.4),target,10 if night else 29,2.1,(1.,.89,.76))
        if night:
            sun.energy = .033
            background.inputs['Strength'].default_value=.09
            scene.view_settings.exposure=-.29
        if room=='living':
            area("Marble mantel",pixel(313,356,2.29),pixel(267,337,1.38),10 if night else 6,1.3,(1,.86,.66))
            if night:
                for z in (293.55, 387.15):
                    area("Sconce wash", pixel(275,z,1.75),pixel(266,z,1.88),1.2,.29,(1,.68,.39))
        for zh,en,x,z,h,strength,reach,*source in spec['lamps']:
            if h>2.6 or ((x-mx)**2+(z-mz)**2)**.5>188: continue
            if not night and room not in ('entry','kitchen','bathroom','dining'): continue
            offset=h-source[0] if source else (.28 if h>=1.5 else .135)
            area(en,pixel(x,z,h-offset),pixel(x,z,.04),strength*(28 if night else 8),.38,(1,.717,.434))
        if night:
            for key,x,z,h in [('West',429,441,1.37),('East',831,591,1.27),('Suite',1052,650,.86)]:
                if (x-mx)**2+(z-mz)**2<145**2:
                    area(key+' paper bounce',pixel(x,z,h),pixel(x+8,z-9,.12),3.2,.32,(1,.66,.38))
        camera_data.dof.use_dof = True
        camera_data.dof.focus_distance = (target - camera.location).length * .94
        camera_data.dof.aperture_fstop = 6.3 if args.view in ("detail", "detailtea", "studio") else 5.6
        if args.view in ("detail", "detailtea", "studio"):
            camera_data.dof.focus_distance = (target - camera.location).length
        camera_data.type = "PERSP"
        camera_data.sensor_width = 36
        # Keep the verticals parallel in the room surveys. Frame down by
        # shifting the film gate instead of leaning the camera at the floor.
        if args.view in ("living", "evening", "east", "listening", "dining", "entry",
                         "kitchen", "supper", "bay", "nightbay", "bedroom", "sw",
                         "nw", "ne", "laundry", "bathroom"):
            direction = target - camera.location
            camera_data.shift_y = direction.z * camera_data.lens / (36 * direction.xy.length)
            aim(camera, Vector((target.x, target.y, camera.location.z)))
        else:
            aim(camera, target)
        scene.render.resolution_x = args.width
        scene.render.resolution_y = args.height or round(args.width / 1.5)
        bpy.context.view_layer.update()
        direction = (target - camera.location).normalized()
        hit, location, normal, index, obj, matrix = scene.ray_cast(bpy.context.evaluated_depsgraph_get(), camera.location, direction, distance=0.4)
        if hit:
            print(f"CAMERA_CLEARANCE_WARNING: {obj.name} is {(location-camera.location).length:.3f} m from the camera")

    bpy.context.view_layer.update()
    output = args.output or PROJECT / "renders" / f"{args.view}.png"
    output = output.resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    scene.render.filepath = str(output)
    if args.save_blend:
        args.save_blend.parent.mkdir(parents=True, exist_ok=True)
        # Keep the authored hierarchy and all texture data in a single portable file.
        for item in imported:
            if item.hide_render:
                item.hide_set(True)
        for name in ("Floor", "WallsLow", "WallsUpper", "DoorsLow", "DoorsUpper", "WindowsLow", "WindowsUpper", "HighLights", "Bedroom01", "Bedroom02", "Bedroom03", "Bedroom04", "Bedroom05", "Bath01", "Bath02", "Bath03", "Bath04", "Bath05", "Kitchen", "Entry", "TeaRoom", "WestLounge", "EastLounge", "Dining", "Laundry", "ExternalBasins"):
            obj = bpy.data.objects.get(name)
            if obj is None:
                continue
            collection = bpy.data.collections.new(name)
            scene.collection.children.link(collection)
            parts = [obj, *obj.children_recursive]
            for part in parts:
                for old in list(part.users_collection):
                    old.objects.unlink(part)
                collection.objects.link(part)
                part.hide_render = part.name.startswith("BounceProxy")
                part.hide_set(part.hide_render)
            if name in HIDDEN_IN_MODEL_VIEWS and model_view:
                collection.hide_render = True
                collection.hide_viewport = True
        bpy.ops.file.pack_all()
        for image in bpy.data.images:
            if image.packed_file and image.filepath:
                image.filepath_raw = "//materials/" + Path(image.filepath).name
        for area3d in (a for screen in bpy.data.screens for a in screen.areas if a.type == 'VIEW_3D'):
            space = area3d.spaces.active
            space.region_3d.view_perspective = 'CAMERA'
            space.region_3d.view_camera_zoom = 9
            space.overlay.show_overlays = False
            space.shading.type = 'SOLID'
            space.shading.color_type = 'MATERIAL'
            space.shading.show_cavity = True
        bpy.ops.object.select_all(action='DESELECT')
        scene.render.filepath = f"//{args.view}.png"
        bpy.ops.wm.save_as_mainfile(filepath=str(args.save_blend.resolve()), compress=True)
        if args.save_only:
            return
        scene.render.filepath = str(output)
    metadata = {"model": str(path), "view": args.view, "resolution": [scene.render.resolution_x, scene.render.resolution_y], "samples": args.samples, "hidden_object_count": len(set(hidden)), "bounds_m": [list(lower), list(upper)], "camera": list(camera.location), "output": str(output)}
    print("RENDER_CONFIGURATION " + json.dumps(metadata))
    bpy.ops.render.render(write_still=True)
    print("RENDER_COMPLETE " + str(output))


if __name__ == "__main__":
    run()
