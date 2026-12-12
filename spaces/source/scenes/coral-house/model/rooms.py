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
    elif view == "detail":
        camera.location = pixel(408, 335, .87)
        target = pixel(341, 364, .58)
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
    elif view == "east":
        camera.location = pixel(681, 425, 1.42)
        target = pixel(850, 513, .99)
        camera_data.lens = 23.5
        area("EastWindowKey", pixel(790, 687, 1.9), pixel(850, 510, .72), 330, 3.1, (1.0,.94,.88))
        area("EastCeilingFill",pixel(805, 465, 2.74),pixel(861,480,.86),66,3.0)
        area("EastAisleFill",pixel(700, 425, 2.40),pixel(824,510,.70),74,3.0)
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
        camera.location = pixel(580, 517, 1.43)
        target = pixel(535, 606, 0.95)
        camera_data.lens = 22.5
        area("KitchenWindowKey", pixel(548, 652, 1.95), pixel(540, 577, 0.9), 210, 2.0, (1.0, 0.94, 0.86))
        area("KitchenCeilingFill", pixel(551, 567, 2.7), pixel(535, 604, 0.75), 38, 2.1, (1.0, 0.97, 0.93))
    else:
        raise ValueError(f"Unknown interior view: {view}")

    aim(camera, target)
    return target
