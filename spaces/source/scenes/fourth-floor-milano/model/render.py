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
    parser.add_argument("--view", choices=("overview", "plan", "living", "dining", "bedroom", "tea", "kitchen", "prep", "sink", "supper", "easel", "vanity", "nightbay", "bathroom", "east", "bay", "sw", "nw", "ne", "detail", "laundry", "pantry", "chair", "evening", "records", "reading", "cinema", "stereo", "studio", "listening", "lamp", "credenza", "entry"), default="overview")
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
    cache = os.environ.get("MILANO_IMPORT_CACHE")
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
        elif "brass" in name or "bronze" in name:
            socket(node, "Metallic", .84)
            socket(node, "Roughness", .4)
            socket(node, "Anisotropic IOR Level", .32)
        elif name == "celadon":
            socket(node, "Roughness", .33)
            socket(node, "Coat Weight", .12)
        elif any(k in name for k in ("chrome", "steel")):
            socket(node, "Metallic", 0.9)
            socket(node, "Roughness", 0.2)
        elif name == "cove":
            socket(node, "Emission Color", (1.0, .72, .42, 1))
            socket(node, "Emission Strength", 2.05 if night else 0.0)
        elif name == "light":
            socket(node, "Emission Color", (1.0, 0.82, 0.6, 1))
            socket(node, "Emission Strength", .53 if night else .035)
        elif any(k in name for k in ("wall", "linen", "rug", "cream")):
            socket(node, "Roughness", 0.72)
        elif any(k in name for k in ("wood", "tile", "ceramic")):
            socket(node, "Roughness", .78 if name=="wettiles" else .50 if name=="tiles" else .32 if name=="ceramic" else .48)

    for m in bpy.data.materials:
        pbr = principled(m)
        if not pbr:
            continue
        name = m.name.lower().split(".")[0]
        if name in {"wall", "marble", "tiles", "wettiles", "ceramic", "rug", "sofa", "taupe", "fabric", "pine", "olive", "oat", "linen", "slate", "honey", "white", "cream", "curtain", "sage", "wood", "wooddark", "woodlight", "woodpanel", "woodtop", "darkrug"}:
            nodes, links = m.node_tree.nodes, m.node_tree.links
            uv = nodes.new("ShaderNodeTexCoord")
            weave = name in {"darkrug","rug","sofa","taupe","fabric","pine","olive","oat","linen","curtain","sage","slate","honey"}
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
                socket(pbr,"Roughness",.41)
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
        if args.view in ("bathroom","entry"):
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
        sky.image = bpy.data.images.load(str(HERE / "materials" / "lythwood_terrace_2k.hdr"),check_existing=True)
        tex = world.node_tree.nodes.new("ShaderNodeTexCoord")
        direction = world.node_tree.nodes.new("ShaderNodeMapping")
        direction.inputs['Rotation'].default_value[2] = 1.42
        world.node_tree.links.new(tex.outputs['Generated'],direction.inputs['Vector'])
        world.node_tree.links.new(direction.outputs['Vector'],sky.inputs['Vector'])
        # Retain the original HDR for indirect illumination. Use the neighbourhood
        # drawn by outlook.js on camera rays only (including alpha-blended glass).
        outside=world.node_tree.nodes.new("ShaderNodeTexEnvironment")
        outside.image=bpy.data.images.load(str(HERE / "materials" / ("outlook-evening.jpg" if night else "outlook-day.jpg")))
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
        sun.energy = 2.65
        sun.angle = .115
        sun.color = (1,.956,.88)
        sunlight = bpy.data.objects.new("Afternoon sun",sun)
        scene.collection.objects.link(sunlight)
        sunlight.rotation_euler = Vector((.44,-1,-.55) if args.view in ("bedroom","nw","ne") else (.39,1,-.53) if args.view in ("bay","east") else (-.37,1,-.57)).to_track_quat("-Z","Y").to_euler()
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
        if args.view == "evening":
            camera.location = pixel(455, 302, 1.5)
            target = pixel(326, 388, 1)
            camera_data.lens = 17.4
            sun.energy = .08
            background.inputs["Strength"].default_value = .19
            area("Diffuse skylight",pixel(345,514,1.95),pixel(310,355,.75),26,3.2,(.78,.86,1))
            area("Ceiling rail",pixel(345,365,2.62),pixel(345,365,.75),17,1.55,(1,.78,.52))
            # Recessed vertical source. The former square emitter intersected
            # the plaster cheeks and left a bright horizontal line on the wall.
            for dz in (-1,1):
                strip=area("Sconce reveal",pixel(275.65,343+dz*.75,1.56),pixel(274.5,343+dz*9,1.56),2.85,.019,(1,.71,.43),"RECTANGLE")
                strip.data.size_y=1.80
            area("Arc shade",pixel(335,439,1.53),pixel(329,418,.44),12,.46,(1,.685,.39))
            area("Dining bounce",pixel(440,330,2.3),pixel(302,381,.95),23,2.5,(1,.84,.67))
            scene.view_settings.exposure=-.20
        elif args.view == "living":
            camera.location = pixel(468, 254, 1.53)
            target = pixel(336, 380, 1)
            camera_data.lens = 19
            area("LivingCeilingSoftbox", pixel(370, 350, 2.71), pixel(330, 370, 0.3), 54, 3.5)
            area("LivingWindowDaylight", pixel(345, 514, 1.9), pixel(310, 355, 1.1), 330, 3.2, (1.0, 0.93, 0.81))
            area("LivingGentleFill", pixel(457, 304, 2.3), pixel(301, 370, 1.0), 45, 2.8)
        elif args.view == "dining":
            camera.location = pixel(697, 356, 1.52)
            target = pixel(543, 412, 1)
            camera_data.lens = 20.2
            area("Dining cluster",pixel(535.5,417,1.62),pixel(535.5,417,.78),18,1,(1,.85,.68))
            area("DiningCeilingSoftbox", pixel(544, 417, 2.72), pixel(544, 417, 0.4), 100, 2.8)
            area("DiningDaylight", pixel(643, 360, 2.2), pixel(528, 424, 0.8), 190, 3.1, (1.0, 0.94, 0.84))
            area("DiningGentleFill", pixel(569, 478, 2.35), pixel(540, 370, 1.2), 56, 2.5)
        else:
            sys.path.insert(0, str(HERE))
            from rooms import configure
            target = configure(args.view, camera, camera_data, pixel, aim, area)
        if not night:
            for light in bpy.data.lights:
                if light.type == "AREA" and light.energy >= 24:
                    light.color = tuple(v+(1.-v)*.43 for v in light.color)
        if args.view in ("supper","nightbay"):
            sun.energy = .035
            background.inputs["Strength"].default_value = .072
            scene.view_settings.exposure = -.36
        if args.view == "listening":
            sun.energy = .04
            background.inputs["Strength"].default_value = .098
            scene.view_settings.exposure = -.36
            for name,watts in {"Window key":21, "Ceiling bounce":17, "North fill":9, "Music nook":14, "Reading lamp":8}.items():
                bpy.data.lights[name].energy = watts
            bpy.data.lights["Window key"].color = (.65,.79,1.)
            bpy.data.lights["Ceiling bounce"].color = (1.,.8,.6)
            for j, (z, h, length, power) in enumerate(((505,58.19,88,8.5),)):
                strip=area(f"Library shelf {j}",pixel(641.65,z,(h-.43)/48.775),pixel(648,z,(h-19)/48.775),power*.54,.04,(1.,.73,.46),"RECTANGLE")
                strip.data.size=length/48.775
                strip.data.size_y=.041
            area("Tea pendant",pixel(747,607,1.64),pixel(747,607,.77),7,.35,(1.,.77,.47))
        camera_data.dof.use_dof = True
        camera_data.dof.focus_distance = (target - camera.location).length * .94
        camera_data.dof.aperture_fstop = 2.2 if args.view == "detail" else 5.6
        if args.view == "detail":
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
