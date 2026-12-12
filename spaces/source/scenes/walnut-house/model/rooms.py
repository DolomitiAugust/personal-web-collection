"""Additional seated-height interior cameras for the shared house model."""


def configure(view, camera, camera_data, pixel, aim, area):
    camera_data.type = "PERSP"
    camera_data.sensor_width = 36
    camera_data.clip_start = 0.045
    camera_data.dof.use_dof = False

    if view == "bedroom":
        camera.location = pixel(413, 158, 1.39)
        target = pixel(318, 113, 0.99)
        camera_data.lens = 23.5
        area("BedroomWindowKey", pixel(366, 22, 1.95), pixel(325, 123, 0.72), 230, 2.4, (1.0, 0.94, 0.86))
        area("BedroomCeilingFill", pixel(400, 125, 2.7), pixel(327, 119, 0.65), 32, 2.5, (1.0, 0.97, 0.92))
    elif view == "reading":
        camera.location = pixel(977, 538, 1.23)
        target = pixel(995, 638, .96)
        camera_data.lens = 24
        area("ReadingDaylight",pixel(999,707,1.95),pixel(991,621,.88),234,2.65,(1,.96,.89))
        area("ReadingBounce",pixel(954,559,2.4),pixel(999,629,.74),48,2.25)
    elif view in ("east","studio","chair","records","stereo","listening"):
        shots = {
            "east": ((865,478,1.42), (683,517,1.02), 21.8),
            "listening": ((834,584,1.345), (691,518,1.035), 21.1),
            "studio": ((660,394,1.34), (780,526,1.0), 24),
            "chair": ((694,491,1.04), (773,535,.67), 38),
            "records": ((710,536,.99), (642,505,.796), 28),
            "stereo": ((866,365,1.55), (710,527,1.03), 23.1),
        }
        position,focus,camera_data.lens = shots[view]
        camera.location,target = pixel(*position),pixel(*focus)
        area("Window key",pixel(767,688,1.91),pixel(702,514,.8),358,3.4,(1,.956,.88))
        area("Ceiling bounce",pixel(740,489,2.63),pixel(687,519,.76),77,3.1)
        area("North fill",pixel(695,389,2.37),pixel(704,519,.85),102,2.8,(1,.947,.89))
        area("Music nook",pixel(759,501,1.68),pixel(637,515,1.21),58,2.55)
        area("Reading lamp",pixel(773.62,447.39,1.284),pixel(763,480,.58),4,.21,(1,.74,.46))
    elif view == "cinema":
        camera.location=pixel(313,428,1.09)
        target=pixel(456,388,1.015)
        camera_data.lens=23.75
        area("Window",pixel(345,514,1.88),pixel(411,391,1),245,3.4)
        area("Bounce",pixel(373,355,2.51),pixel(392,412,.64),47,2.7)
        area("Wall fill",pixel(375,289,2.23),pixel(449,422,1.08),58,2.6)
    elif view == "laundry":
        camera.location = pixel(365, 487, 1.28)
        target = pixel(460, 565, .92)
        camera_data.lens = 22.6
        area("LaundryFacade",pixel(377,574,1.8),pixel(464,557,.96),195,2.8,(1,.97,.92))
        area("LaundryFill",pixel(412,488,2.54),pixel(456,553,.78),44,2.0)
    elif view == "pantry":
        camera.location=pixel(525,579,1.39)
        target=pixel(603,550,1.09)
        camera_data.lens=20
        area("Window",pixel(548,652,1.95),pixel(585,535,.74),190,2.1,(1,.95,.86))
        area("Ceiling",pixel(547,551,2.58),pixel(600,542,.83),58,2.4)
    elif view == "detail":
        camera.location = pixel(426, 316, .9)
        target = pixel(357, 348, .53)
        camera_data.lens = 43
        area("Window", pixel(345, 514, 1.9), pixel(310, 355, 1.1), 330, 3.2, (1.0, 0.93, 0.81))
        area("Ceiling", pixel(370, 350, 2.71), pixel(330, 370, 0.3), 54, 3.5)
        area("Bounce", pixel(457, 304, 2.3), pixel(301, 370, 1.0), 45, 2.8)
    elif view == "sw":
        camera.location = pixel(125, 307, 1.4)
        target = pixel(226, 382, .93)
        camera_data.lens = 22.5
        area("SouthwestWindow",pixel(178, 468, 1.95),pixel(198,359,.67),235,2.6,(1.0,.95,.88))
        area("SouthwestFill",pixel(169,355,2.68),pixel(231,380,.87),46,2.5)
    elif view == "nw":
        camera.location = pixel(203, 62, 1.4)
        target = pixel(109, 163, .96)
        camera_data.lens = 23
        area("NorthwestWindow", pixel(155, 20, 1.80), pixel(110, 152, .78), 190, 2.3,(1,.97,.9))
        area("NorthwestFill",pixel(175,118,2.68),pixel(110,151,.84),35,2.45)
    elif view == "ne":
        camera.location = pixel(944, 168, 1.44)
        target = pixel(1038, 112, .98)
        camera_data.lens = 22
        area("NortheastWindow",pixel(995, 19, 1.83),pixel(1010, 138, .77),232,2.31,(1,.97,.9))
        area("NortheastFill",pixel(984,121,2.68),pixel(1040,140,.83),52,2.45)
    elif view == "bay":
        camera.location = pixel(928, 597, 1.45)
        target = pixel(1031, 515, .96)
        camera_data.lens = 25
        area("BayWindowKey", pixel(986, 708, 1.85), pixel(1042, 522, .72), 275, 2.65, (1.0,.94,.88))
        area("BayCeilingFill",pixel(990, 498, 2.74),pixel(1031,500,.77),48,2.4)
    elif view == "bathroom":
        camera.location = pixel(996, 407, 1.29)
        target = pixel(1017, 340, 1.15)
        camera_data.lens = 15.5
        area("BathWindowKey", pixel(1102, 367, 1.88), pixel(996, 346, 0.89), 85, 1.05, (1.0, 0.96, 0.91))
        area("BathCeilingFill", pixel(1017, 377, 2.68), pixel(1001, 341, 0.78), 34, 1.38, (1.0, 0.96, 0.90))
    elif view == "tea":
        camera.location = pixel(700, 586, 1.28)
        target = pixel(790, 636, 0.74)
        camera_data.lens = 25
        area("TeaWindowKey", pixel(755, 688, 1.95), pixel(787, 626, 0.65), 230, 3.4, (1.0, 0.94, 0.85))
        area("TeaCeilingFill", pixel(772, 611, 2.7), pixel(782, 634, 0.65), 28, 2.5, (1.0, 0.97, 0.93))
    elif view == "kitchen":
        camera.location = pixel(573, 511, 1.32)
        target = pixel(529, 600, 0.77)
        camera_data.lens = 20
        area("KitchenWindowKey", pixel(548, 652, 1.95), pixel(540, 577, 0.9), 210, 2.0, (1.0, 0.94, 0.86))
        area("KitchenCeilingFill", pixel(551, 567, 2.7), pixel(535, 604, 0.75), 38, 2.1, (1.0, 0.97, 0.93))
    else:
        raise ValueError(f"Unknown interior view: {view}")

    aim(camera, target)
    return target
