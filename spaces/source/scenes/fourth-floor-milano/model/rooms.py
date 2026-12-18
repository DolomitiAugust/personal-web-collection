"""Additional seated-height interior cameras for the shared house model."""


def configure(view, camera, camera_data, pixel, aim, area):
    camera_data.type = "PERSP"
    camera_data.sensor_width = 36
    camera_data.clip_start = 0.045
    camera_data.dof.use_dof = False

    if view == "entry":
        camera.location = pixel(781, 181, 1.52)
        target = pixel(806, 296, 1.04)
        camera_data.lens = 17.6
        area("Hall bounce",pixel(788,246,2.62),pixel(797,300,.68),58,2.2,(1,.93,.83))
        area("Light from double doors",pixel(695,290,1.9),pixel(823,298,1.28),95,1.85,(1,.96,.90))
        edge=area("Recessed seat light",pixel(778,305,2.31),pixel(777,310,1.02),8,.035,(1.,.75,.47),"RECTANGLE")
        edge.data.size_y=1.03
    elif view == "bedroom":
        camera.location = pixel(417, 164, 1.51)
        target = pixel(326, 108, 0.96)
        camera_data.lens = 17.1
        area("Bookcase sconce",pixel(285.5,150,.958),pixel(300,137,.565),.56,.15,(1,.77,.48))
        area("Bookshelf strip",pixel(271.2,70.1,.827),pixel(281,70,.51),.12,.30,(1,.79,.55))
        area("BedroomWindowKey", pixel(366, 22, 1.95), pixel(325, 123, 0.72), 230, 2.4, (1.0, 0.94, 0.86))
        area("BedroomCeilingFill", pixel(400, 125, 2.7), pixel(327, 119, 0.65), 32, 2.5, (1.0, 0.97, 0.92))
    elif view == "vanity":
        camera.location = pixel(968,97,1.36)
        target = pixel(922,47,1.11)
        camera_data.lens = 29
        area("North daylight",pixel(981,23,1.74),pixel(911,84,.92),148,2,(1,.96,.9))
        area("Reflector",pixel(932,142,2.49),pixel(894,80,.86),38,1.56)
    elif view == "easel":
        camera.location = pixel(104,78,1.29)
        target = pixel(151,47,1.02)
        camera_data.lens = 28
        area("Easel sidelight",pixel(6,132,1.92),pixel(61,193,.94),136,2,(1,.96,.9))
        area("Soft fill",pixel(99,174,2.54),pixel(71,190,1.2),26,1.2)
    elif view == "nightbay":
        camera.location = pixel(928, 549, 1.5)
        target = pixel(1052, 512, 1.02)
        camera_data.lens = 18.4
        area("Bay dusk",pixel(986,707,1.84),pixel(1043,522,.9),24,2.42,(.53,.66,1.0))
        area("Covelight bounce",pixel(1013,523,2.63),pixel(1025,523,.72),11,2.69,(1.,.78,.51))
        band=area("Bed screen",pixel(1079,488,1.16),pixel(1089,488,1.51),6.5,1.42,(1.,.72,.45),"RECTANGLE")
        band.data.size_y=.064
        area("Bedside shelves",pixel(1071,576,.95),pixel(1073,576,.54),2.35,.32,(1.,.74,.44))
        area("Bay reading light",pixel(1032,644,1.1),pixel(1027,654,.65),2.95,.45,(1.,.74,.44))
    elif view == "reading":
        camera.location = pixel(977,538,1.23)
        target = pixel(995,638,.96)
        camera_data.lens = 24
        area("ReadingDaylight",pixel(999,707,1.95),pixel(991,621,.88),234,2.65,(1,.96,.89))
        area("ReadingBounce",pixel(954,559,2.4),pixel(999,629,.74),48,2.25)
    elif view in ("east","studio","chair","records","stereo","listening"):
        shots = {
            "east": ((846,422,1.54), (692,515,1), 17.9),
            "listening": ((826,551,1.54), (691,485,0.99), 17.8),
            "studio": ((652,385,1.34), (771,524,.92), 24),
            "chair": ((691,545,1.14), (784,480,.72), 28),
            "records": ((710,536,.99), (642,505,.796), 28),
            "stereo": ((866,365,1.55), (710,527,1.03), 23.1),
        }
        position,focus,camera_data.lens = shots[view]
        camera.location,target = pixel(*position),pixel(*focus)
        area("Window key",pixel(767,688,1.91),pixel(702,514,.8),358,3.4,(1,.956,.88))
        area("Ceiling bounce",pixel(740,489,2.63),pixel(687,519,.76),77,3.1)
        area("North fill",pixel(695,389,2.37),pixel(704,519,.85),102,2.8,(1,.947,.89))
        area("Music nook",pixel(759,501,1.68),pixel(637,515,1.21),58,2.55)
        area("Reading lamp",pixel(752,451,1.284),pixel(763,480,.58),.75,.21,(1,.74,.46))
    elif view == "credenza":
        camera.location = pixel(594, 416, 1.29)
        target = pixel(550, 322, .59)
        camera_data.lens = 24
        area("Window",pixel(632,390,2.27),pixel(515,327,.55),117,2.54,(1,.94,.85))
        area("Bounce",pixel(503,381,2.69),pixel(557,325,.78),59,2.57)
        area("Soft light",pixel(580,407,1.7),pixel(529,332,.45),25,1.76)
    elif view == "lamp":
        camera.location = pixel(374,305,1.26)
        target = pixel(291,381,1.13)
        camera_data.lens = 23.5
        area("Window",pixel(345,514,1.9),pixel(310,355,1.1),330,3.2,(1,.93,.81))
        area("Bounce",pixel(368,275,2.35),pixel(290,293,.84),56,2.6)
        area("Lamp glow",pixel(335,439,1.53),pixel(328,423,.5),5,.34,(1,.72,.47))
    elif view == "cinema":
        camera.location=pixel(313,428,1.09)
        target=pixel(456,388,1.015)
        camera_data.lens=23.75
        area("Window",pixel(345,514,1.88),pixel(411,391,1),245,3.4)
        area("Bounce",pixel(373,355,2.51),pixel(392,412,.64),47,2.7)
        area("Wall fill",pixel(375,289,2.23),pixel(449,422,1.08),58,2.6)
    elif view == "laundry":
        camera.location = pixel(353, 478, 1.49)
        target = pixel(452, 554, 1.05)
        camera_data.lens = 19.8
        area("LaundryFacade",pixel(377,574,1.8),pixel(464,557,.96),195,2.8,(1,.97,.92))
        area("LaundryFill",pixel(412,488,2.54),pixel(456,553,.78),44,2.0)
    elif view == "pantry":
        camera.location = pixel(525,579,1.39)
        target = pixel(572,577,1.09)
        camera_data.lens = 24
        area("Window",pixel(548,652,1.95),pixel(585,535,.74),190,2.1,(1,.95,.86))
        area("Ceiling",pixel(547,551,2.58),pixel(600,542,.83),58,2.4)
    elif view == "detail":
        camera.location = pixel(433, 304, 1.43)
        target = pixel(359, 347, .46)
        camera_data.lens = 35
        area("Window", pixel(345, 514, 1.9), pixel(310, 355, 1.1), 330, 3.2, (1.0, 0.93, 0.81))
        area("Ceiling", pixel(370, 350, 2.71), pixel(330, 370, 0.3), 54, 3.5)
        area("Bounce", pixel(457, 304, 2.3), pixel(301, 370, 1.0), 45, 2.8)
    elif view == "sw":
        camera.location = pixel(236, 392, 1.5)
        target = pixel(148, 343, 0.95)
        camera_data.lens = 16.9
        for x,z in [(122,320),(122,405)]:
            area("Wall lamp",pixel(x,z,.96),pixel(x+4,z,.54),.20,.17,(1,.78,.51))
        area("SouthwestWindow",pixel(178, 468, 1.95),pixel(198,359,.67),235,2.6,(1.0,.95,.88))
        area("SouthwestFill",pixel(169,355,2.68),pixel(231,380,.87),46,2.5)
    elif view == "nw":
        camera.location = pixel(205, 66, 1.51)
        target = pixel(121, 141, 0.96)
        camera_data.lens = 16.9
        area("Ochre reading light",pixel(168,190,.974),pixel(165,183,.53),.38,.18,(1,.81,.57))
        area("NorthwestWindow", pixel(155, 20, 1.80), pixel(110, 152, .78), 190, 2.3,(1,.97,.9))
        area("NorthwestFill",pixel(175,118,2.68),pixel(110,151,.84),35,2.45)
    elif view == "ne":
        camera.location = pixel(948, 87, 1.5)
        target = pixel(1013, 192, 1)
        camera_data.lens = 17.1
        for x in [1073,961]:
            area("Frosted sconce",pixel(x,231,1.013),pixel(x,216,.52),.19,.12,(1,.8,.56))
        area("NortheastWindow",pixel(995, 19, 1.83),pixel(1010, 138, .77),232,2.31,(1,.97,.9))
        area("NortheastFill",pixel(984,121,2.68),pixel(1040,140,.83),52,2.45)
    elif view == "bay":
        camera.location = pixel(924, 601, 1.53)
        target = pixel(1024, 513, 0.99)
        camera_data.lens = 18.1
        area("Wall wash",pixel(1079,488,1.17),pixel(1089,488,1.54),.75,1.38,(1.,.74,.42))
        area("BayWindowKey", pixel(986, 708, 1.85), pixel(1042, 522, .72), 275, 2.65, (1.0,.94,.88))
        area("BayCeilingFill",pixel(990, 498, 2.74),pixel(1031,500,.77),48,2.4)
    elif view == "bathroom":
        camera.location = pixel(996, 399, 1.5)
        target = pixel(1014, 340, 1.13)
        camera_data.lens = 15.5
        area("BathWindowKey", pixel(1102, 367, 1.88), pixel(996, 346, 0.89), 85, 1.05, (1.0, 0.96, 0.91))
        area("BathCeilingFill", pixel(1017, 377, 2.68), pixel(1001, 341, 0.78), 34, 1.38, (1.0, 0.96, 0.90))
    elif view == "tea":
        camera.location = pixel(700,586,1.28)
        target = pixel(790,636,.74)
        camera_data.lens = 25
        area("TeaWindowKey", pixel(755, 688, 1.95), pixel(787, 626, 0.65), 230, 3.4, (1.0, 0.94, 0.85))
        area("TeaCeilingFill", pixel(772, 611, 2.7), pixel(782, 634, 0.65), 28, 2.5, (1.0, 0.97, 0.93))
    elif view in ("kitchen", "prep", "sink", "supper"):
        shots = {
            "kitchen": ((570,519,1.52), (530,575,1.05), 16.7),
            "prep": ((546, 551, 1.735), (502, 551, .99), 27),
            "sink": ((563, 564, 1.425), (550, 626, .89), 21.5),
            "supper": ((574,519,1.52), (520,570,1.09), 16.6)
        }
        eye, focus, camera_data.lens = shots[view]
        camera.location, target = pixel(*eye), pixel(*focus)
        night = view == "supper"
        area("KitchenWindowKey", pixel(548, 652, 1.95), pixel(540, 577, 0.9), 17 if night else 210, 2.0, (.56,.70,1) if night else (1,.94,.86))
        area("KitchenCeilingFill", pixel(551, 567, 2.7), pixel(535, 604, 0.75), 22 if night else 38, 2.1, (1,.82,.60) if night else (1,.97,.93))
        area("Hood downlight", pixel(509,561,1.796),pixel(504,561,.91),8.6 if night else 2,.48,(1,.81,.56))
        area("Board light", pixel(503,535,1.77),pixel(505,535,.94),4.6 if night else 1.4,.32,(1,.84,.62))
    else:
        raise ValueError(f"Unknown interior view: {view}")

    aim(camera, target)
    return target
