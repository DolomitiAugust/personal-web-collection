"""Shared Cycles daylight and local fixture rig. Plan XY is in millimetres."""
import json
import math
from mathutils import Vector


# Direct strength, solar disc angular diameter, shade colour.
FINISH = {
    "A": (2.85, .053, (1., .732, .47)),
    "B": (2.74, .068, (1., .785, .55)),
    "C": (2.48, .087, (1., .702, .42)),
    "D": (4.05, .060, (1., .768, .51)),
    "E": (4.01, .064, (1., .697, .426)),
}
# Keep the sun stationary between room shots. Use the south glazing for afternoon shadows.
def daylight(scene, root, edition, view, night, sun, sunlight, aim, area):
    energy, diameter, warm = FINISH[edition]
    sun.energy = 0 if night else energy
    sun.angle = diameter
    sun.color = (1., .926, .822)
    sunlight.rotation_euler = Vector((.31, 1., -.56)).to_track_quat("-Z", "Y").to_euler()
    openings = {
        "diagonal_living": ("living", "lamp", "detail", "evening", "cinema", "laundry"),
        "south_living": ("east", "studio", "tea", "detailtea", "listening", "chair",
                         "records", "stereo", "alcove"),
        "diagonal_kitchen": ("supper", "prep", "kitchen", "sink", "pantry"),
        "upper_bed2": ("nw",), "left_bed2": ("easel",), "upper_bed3": ("bedroom",),
        "upper_east": ("ne", "vanity"), "bay_center": ("bay", "reading", "nightbay"),
        "diagonal_bed1": ("sw",), "east_bath_2": ("bathroom",),
    }
    opening = next((k for k, views in openings.items() if view in views), None)
    keys = {"Light through opening", "LivingWindowDaylight", "Diffuse skylight", "Window",
            "BedroomWindowKey", "North daylight", "Easel sidelight", "Bay dusk",
            "ReadingDaylight", "Window key", "LaundryFacade", "SouthwestWindow",
            "NorthwestWindow", "NortheastWindow", "BayWindowKey", "BathWindowKey",
            "TeaWindowKey", "KitchenWindowKey"}
    for obj in list(scene.objects):
        if obj.type != "LIGHT" or obj.data.type != "AREA":
            continue
        lamp = obj.data
        if lamp.name not in keys or not opening:
            # A dimmer ceiling return lets reflected light trace the wall relief.
            if lamp.energy >= 20 and any(k in lamp.name.lower() for k in ("fill", "ceiling", "bounce")):
                lamp.energy *= .91
            if lamp.name in {"Warm pleated shade", "Arc shade", "Reading lamp", "Tea pendant",
                             "Pendant light", "Hood downlight", "Board light", "Dining cluster"}:
                lamp.spread = math.radians(122)
                lamp.color = warm
            continue
        windows = json.loads((root / "plan.json").read_text(encoding="utf8"))["windows"]
        x, y, xx, yy = next(w["centerline"] for w in windows if w["id"] == opening)
        sill = .53 if opening == "bay_center" else 1.35 if "bath" in opening else .9
        width = math.hypot(xx - x, yy - y) / 1000
        normal = Vector((yy-y, xx-x, 0)).normalized()
        inward = (0,-1,0) if opening.startswith("upper") else (-1,0,0) if "bath" in opening else (
            (1,0,0) if opening == "left_bed2" else (0,1,0))
        if normal.dot(Vector(inward)) < 0:
            normal.negate()
        centre = Vector(((x+xx)/2000, -(y+yy)/2000, (sill+2.39)/2))
        # Just beyond the outside reveal, so jambs, rails and blinds mask the source.
        obj.location = centre - normal * .19
        aim(obj, centre)
        lamp.shape = "RECTANGLE"
        lamp.size, lamp.size_y = width*.96, (2.39-sill)*.96
        lamp.color = (.53,.70,1.) if night else (.91,.956,1.)
        lamp.energy *= 1.08
        # Reading rooms have two real windows. Split rather than double the power.
        if opening in ("upper_bed2", "left_bed2"):
            other = "left_bed2" if opening == "upper_bed2" else "upper_bed2"
            a,b,c,d = next(w["centerline"] for w in windows if w["id"] == other)
            midpoint = Vector(((a+c)/2000, -(b+d)/2000, 1.645))
            axis = Vector((1,0,0) if other == "left_bed2" else (0,-1,0))
            cross = area("Reading room side window", midpoint-axis*.19, midpoint,
                         lamp.energy*.23, 1.44, lamp.color[:], "RECTANGLE")
            cross.data.size_y = 1.43
            lamp.energy *= .77


def fixtures(edition, room, records, centre, night, pixel, area):
    warm = FINISH[edition][2]
    mx, mz = centre
    for _, name, x, z, h, strength, reach, *extra in records:
        distance = math.hypot(x-mx, z-mz)
        if h > 2.6 or distance > 188:
            continue
        if not night and room not in ("entry", "kitchen", "bathroom", "dining"):
            continue
        title = name.lower()
        task = any(w in title for w in ("hob", "hood", "cooktop", "prep", "baking", "laundry", "basin", "vanity", "shower"))
        hanging = any(w in title for w in ("pendant", "chandelier", "paper lantern"))
        # Eighth column is absolute emitting height below the shade, not an offset.
        source = extra[0] if extra else h - (.26 if hanging else .09 if task else min(.135, h*.19))
        watts = strength * (27 if night else 7.5)
        colour = (1.,.824,.625) if task else warm
        diameter = max(.14, min(.49, reach*.181))
        target_h = .84 if task and "shower" not in title else .64 if hanging else .04
        down = area(name, pixel(x,z,source), pixel(x,z,min(source-.08,target_h)),
                    watts, diameter, colour)
        down.data.spread = math.radians(116 if task else 136 if hanging else 150)
        if task and "shower" not in title:
            down.data.shape = "RECTANGLE"
            down.data.size_y = .095
        if night and not task and h < 2.28:
            # Light escaping the back of the shade falls on the nearest wall.
            dx, dz = (x-mx)/max(1,distance), (z-mz)/max(1,distance)
            offset = 6.5 if hanging else 4.6
            area(name+" · shade return", pixel(x+dx*offset,z+dz*offset,h),
                 pixel(x+dx*21,z+dz*21,min(2.76,h+.37)),
                 watts*(.105 if hanging else .17), min(.34,diameter), warm)
