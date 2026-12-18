"""Cycles finish layers for the five interiors. Keep imported glTF maps intact."""
from __future__ import annotations

# The exporter creates "-solid" variants for books, plants and ceramics that
# share upholstery colours. Use exact names to leave those variants alone.
CLOTH = {"sofa", "taupe", "fabric", "pine", "olive", "oat", "linen", "slate",
         "honey", "curtain", "sage", "cushion", "mustard cloth", "saddle thread",
         "tea stained cotton trim", "warm flax pleats", "soot wool", "umber welt",
         "silk", "damask", "velvet", "wine", "powder", "stripe", "floral", "rose"}
WOOD = {"wood", "woodpanel", "woodtop", "wooddark", "woodlight", "cedar",
        "bamboo", "walnut", "ebony"}
CANE = {"cane", "woven natural cane", "honey cane spline", "split cane", "cane binding"}
SATIN = {"satin nickel", "champagne satin", "aluminium", "satin bronze", "brushed bronze"}
# Roughness, finish weight, finish roughness. These are fallback values only.
TIMBER = {
    "A": (.44, .17, .33),  # sealed walnut
    "B": (.49, .11, .42),  # open-pore oak
    "C": (.64, .04, .53),  # oiled timber
    "D": (.46, .15, .36),  # waxed chestnut
    "E": (.40, .22, .28),  # French polish
}


def socket(node, name, value):
    pin = node.inputs.get(name)
    if pin is not None and not pin.is_linked:
        pin.default_value = value


def relief(material, node, frequency, depth, strength=.14):
    """A light grain only on bare surfaces. Positions are in metres in Cycles."""
    normal = node.inputs["Normal"]
    if normal.is_linked:
        return
    nodes, links = material.node_tree.nodes, material.node_tree.links
    geometry = nodes.new("ShaderNodeNewGeometry")
    texture = nodes.new("ShaderNodeTexNoise")
    bump = nodes.new("ShaderNodeBump")
    for n, offset in ((geometry, 690), (texture, 455), (bump, 220)):
        n.location = (node.location.x - offset, node.location.y - 720)
    texture.inputs["Scale"].default_value = frequency
    texture.inputs["Detail"].default_value = 2
    texture.inputs["Roughness"].default_value = .57
    bump.inputs["Distance"].default_value = depth
    bump.inputs["Strength"].default_value = strength
    links.new(geometry.outputs["Position"], texture.inputs["Vector"])
    links.new(texture.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], normal)


def apply_finishes(materials, principled, edition, night):
    for material in materials:
        node = principled(material)
        if node is None:
            continue
        name = material.name.lower().split(".")[0]

        def set_pin(key, value):
            socket(node, key, value)

        def coat(roughness, weight, polish, ior=1.47):
            set_pin("Roughness", roughness)
            set_pin("Coat Weight", weight)
            set_pin("Coat Roughness", polish)
            set_pin("Coat IOR", ior)

        def metal(amount, roughness, brushed):
            set_pin("Metallic", amount)
            set_pin("Roughness", roughness)
            # Blender 4.4 exposes the Principled socket as "Anisotropic".
            set_pin("Anisotropic" if "Anisotropic" in node.inputs else
                    "Anisotropic IOR Level", brushed)

        def nap(weight, softness, roughness):
            set_pin("Sheen Weight", weight)
            set_pin("Sheen Roughness", softness)
            set_pin("Roughness", roughness)

        # Keep the original daylight and evening lighting on lamp materials.
        if name == "milk glass":
            set_pin("Emission Color", (1.0, .66, .35, 1))
            set_pin("Emission Strength", .42 if night else .045)
        elif name == "buffet concealed glow":
            set_pin("Emission Strength", 1.4 if night else .08)
        elif name == "warm flax pleats" or (name == "linen" and
                node.inputs["Emission Strength"].default_value > 0):
            set_pin("Emission Strength", .22 if night else .025)
        elif name == "cove":
            set_pin("Emission Color", (1.0, .72, .42, 1))
            set_pin("Emission Strength", 2.05 if night else 0.0)
        elif name == "light":
            set_pin("Emission Color", (1.0, .82, .6, 1))
            set_pin("Emission Strength", (2.34 if night else .14) if edition in "CDE"
                    else (.53 if night else .035))

        if name == "reeded":
            set_pin("Transmission Weight", .94)
            set_pin("Roughness", .099)
            set_pin("IOR", 1.46)
            set_pin("Alpha", .72)
        elif name in {"glass", "amber oil glass"}:
            set_pin("Transmission Weight", 0.)
            set_pin("Roughness", .09)
            set_pin("IOR", 1.45)
            set_pin("Alpha", .14)
        elif name == "mirror":
            metal(1., .025, 0.)
        elif name in SATIN:
            metal(.84, .37, .38)
        elif name in {"chrome", "steel"}:
            metal(.92, .19, .09 if name == "chrome" else .28)
        elif name in {"gilt", "brass", "copper", "bronze", "aged brass"}:
            patina = name in {"aged brass", "bronze"}
            metal(.83 if patina else .88, .43 if patina else .34,
                  .13 if name == "gilt" else .24)
        elif name in WOOD:
            if name == "ebony":
                coat(.31, .38, .17)
            elif name == "cedar":
                coat(.68, .025, .56)
            else:
                rough, weight, polish = TIMBER[edition]
                coat(rough + (.055 if name == "woodpanel" else 0), weight, polish)
            relief(material, node, 184, .00035)
        elif name in {"lacquer", "ochre lamp lacquer", "blue slate lacquer",
                      "blued enamel", "parchment enamel", "bottle green enamel"}:
            coat(.27, .36, .16, 1.51)
        elif name in {"celadon", "celadonrim", "jian", "porcelain", "ceramic"}:
            if edition == "D" and name in {"celadon", "celadonrim", "jian"}:
                coat(.25, .38, .16 if name != "jian" else .22, 1.51)
            else:
                coat(.32, .21 if name == "porcelain" else .15, .22)
            relief(material, node, 270, .00015, .09)
        elif name in {"saddle", "saddle straps", "bookleather", "leather binding"}:
            coat(.49, .085, .39)
            set_pin("Sheen Weight", .085)
            relief(material, node, 320, .00046)
        elif name in {"rug", "darkrug", "aubusson"}:
            nap(.24, .79, .86)
            relief(material, node, 209, .0018, .29)
        elif name in CLOTH:
            if edition == "E" and name in {"velvet", "wine", "powder", "curtain"}:
                nap(.41 if name == "velvet" else .30, .57, .78)
            elif edition == "D" and name in {"silk", "damask"}:
                nap(.26, .46, .64)
            elif edition == "B" and name in {"soot wool", "sofa", "cushion", "umber welt"}:
                nap(.27, .72, .83)
            elif edition == "C":
                nap(.13, .82, .87)
            else:
                nap(.19, .73, .83)
            relief(material, node, 380, .00087, .21)
        elif name in CANE or name in {"tatami", "straw", "paper", "shoji"}:
            if name in CANE:
                coat(.59, .09, .41)
            else:
                set_pin("Roughness", .84)
            relief(material, node, 242, .00067 if name == "tatami" else .00034)
        elif name in {"wall", "tiles", "wettiles", "earth", "river", "clay",
                      "marble", "shellstone", "blackstone", "honed charcoal basalt"}:
            if name == "marble":
                coat(.47 if edition == "B" else .39, .09, .33)
            elif name in {"shellstone", "blackstone"}:
                coat(.31, .18, .24)
            elif name == "tiles":
                set_pin("Roughness", .70 if edition == "A" else .50)
            elif name in {"wall", "wettiles"}:
                set_pin("Roughness", .91 if name == "wall" else .78)
            relief(material, node, 225, .00062 if name in {"clay", "earth"} else .00038)
