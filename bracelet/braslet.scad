// Светящийся новогодний браслет: корпус из двух крышек
// Верх: сквозная ёлочка со звездой. Низ: сквозной ёлочный шарик.
// Провод Ø3 мм проходит насквозь по линии разъёма.
//
// part = "assembly" | "top" | "bottom" | "exploded"
// Для печати: openscad -D 'part="top"' -o top.stl braslet.scad

part = "exploded";

/* [Размеры, мм] */
D        = 28;    // наружный диаметр
wall     = 2.0;   // толщина стенки
plate    = 1.6;   // толщина дна и крышки
half_h   = 6;     // высота каждой крышки (разъём на этой высоте)
wire_d   = 3.0;   // диаметр провода
slot_gap = 0.4;   // запас паза на печать → паз Ø3,4
clr      = 0.2;   // зазор между юбкой и стенкой
chamfer  = 0.6;   // фаска на наружных кромках (мягче для руки)

/* [Защёлка] */
skirt_t  = 1.0;   // толщина юбки верхней крышки
skirt_h  = 2.5;   // насколько юбка заходит в нижнюю крышку
bump     = 0.4;   // высота выступа-защёлки
bump_len = 4;     // длина выступа по окружности

/* [Рисунок] */
tree_scale = 0.9;
bridge_w   = 1.2; // ширина перемычек-узоров на шарике

$fn = 96;

R      = D / 2;
Ri     = R - wall;          // 12 — внутренний радиус
H      = 2 * half_h;        // 12 — общая высота
slot_r = (wire_d + slot_gap) / 2;
sk_out = Ri - clr;          // наружный радиус юбки
sk_in  = sk_out - skirt_t;
bump_z = half_h - skirt_h + 1.0;

// ---------- 2D рисунки ----------
module tree2d() {
    scale(tree_scale) polygon([
        [0, 10.5], [4.2, 4.6], [2.4, 4.6], [6.6, -1.2], [4.2, -1.2], [8.6, -7],
        [1.4, -7], [1.4, -9.6], [-1.4, -9.6], [-1.4, -7], [-8.6, -7],
        [-4.2, -1.2], [-6.6, -1.2], [-2.4, 4.6], [-4.2, 4.6]
    ]);
    // звезда на макушке (сливается с вершиной, без «островков»)
    translate([0, 10.5 * tree_scale + 0.5]) star2d(1.4);
}

module star2d(r) {
    polygon([for (i = [0:9]) let(a = 90 + i * 36, rr = (i % 2 == 0) ? r : r * 0.45)
        [rr * cos(a), rr * sin(a)]]);
}

module wave2d(y0, amp = 0.7, w = bridge_w) {
    pts_top = [for (x = [-8:0.25:8]) [x, y0 + amp * sin(x * 360 / 7) + w / 2]];
    pts_bot = [for (x = [8:-0.25:-8]) [x, y0 + amp * sin(x * 360 / 7) - w / 2]];
    polygon(concat(pts_top, pts_bot));
}

module ball2d() {
    cy = -1;    // центр шарика
    br = 6.5;   // радиус шарика
    difference() {
        union() {
            translate([0, cy]) circle(r = br);
            // колпачок
            translate([-1.7, cy + br - 0.6]) square([3.4, 2.4]);
        }
        // перемычки-узоры держат «дольки» шарика, островков нет
        wave2d(cy + 1.8);
        wave2d(cy - 2.0);
        // перемычка между шариком и колпачком
        translate([-3, cy + br - 0.6]) square([6, 0.8]);
    }
    // петелька: дуга, не касается колпачка
    translate([0, cy + br + 3.0]) difference() {
        circle(r = 1.2);
        circle(r = 0.55);
        translate([-2, -2.6]) square([4, 2.6]);
    }
}

// ---------- 3D детали ----------
module chamfered_cyl(h, top_ch = true, bot_ch = true) {
    c = chamfer;
    rotate_extrude() polygon([
        [0, 0], [R - (bot_ch ? c : 0), 0], [R, bot_ch ? c : 0],
        [R, h - (top_ch ? c : 0)], [R - (top_ch ? c : 0), h], [0, h]
    ]);
}

module wire_slot() {
    translate([0, 0, half_h]) rotate([0, 90, 0]) cylinder(r = slot_r, h = D + 4, center = true);
}

module bottom_part() {
    difference() {
        chamfered_cyl(half_h, top_ch = false, bot_ch = true);
        translate([0, 0, plate]) cylinder(r = Ri, h = H);
        wire_slot();
        // канавка под выступы защёлки
        translate([0, 0, bump_z - 0.7]) cylinder(r = Ri + bump + 0.1, h = 1.4);
        // сквозной шарик в дне: отражён, чтобы стоял ровно, если перевернуть браслет вдоль провода
        translate([0, 0, -1]) linear_extrude(plate + 2) mirror([0, 1]) ball2d();
    }
}

module top_part() {
    difference() {
        union() {
            translate([0, 0, half_h]) chamfered_cyl(half_h, top_ch = true, bot_ch = false);
            // юбка-центровка
            translate([0, 0, half_h - skirt_h]) difference() {
                cylinder(r = sk_out, h = skirt_h + half_h - plate);
                translate([0, 0, -1]) cylinder(r = sk_in, h = H);
            }
            // выступы-защёлки под 90° к пазам (по оси Y)
            for (s = [-1, 1]) translate([0, s * (sk_out + bump - 0.6), bump_z])
                rotate([0, 90, 0]) cylinder(r = 0.6, h = bump_len, center = true, $fn = 24);
        }
        // полость
        translate([0, 0, half_h - 1]) cylinder(r = sk_in, h = half_h - plate + 1);
        translate([0, 0, half_h - 0.01]) difference() {
            cylinder(r = Ri, h = half_h - plate + 0.01);
            translate([0, 0, -1]) cylinder(r = sk_out, h = H);
        }
        wire_slot();
        // вырезы в юбке под провод
        for (s = [-1, 1]) translate([s * (Ri - 1.5), 0, half_h - skirt_h - 1 + (slot_r + 1) / 2])
            cube([4, 2 * slot_r + 0.6, skirt_h + slot_r + 1], center = true);
        // сквозная ёлочка
        translate([0, 0, H - plate - 1]) linear_extrude(plate + 2) tree2d();
    }
}

// ---------- Вывод ----------
module wire_and_led() {
    color("#3a2a22") translate([0, 0, half_h]) rotate([0, 90, 0]) cylinder(d = wire_d, h = D + 16, center = true);
    color("#fff2a8") translate([-2, 0, half_h]) rotate([0, 90, 0]) {
        cylinder(d = 5.8, h = 1);
        cylinder(d = 5, h = 5.6);
        translate([0, 0, 5.6]) sphere(d = 5);
    }
}

if (part == "bottom") {
    bottom_part();                               // печатать как есть, дном вниз
} else if (part == "top") {
    translate([0, 0, H]) rotate([180, 0, 0]) top_part();   // крышкой вниз
} else if (part == "assembly") {
    color("#a3263a") bottom_part();
    color("#2b7a57") top_part();
    wire_and_led();
} else {  // exploded
    color("#a3263a") bottom_part();
    color("#2b7a57") translate([0, 0, 14]) top_part();
    translate([0, 0, 7]) wire_and_led();
}
