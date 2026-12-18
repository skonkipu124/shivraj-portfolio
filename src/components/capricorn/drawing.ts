/**
 * The footer's Capricorn, drawn as a pen-and-ink stipple in a 1024 × 1536 space.
 *
 * A rearing sea-goat faces left inside a dotted halo: ridged horns, a long ear, a flowing mane and beard,
 * one foreleg raised onto a crag and one tucked under, a scaled fish tail curling down into a fanned fin,
 * and curling waves around the base. Every shape below is hand-placed; `drawCapricorn()` turns them into
 * dots. The constellation, sparkles and the long star rays are crisp SVG drawn on top (see sky.ts and CapricornArt).
 */
import { Field, Ink, between, curve, evenly, frameAt, mask, rng, shading, shift, walk, type Ctrl, type Pt } from './engine'
import { STARS } from './sky'

// ── Shapes ──────────────────────────────────────────────────────────────────

const C = (pts: readonly Ctrl[], closed = false, step = 1.5) => curve(pts, closed, step)

/** Face and skull (the beard, mane and neck continue below and behind it). */
const HEAD: Ctrl[] = [
  [403, 366], [411, 357], [423, 352], [440, 349], [458, 347], [478, 351], [498, 360], [515, 373], [527, 394], [532, 416],
  [528, 446], [518, 474], [503, 498], [485, 513], [462, 521], [438, 520], [416, 513], [397, 505], [380, 501], [366, 499],
  [357, 495], [352, 489], [348, 482], [344, 475], [341, 468], [341, 461], [343, 456], [348, 451], [355, 445], [362, 438],
  [369, 430], [377, 422], [386, 414], [394, 407], [399, 400], [401, 390], [401, 378],
]
const PROFILE: Ctrl[] = [
  [403, 383], [400, 396], [393, 406], [384, 414], [375, 422], [366, 431], [358, 440], [351, 447], [345, 454], [341, 461],
  [341, 469], [344, 475], [348, 480], [353, 484],
]
const CHIN: Ctrl[] = [[352, 487], [355, 492], [361, 497], [369, 500]]
const MOUTH: Ctrl[] = [[351, 483], [360, 486], [370, 485], [381, 481], [392, 478], [404, 476]]
const NOSTRIL: Ctrl[] = [[347, 467], [350, 462], [355, 458], [361, 458]]
const CHEEK: Ctrl[] = [[468, 430], [484, 452], [492, 478], [486, 502], [470, 516]]

const EYE_UPPER: Ctrl[] = [[414, 421], [421, 415], [428, 411], [436, 409], [444, 409], [451, 410], [457, 412]]
const EYE_LOWER: Ctrl[] = [[416, 421], [424, 422], [433, 422], [441, 420], [449, 416], [456, 412]]
const EYE_CREASE: Ctrl[] = [[416, 410], [425, 405], [436, 402], [447, 403], [455, 406]]
const TEAR: Ctrl[] = [[414, 422], [408, 428], [402, 435], [397, 442]]
const IRIS = { x: 432, y: 415.5, r: 5.4 }

/** Curls of the forelock between the horns. */
const FORELOCK: Ctrl[][] = [
  [[403, 392], [399, 380], [401, 369], [408, 360], [419, 354], [433, 350], [447, 349]],
  [[410, 393], [407, 381], [410, 371], [418, 363], [430, 358], [443, 356]],
  [[418, 394], [416, 384], [419, 375], [427, 368], [438, 364], [450, 363]],
  [[426, 396], [425, 387], [430, 379], [439, 374], [450, 373]],
  [[407, 372], [413, 366], [421, 365], [425, 370], [421, 375], [415, 374]],
  [[434, 398], [436, 389], [443, 383], [453, 381]],
]

const EAR: Ctrl[] = [[513, 386], [532, 377], [553, 369], [574, 363], [592, 358, 1], [584, 370], [571, 383], [556, 395], [540, 404], [524, 408], [512, 400]]
const EAR_INNER: Ctrl[] = [[528, 397], [545, 388], [562, 378], [580, 366]]

/** Back horn: upper edge base → tip, and lower edge base → tip. */
const HORN_B_OUT: Ctrl[] = [
  [430, 360], [440, 342], [455, 325], [470, 312], [487, 300], [502, 290], [522, 280], [542, 273], [562, 268], [581, 266],
  [600, 266], [620, 268], [640, 271], [655, 275], [667, 281], [677, 285], [687, 281], [694, 270], [696, 260], [692, 251],
]
const HORN_B_IN: Ctrl[] = [
  [478, 352], [485, 336], [497, 322], [512, 311], [530, 302], [550, 296], [570, 291], [590, 289], [610, 288], [630, 289],
  [647, 291], [660, 294], [672, 296], [682, 294], [691, 287], [696, 277], [697, 266], [692, 251],
]
/** Front horn. */
const HORN_F_OUT: Ctrl[] = [
  [497, 334], [510, 325], [525, 318], [540, 313], [553, 311], [566, 309], [580, 308], [595, 308], [610, 310], [626, 315],
  [645, 322], [660, 330], [672, 340], [682, 350], [692, 362], [702, 375], [713, 386], [725, 392], [737, 395], [747, 393],
  [754, 388], [758, 383],
]
const HORN_F_IN: Ctrl[] = [
  [502, 363], [514, 356], [531, 350], [552, 345], [575, 341], [592, 340], [611, 341], [631, 346], [650, 355], [665, 365],
  [680, 375], [695, 385], [710, 395], [725, 400], [740, 401], [750, 397], [758, 383],
]

/** Neck, chest, barrel and the scaled fish tail as one silhouette (clockwise from behind the ear). */
const TORSO: Ctrl[] = [
  [538, 402], [575, 398], [604, 402], [630, 424], [651, 458], [664, 497], [670, 538], [675, 580], [681, 620], [691, 656],
  [706, 691], [723, 726], [740, 760], [753, 796], [763, 835], [769, 875], [772, 915], [772, 955], [769, 995], [762, 1032],
  [750, 1066], [732, 1096], [710, 1118], [684, 1134], [655, 1144], [622, 1149], [590, 1149], [562, 1144], [541, 1136],
  [527, 1129, 1], [529, 1121, 1], [549, 1113], [571, 1101], [592, 1084], [609, 1061], [622, 1033], [630, 1000], [633, 965],
  [632, 932], [627, 906], [609, 892], [580, 883], [550, 874], [522, 863], [497, 850], [480, 838], [462, 818], [436, 803],
  [410, 797], [392, 782], [384, 762], [378, 742], [378, 722], [388, 700], [395, 676], [398, 648], [403, 618], [412, 588],
  [428, 559], [449, 535], [472, 521], [496, 506], [515, 482], [528, 452], [535, 425],
]
/** Back edge of the goat, flowing into the outer edge of the tail. */
const BACK_LINE: Ctrl[] = [
  [686, 640], [695, 665], [708, 693], [723, 726], [740, 760], [753, 796], [763, 835], [769, 875], [772, 915], [772, 955],
  [769, 995], [762, 1032], [750, 1066], [732, 1096], [710, 1118], [684, 1134], [655, 1144], [622, 1149], [590, 1149],
  [562, 1144], [541, 1136], [527, 1129],
]
/** Inner edge of the tail, continuing into the belly. */
const BELLY_LINE: Ctrl[] = [
  [529, 1121], [549, 1113], [571, 1101], [592, 1084], [609, 1061], [622, 1033], [630, 1000], [633, 965], [632, 932],
  [627, 906], [609, 892], [580, 883], [550, 874], [522, 863], [497, 850], [482, 840],
]
const CHEST_LINE: Ctrl[] = [[384, 744], [383, 760], [389, 778], [400, 792]]

/** Foreleg raised over the crag (clockwise from the chest). */
const LEG_RAISED: Ctrl[] = [
  [400, 668], [382, 663], [362, 655], [343, 645], [326, 637], [312, 633], [299, 636], [289, 644], [281, 655], [273, 667],
  [264, 680], [255, 693], [246, 704], [238, 715], [232, 727], [228, 741], [226, 756], [226, 771], [227, 787], [229, 800, 1],
  [243, 799], [257, 795, 1], [259, 780], [261, 766], [263, 752], [266, 739], [271, 727], [278, 714], [286, 702], [295, 691],
  [305, 683], [316, 679], [328, 682], [341, 689], [355, 699], [369, 711], [383, 722], [396, 731], [404, 708],
]
const LEG_RAISED_SHADE: Ctrl[] = [[259, 780], [263, 752], [271, 727], [286, 702], [305, 683], [328, 682], [355, 699], [383, 722]]
const HOOF_RAISED: Ctrl[] = [[226, 771, 1], [242, 766], [259, 771, 1], [261, 785], [257, 798, 1], [243, 803], [228, 804, 1], [225, 788]]
const HOOF_RAISED_SPLIT: Ctrl[] = [[243, 769], [242, 786], [241, 802]]
/** Foreleg tucked under the chest. */
const LEG_TUCKED: Ctrl[] = [
  [482, 795], [455, 795], [430, 797], [410, 798], [395, 799], [378, 802], [365, 809], [355, 818], [350, 830], [350, 843],
  [355, 856], [362, 870], [370, 885], [377, 900], [383, 915], [388, 930], [395, 940], [405, 946], [415, 950], [425, 957],
  [433, 962], [445, 970], [457, 978, 1], [460, 962], [459, 946], [455, 934], [448, 926], [437, 923], [430, 911], [420, 906],
  [411, 901], [404, 891], [399, 879], [395, 866], [392, 853], [391, 842], [400, 835], [415, 832], [430, 834], [442, 840],
  [452, 847], [462, 858], [478, 866], [492, 840],
]
const LEG_TUCKED_SHADE: Ctrl[] = [[391, 842], [400, 835], [415, 832], [430, 834], [442, 840], [452, 847], [462, 858]]
const HOOF_TUCKED: Ctrl[] = [[431, 925], [443, 922], [451, 927], [456, 936], [459, 948], [460, 962], [457, 978, 1], [445, 971], [433, 963], [426, 958], [424, 945], [426, 933]]

/**
 * Caudal fin. The upper fan runs from a sickle tip on the left, along a scalloped edge, up to the spike at the top;
 * the lower lobe is a long curved leaf hanging down to its own tip. Rays fan out from the root to every edge.
 */
const FIN_ROOT: Pt = [522, 1123]
const FIN_TOP: Ctrl[] = [[296, 1050], [314, 1031], [338, 1014], [366, 1002], [396, 996], [428, 998], [456, 1008], [478, 1022], [496, 1036, 1], [508, 1016], [520, 997], [532, 980]]
const FIN_SPINE: Ctrl[] = [[532, 980], [542, 1004], [548, 1032], [548, 1062], [541, 1089], [531, 1109], [522, 1123]]
const FIN_UNDER: Ctrl[] = [[522, 1123], [496, 1110], [468, 1096], [438, 1082], [408, 1070], [378, 1061], [350, 1055], [322, 1051], [296, 1050]]
const FIN_LOWER_OUT: Ctrl[] = [[516, 1130], [492, 1136], [464, 1146], [438, 1162], [418, 1184], [405, 1212], [402, 1242], [409, 1268], [423, 1290], [440, 1306], [456, 1317]]
const FIN_LOWER_IN: Ctrl[] = [[456, 1317], [459, 1294], [463, 1268], [469, 1242], [477, 1215], [488, 1188], [500, 1163], [512, 1143], [521, 1131]]

/**
 * The crag under the raised hoof: peaks standing one in front of another (the first is furthest back). Each has a
 * jagged left and right edge running down from its apex, and a ridge that splits its lit left face from its shaded
 * right face. Their feet sink into the waves.
 */
type Crag = { left: Ctrl[]; right: Ctrl[]; ridge: Ctrl[] }
const CRAGS: Crag[] = [
  {
    left: [[247, 786], [238, 800], [230, 826], [221, 856], [212, 888], [203, 921], [195, 957], [189, 1008]],
    right: [
      [247, 786], [257, 792], [265, 805], [276, 811], [285, 825], [292, 841], [303, 849], [313, 865], [321, 883], [333, 891],
      [343, 907], [353, 925], [367, 935], [379, 951], [391, 969], [405, 985], [422, 1008],
    ],
    ridge: [[248, 790], [251, 826], [255, 866], [261, 908], [268, 950]],
  },
  {
    left: [[300, 876], [291, 900], [283, 930], [277, 962], [273, 1008]],
    right: [[300, 876], [311, 888], [320, 906], [332, 914], [342, 932], [352, 955], [364, 977], [380, 1008]],
    ridge: [[301, 880], [305, 916], [310, 955], [316, 996]],
  },
  {
    left: [[226, 902], [216, 924], [207, 952], [199, 982], [193, 1008]],
    right: [[226, 902], [236, 913], [246, 931], [256, 951], [264, 977], [271, 1008]],
    ridge: [[227, 905], [232, 942], [238, 982]],
  },
  {
    left: [[352, 949], [343, 967], [336, 989], [332, 1008]],
    right: [[352, 949], [364, 959], [376, 973], [388, 989], [400, 1008]],
    ridge: [[353, 952], [358, 977], [362, 1002]],
  },
]

// ── Hair ────────────────────────────────────────────────────────────────────

/** A lock of hair: centre line through `c`, width `w`, `n` strands; `curl` hooks the tip (1 / -1 sets the turn). */
type Lock = { c: Ctrl[]; w: number; n: number; curl?: number; a?: number }

const BEARD: Lock[] = [
  { c: [[361, 498], [370, 512], [372, 530], [364, 546], [355, 562], [356, 580], [367, 593], [379, 600]], w: 13, n: 6, curl: -1 },
  { c: [[372, 500], [386, 518], [392, 540], [385, 560], [378, 580], [383, 598], [394, 610]], w: 16, n: 7, curl: -1 },
  { c: [[390, 501], [406, 518], [414, 538], [409, 554], [396, 564], [386, 566]], w: 15, n: 6, curl: 1 },
  { c: [[407, 505], [424, 519], [433, 537], [430, 552], [418, 561]], w: 13, n: 5, curl: 1 },
  { c: [[424, 512], [440, 528], [446, 546], [440, 560], [428, 566]], w: 10, n: 4, curl: 1 },
  { c: [[398, 568], [392, 586], [396, 605], [406, 622], [410, 640], [404, 656]], w: 14, n: 6, curl: -1 },
  { c: [[352, 526], [345, 543], [344, 561], [350, 577], [360, 589]], w: 8, n: 4, curl: 1 },
  { c: [[383, 596], [376, 612], [376, 628], [384, 640]], w: 7, n: 3, curl: 1 },
]

/** Guide curves for the mane: the hair follows these, so strands sweep down the neck in long S-waves. */
const MANE_GUIDES: Ctrl[][] = [
  [[602, 402], [632, 426], [652, 458], [660, 492], [652, 526], [654, 560], [672, 596], [684, 630], [678, 656]],
  [[572, 404], [594, 438], [606, 474], [602, 510], [588, 546], [592, 584], [612, 620], [626, 656]],
  [[546, 411], [558, 448], [562, 486], [550, 524], [536, 560], [540, 598], [558, 636], [572, 672]],
  [[526, 432], [524, 468], [512, 504], [494, 540], [482, 576], [486, 612], [500, 648], [508, 684]],
  [[500, 486], [478, 516], [456, 548], [440, 580], [434, 612], [438, 644], [446, 676], [446, 706]],
  [[462, 526], [438, 552], [418, 582], [404, 614], [400, 648], [406, 682], [418, 712]],
]
/** Where locks of the mane start (x, y), and how long they run. */
const MANE_ROOTS: [number, number, number][] = [
  [604, 404, 250], [592, 404, 260], [580, 404, 270], [567, 405, 275], [555, 408, 280], [543, 412, 280], [532, 420, 270],
  [524, 435, 260], [517, 452, 250], [508, 470, 240], [496, 488, 225], [482, 504, 215], [466, 517, 200], [452, 527, 180],
  [440, 538, 160], [616, 414, 120], [628, 425, 95], [640, 440, 80],
  // locks that begin lower down, so the hair overlaps and stays full
  [640, 520, 130], [620, 500, 150], [600, 470, 170], [580, 480, 170], [560, 470, 175], [536, 500, 170], [512, 540, 150],
  [470, 580, 120], [440, 600, 110], [650, 580, 80], [600, 580, 100], [560, 580, 100], [520, 590, 90],
  // long locks falling over the throat and down the chest
  [486, 548, 150], [500, 600, 130], [530, 620, 110], [460, 640, 100], [476, 690, 70],
]

/** Feathery fin down the back of the tail: its outermost and innermost rays (the rest are fanned between). */
const FRINGE_OUT: Ctrl[] = [[733, 760], [752, 776], [771, 799], [789, 827], [804, 858], [814, 892], [818, 922]]
const FRINGE_IN: Ctrl[] = [[736, 766], [756, 789], [774, 815], [790, 846], [801, 879], [807, 912], [806, 942], [800, 960]]
/** Two slim fins on the inner curve of the tail. */
const SMALL_FINS: Ctrl[][] = [
  [[651, 944], [644, 965], [635, 988], [623, 1013]],
  [[657, 950], [650, 974], [639, 996], [623, 1013]],
  [[652, 1036], [641, 1048], [628, 1058], [612, 1066]],
  [[656, 1042], [644, 1055], [628, 1063], [612, 1066]],
]

/** Tail spine (top to fin) and its half-width at each point, for laying out the scales. */
const TAIL_SPINE: Ctrl[] = [[704, 806], [704, 850], [703, 900], [701, 950], [697, 1000], [687, 1045], [668, 1085], [640, 1113], [604, 1130], [566, 1134], [538, 1130], [527, 1127]]
const TAIL_HALF = [56, 64, 68, 70, 68, 62, 52, 38, 26, 16, 9, 5]

// ── Waves ───────────────────────────────────────────────────────────────────

/**
 * Waves, engraved the way the sea is in the picture: fat white tubes, outlined in dots, that sweep in along `tail` and
 * curl into a spiral round the eye at (x, y). r is the spiral's radius where the tail joins it, at angle a (degrees:
 * 0 right, 90 down); dir 1 curls clockwise on screen, -1 counter-clockwise; turns is how far it winds, w the tube's
 * width. nest > 1 stacks that many tubes, each wrapped round the one before and breaking off a little sooner, like the
 * layered crest of a big wave. Higher z stands in front.
 */
type Wave = { x: number; y: number; r: number; a: number; dir: 1 | -1; turns: number; w: number; tail: Ctrl[]; z: number; nest?: number }
const WAVES: Wave[] = [
  // under the crag: a big wave rolling over, with curls tumbling round it
  { x: 246, y: 1040, r: 25, a: 95, dir: 1, turns: 0.95, w: 16, tail: [[318, 1080], [292, 1072], [268, 1064]], z: 1 },
  { x: 328, y: 1112, r: 32, a: 165, dir: 1, turns: 0.95, w: 18, tail: [[410, 1190], [372, 1192], [336, 1182], [314, 1160]], z: 2, nest: 2 },
  { x: 380, y: 1166, r: 23, a: 200, dir: 1, turns: 0.9, w: 15, tail: [[352, 1218], [354, 1198], [358, 1178]], z: 3 },
  { x: 394, y: 1094, r: 19, a: 180, dir: 1, turns: 0.9, w: 13, tail: [[382, 1142], [377, 1122]], z: 1.5 },
  { x: 378, y: 1250, r: 22, a: 180, dir: 1, turns: 0.92, w: 14, tail: [[316, 1292], [338, 1282], [354, 1268]], z: 5 },
  { x: 240, y: 1160, r: 26, a: 120, dir: 1, turns: 0.9, w: 16, tail: [[270, 1262], [248, 1240], [232, 1212]], z: 1.2 },
  { x: 300, y: 1236, r: 20, a: 200, dir: 1, turns: 0.85, w: 14, tail: [[262, 1284], [274, 1266], [284, 1250]], z: 4 },
  // inside the curve of the tail
  { x: 538, y: 946, r: 20, a: 90, dir: 1, turns: 0.9, w: 14, tail: [[592, 978], [572, 973], [553, 966]], z: 2 },
  { x: 570, y: 945, r: 30, a: 10, dir: -1, turns: 0.88, w: 16, tail: [[598, 1042], [606, 1012], [603, 984]], z: 1 },
  { x: 575, y: 1064, r: 20, a: 0, dir: -1, turns: 0.88, w: 14, tail: [[612, 1102], [600, 1086]], z: 3 },
  { x: 552, y: 1006, r: 13, a: 90, dir: 1, turns: 0.85, w: 9, tail: [[582, 1020], [566, 1018]], z: 2.5 },
  // right of and below the tail
  { x: 798, y: 1030, r: 23, a: 90, dir: -1, turns: 0.92, w: 15, tail: [[734, 1066], [758, 1059], [780, 1052]], z: 1 },
  { x: 730, y: 1120, r: 20, a: -90, dir: -1, turns: 0.88, w: 14, tail: [[814, 1150], [805, 1126], [789, 1110], [767, 1103], [748, 1102]], z: 1.5 },
  { x: 690, y: 1174, r: 26, a: -90, dir: -1, turns: 0.95, w: 17, tail: [[772, 1204], [752, 1184], [732, 1166], [710, 1154]], z: 2, nest: 2 },
  { x: 606, y: 1176, r: 24, a: -90, dir: -1, turns: 0.9, w: 16, tail: [[670, 1224], [659, 1200], [643, 1180], [624, 1160]], z: 2.5 },
  { x: 582, y: 1222, r: 19, a: -60, dir: -1, turns: 0.88, w: 14, tail: [[646, 1268], [626, 1254], [607, 1236]], z: 3 },
  { x: 548, y: 1272, r: 18, a: 90, dir: 1, turns: 0.88, w: 14, tail: [[708, 1226], [688, 1254], [656, 1277], [618, 1290], [580, 1292]], z: 4 },
  { x: 800, y: 1176, r: 19, a: 0, dir: -1, turns: 0.88, w: 14, tail: [[772, 1242], [793, 1224], [811, 1204]], z: 3 },
  { x: 820, y: 1096, r: 14, a: 0, dir: -1, turns: 0.85, w: 10, tail: [[838, 1142], [835, 1118]], z: 1.2 },
  { x: 556, y: 1170, r: 17, a: -90, dir: -1, turns: 0.85, w: 12, tail: [[608, 1152], [588, 1150], [571, 1154]], z: 2 },
]
/** Where the sea is thick: three masses of waves around the base of the figure (the fin and tail stand in front). */
const WAVE_MASS: Ctrl[][] = [
  [[196, 1000], [236, 996], [262, 1010], [300, 1032], [318, 1046], [350, 1052], [400, 1062], [452, 1082], [490, 1104], [470, 1140], [440, 1170], [420, 1210], [414, 1250], [420, 1285], [380, 1300], [320, 1296], [262, 1280], [218, 1252], [196, 1210], [186, 1150], [186, 1080]],
  [[500, 935], [520, 900], [560, 886], [610, 892], [634, 930], [638, 990], [630, 1050], [606, 1090], [566, 1104], [540, 1092], [536, 1040], [528, 990], [506, 965]],
  [[780, 1000], [812, 990], [840, 1004], [850, 1060], [846, 1130], [826, 1200], [784, 1252], [718, 1284], [640, 1300], [560, 1302], [508, 1290], [500, 1240], [510, 1180], [530, 1150], [580, 1146], [650, 1142], [705, 1128], [740, 1100], [762, 1060], [770, 1020]],
]
/** The sea the waves sit in: a soft stippled mass around the base of the figure. */
const SEA: Ctrl[] = [
  [196, 986], [226, 980], [268, 1010], [320, 1020], [400, 1022], [452, 1012], [470, 980], [520, 960], [560, 915], [600, 905],
  [636, 930], [640, 1060], [700, 1140], [772, 1060], [790, 990], [830, 980], [846, 1040], [842, 1120], [818, 1196],
  [770, 1246], [700, 1282], [630, 1300], [560, 1300], [480, 1290], [380, 1300], [300, 1276], [236, 1240], [200, 1180],
  [186, 1110], [184, 1040],
]

// ── Halo ────────────────────────────────────────────────────────────────────

const HALO_OUTER: Ctrl[] = [
  [258, 704], [250, 685], [241, 663], [233, 640], [227, 615], [223, 588], [222, 560], [223, 528], [226, 494], [232, 458],
  [240, 425], [252, 390], [268, 355], [290, 320], [318, 287], [350, 258], [388, 235], [430, 218], [472, 208], [514, 204],
  [556, 207], [598, 214], [638, 228], [676, 250], [710, 280], [740, 316], [763, 354], [781, 395], [794, 432], [802, 470],
  [807, 512], [808, 556], [806, 600], [799, 638], [789, 668], [776, 693], [762, 714],
]
const HALO_INNER_L: Ctrl[] = [[494, 257], [452, 264], [405, 277], [360, 296], [320, 322], [289, 355], [267, 392], [252, 430], [240, 470]]
const HALO_INNER_R: Ctrl[] = [[697, 319], [718, 337], [740, 366], [760, 394], [776, 422], [790, 450], [800, 472]]
const AXES: [Pt, Pt][] = [
  [[514, 64], [514, 146]],
  [[514, 1366], [514, 1446]],
  [[134, 560], [208, 560]],
  [[236, 560], [296, 560]],
  [[676, 560], [796, 560]],
  [[822, 560], [892, 560]],
]
const AXIS_DIAMONDS: Pt[] = [[514, 92], [514, 1386], [514, 1430]]
/** Far stars: little dots scattered around the halo. */
const SPECKS: [number, number, number][] = [
  [455, 140, 1.6], [608, 178, 1.3], [553, 227, 1.2], [467, 240, 1.5], [468, 296, 1.6], [392, 325, 1.4], [360, 345, 1.7],
  [248, 293, 1.5], [262, 316, 1.2], [196, 515, 1.4], [192, 590, 1.6], [288, 450, 1.7], [300, 600, 1.4], [212, 668, 1.6],
  [213, 720, 1.8], [690, 422, 1.7], [698, 537, 1.3], [838, 538, 1.4], [836, 590, 1.5], [810, 670, 1.5], [792, 738, 1.6],
  [813, 810, 1.5], [823, 972, 1.6], [228, 1133, 1.7], [770, 1200, 1.6], [437, 1350, 1.4], [474, 1328, 1.2],
  [560, 1343, 1.3], [589, 1300, 1.2], [657, 213, 1.4], [430, 208, 1.2], [422, 313, 1.3], [775, 340, 1.7], [680, 323, 1.3],
  [298, 478, 1.1], [237, 777, 1.2], [835, 1180, 1.2], [180, 1060, 1.2], [205, 1200, 1.2], [610, 1295, 1.3],
]

// ── Drawing ─────────────────────────────────────────────────────────────────

function union(...fs: Field[]) {
  const f = new Field(fs[0].s)
  for (const g of fs) f.max(g)
  return f
}
/** The mask grown outward by about r units (for keeping background dots clear of the figure). */
function grow(m: Field, r: number) {
  const f = m.clone().blur(r)
  for (let i = 0; i < f.v.length; i++) f.v[i] = f.v[i] > 0.04 ? 1 : 0
  return f
}
/** Smooth value noise in 0..1, about one bump per unit (for the rock's crumbly texture). */
function noise(x: number, y: number) {
  const i = Math.floor(x)
  const j = Math.floor(y)
  const h = (a: number, b: number) => {
    let n = Math.imul(a, 374761393) + Math.imul(b, 668265263)
    n = Math.imul(n ^ (n >>> 13), 1274126177)
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296
  }
  const u = x - i
  const v = y - j
  const su = u * u * (3 - 2 * u)
  const sv = v * v * (3 - 2 * v)
  return (h(i, j) * (1 - su) + h(i + 1, j) * su) * (1 - sv) + (h(i, j + 1) * (1 - su) + h(i + 1, j + 1) * su) * sv
}
function boxOf(pts: Pt[], pad: number): [number, number, number, number] {
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  for (const [x, y] of pts) {
    if (x < x0) x0 = x
    if (y < y0) y0 = y
    if (x > x1) x1 = x
    if (y > y1) y1 = y
  }
  return [x0 - pad, y0 - pad, x1 + pad, y1 + pad]
}

/** A direction field built from guide curves: at any point, the blended tangent of the nearby guides. */
function flowField(guides: Pt[][], box: [number, number, number, number], cell = 4) {
  const samples = guides.flatMap((g) => walk(g, 4).map((p) => [p.x, p.y, p.tx, p.ty]))
  const [x0, y0, x1, y1] = box
  const nx = Math.ceil((x1 - x0) / cell) + 1
  const ny = Math.ceil((y1 - y0) / cell) + 1
  const dx = new Float32Array(nx * ny)
  const dy = new Float32Array(nx * ny)
  const done = new Uint8Array(nx * ny)
  // cells are worked out the first time a strand passes through them
  return (x: number, y: number): Pt => {
    const i = Math.min(nx - 1, Math.max(0, Math.round((x - x0) / cell)))
    const j = Math.min(ny - 1, Math.max(0, Math.round((y - y0) / cell)))
    const k = j * nx + i
    if (!done[k]) {
      const cx = x0 + i * cell
      const cy = y0 + j * cell
      let sx = 0
      let sy = 0
      for (const [px, py, tx, ty] of samples) {
        const d2 = (px - cx) ** 2 + (py - cy) ** 2 + 60
        const w = 1 / (d2 * d2)
        sx += tx * w
        sy += ty * w
      }
      const l = Math.hypot(sx, sy) || 1
      dx[k] = sx / l
      dy[k] = sy / l
      done[k] = 1
    }
    return [dx[k], dy[k]]
  }
}

let cache: Float32Array | null = null

/** Builds every dot of the drawing (x, y, r, a in the 1024 × 1536 space). Runs once per page load. */
export function drawCapricorn(): Float32Array {
  if (cache) return cache
  const rand = rng(2024)
  const R = () => rand()
  const ink = new Ink(rand)

  // Outlines as polylines
  const head = C(HEAD, true)
  const ear = C(EAR, true)
  const hornBOut = C(HORN_B_OUT)
  const hornBIn = C(HORN_B_IN)
  const hornFOut = C(HORN_F_OUT)
  const hornFIn = C(HORN_F_IN)
  const torso = C(TORSO, true)
  const legR = C(LEG_RAISED, true)
  const legT = C(LEG_TUCKED, true)
  const hoofR = C(HOOF_RAISED, true)
  const hoofT = C(HOOF_TUCKED, true)
  const finTop = C(FIN_TOP)
  const finSpine = C(FIN_SPINE)
  const finUnder = C(FIN_UNDER)
  const finU = [...finTop, ...finSpine, ...finUnder]
  const finLOut = C(FIN_LOWER_OUT)
  const finLIn = C(FIN_LOWER_IN)
  const finL = [FIN_ROOT, ...finLOut, ...finLIn]
  const crags = CRAGS.map((c) => C([...c.left.slice().reverse(), ...c.right.slice(1)], true))

  // Coverage masks
  const mHead = mask([head])
  const mEar = mask([ear])
  const mHornB = mask([[...hornBOut, ...hornBIn.slice().reverse()]])
  const mHornF = mask([[...hornFOut, ...hornFIn.slice().reverse()]])
  const mTorso = mask([torso])
  const mLegR = union(mask([legR]), mask([hoofR]))
  const mLegT = union(mask([legT]), mask([hoofT]))
  const mFinU = mask([finU])
  const mFinL = mask([finL])
  const mFin = union(mFinU, mFinL)
  const mCrags = crags.map((c) => mask([c]))
  const mRock = union(...mCrags)

  // Clear little discs around the constellation stars so they shine on clean paper.
  const clear = new Field(2)
  for (const s of STARS) clear.dab(s.x, s.y, 13 * s.s, 2.4)

  const pen = { gap: 2.35, r: 0.92, a: 0.86, jit: 0.22 }
  const fine = { gap: 2.7, r: 0.8, a: 0.72, jit: 0.3 }

  // ── Front horn ──
  ink.hide = clear
  horn(hornFOut, hornFIn, mHornF, 14)

  // ── Ear ──
  ink.hide = union(clear, mHornF)
  {
    const t = shading(mEar, { rim: 0.25, rimW: 3, shade: 0.5, depth: 8, base: 0.14 })
    const inner = new Field(2)
    inner.stroke(shift(C(EAR_INNER), () => 3), 6, 0.3)
    ink.stipple((x, y) => t.at(x, y) + inner.at(x, y) * mEar.at(x, y), [505, 350, 600, 415], { cell: 2.2 })
    ink.line(ear, { ...pen, gap: 2.0 })
    ink.line(C(EAR_INNER), { ...fine, taper: 0.25 })
    ink.line(shift(C(EAR_INNER), () => 4), { ...fine, a: 0.5, taper: 0.4 })
  }

  // ── Face ──
  ink.hide = union(clear, mHornF, mEar)
  {
    const t = shading(mHead, { rim: 0.1, rimW: 4, shade: 0.26, depth: 30, base: 0.3 })
    const acc = new Field(2)
    // cheek and jaw turn away from the light; brow and eye socket sit in soft shade
    acc.stroke(C(CHEEK), 14, 0.08)
    acc.stroke(C([[500, 392], [518, 422], [522, 458]]), 16, 0.06)
    acc.stroke(C([[414, 402], [432, 397], [455, 401], [470, 410]]), 8, 0.2)
    acc.stroke(C([[438, 428], [452, 442], [458, 460]]), 10, 0.1)
    acc.stroke(C([[352, 470], [366, 476], [388, 476]]), 6, 0.12)
    acc.stroke(C([[362, 438], [380, 452], [394, 470]]), 14, 0.08)
    // the forehead, the bridge of the nose and the top of the muzzle catch the light
    acc.stroke(C([[408, 384], [430, 376], [458, 372], [484, 378]]), 12, -0.14)
    acc.stroke(C([[366, 430], [382, 416], [398, 403]]), 9, -0.12)
    acc.stroke(C([[352, 458], [362, 450]]), 7, -0.08)
    ink.stipple((x, y) => t.at(x, y) + acc.at(x, y) * mHead.at(x, y), [336, 340, 540, 530], { cell: 1.85, r: [0.5, 0.88], max: 0.8 })
    ink.line(C(PROFILE), { ...pen, gap: 2.1, a: 0.72, taper: [0.08, 0.05] })
    ink.line(C(CHIN), { ...pen, gap: 2.1, taper: 0.3 })
    ink.line(C(MOUTH), { ...pen, gap: 1.6, r: 0.9, taper: [0.1, 0.55] })
    ink.line(C(NOSTRIL), { ...pen, gap: 1.3, r: 1.1, taper: 0.3 })
    ink.line(shift(C(NOSTRIL), () => 1.3), { ...pen, gap: 1.5, r: 0.9, taper: 0.4 })
    // eye
    ink.line(C(EYE_UPPER), { ...pen, gap: 1.1, r: 1.05, a: 0.97, taper: [0.1, 0.35] })
    ink.line(shift(C(EYE_UPPER), () => -1.1), { ...pen, gap: 1.3, r: 0.95, taper: [0.15, 0.5] })
    ink.line(shift(C(EYE_UPPER), () => -2.2), { ...pen, gap: 1.6, r: 0.8, a: 0.7, taper: [0.25, 0.6] })
    ink.line(C(EYE_LOWER), { ...pen, gap: 1.5, r: 0.8, taper: 0.25 })
    ink.line(C(EYE_CREASE), { ...fine, gap: 2.0, taper: 0.3 })
    ink.line(C(TEAR), { ...fine, gap: 2.0, taper: [0.1, 0.8] })
    const iris: Pt[] = []
    for (let k = 0; k <= 48; k++) {
      const a = (k / 48) * Math.PI * 2
      iris.push([IRIS.x + Math.cos(a) * IRIS.r, IRIS.y + Math.sin(a) * IRIS.r])
    }
    ink.line(iris.filter((p) => p[1] > 410.5), { ...pen, gap: 1.2, r: 0.85 })
    for (let k = 0; k < 30; k++) {
      const a = R() * Math.PI * 2
      const d = Math.sqrt(R()) * 3.6
      const x = IRIS.x - 0.6 + Math.cos(a) * d
      const y = IRIS.y + 0.4 + Math.sin(a) * d
      if (Math.hypot(x - (IRIS.x + 1.6), y - (IRIS.y - 1.8)) < 1.4) continue // catch-light
      ink.dot(x, y, 0.72, 0.9)
    }
    for (const f of FORELOCK) ink.line(C(f), { ...fine, gap: 2.1, taper: 0.22 })
  }

  // ── Back horn ──
  ink.hide = union(clear, mHornF, mEar, mHead)
  horn(hornBOut, hornBIn, mHornB, 13)

  // ── Beard (in front of the throat) ──
  ink.hide = clear
  for (const l of BEARD) lock(l, 0.44)

  // ── Raised foreleg and its hoof ──
  ink.hide = clear
  limb(legR, mLegR, hoofR, C(LEG_RAISED_SHADE), [210, 620, 400, 810])
  ink.line(C(HOOF_RAISED_SPLIT), { ...fine, a: 0.7, taper: 0.2 })
  ink.line(C([[264, 726], [268, 738], [272, 750], [276, 760]]), { ...fine, taper: 0.35 })
  ink.line(C([[270, 724], [275, 737], [280, 748]]), { ...fine, a: 0.6, taper: 0.35 })
  for (let k = 0; k < 5; k++) {
    const x = 338 + k * 9
    ink.line(C([[x, 690 + k * 8], [x + 3, 702 + k * 8], [x + 2, 714 + k * 8]]), { ...fine, a: 0.6, taper: 0.35 })
  }

  // ── Tucked foreleg ──
  ink.hide = clear
  limb(legT, mLegT, hoofT, C(LEG_TUCKED_SHADE), [340, 785, 500, 985])
  ink.line(C([[436, 930], [444, 945], [451, 961], [456, 975]]), { ...pen, gap: 1.5, taper: 0.2 })

  // ── Mane and chest hair ──
  const behindHead = union(clear, mHead, mEar, mHornF, mHornB)
  ink.hide = behindHead
  const maneTone = mane()

  // ── Body: neck, chest, barrel and tail ──
  const front = union(behindHead, mLegR, mLegT)
  ink.hide = front
  const scaleTone = scales()
  {
    const t = shading(mTorso, { rim: 0.14, rimW: 6, shade: 0.34, depth: 50, base: 0.28 })
    const acc = new Field(2)
    // the belly and the inner curve of the tail are darkest; the shoulder and haunch catch the light
    acc.stroke(C([[470, 842], [540, 870], [600, 886], [628, 902]]), 16, 0.2)
    acc.stroke(C([[641, 910], [646, 960], [643, 1010], [630, 1050], [608, 1084], [578, 1108], [548, 1122]]), 13, 0.06)
    acc.stroke(C([[600, 1128], [640, 1134], [680, 1124], [715, 1104]]), 10, 0.04)
    acc.stroke(C([[706, 700], [730, 745], [752, 795]]), 14, 0.07)
    acc.stroke(C([[402, 700], [394, 740], [404, 788]]), 12, 0.14)
    acc.stroke(C([[420, 760], [460, 790], [500, 830]]), 16, 0.12)
    // the curve under the shoulder, and where the barrel turns into the tail
    acc.stroke(C([[540, 770], [572, 800], [610, 820], [650, 826]]), 14, 0.1)
    acc.stroke(C([[668, 820], [690, 846], [700, 880]]), 14, 0.08)
    acc.dab(690, 770, 40, -0.04)

    const tone = (x: number, y: number) => {
      const m = mTorso.at(x, y)
      if (!m) return 0
      // the mane covers the neck: keep its skin lighter so the strands read
      const under = Math.max(0.45, 1 - maneTone.at(x, y) * 1.1)
      const tail = y > 900 ? 0.58 : 1
      return Math.max(0, t.at(x, y) * under * tail + acc.at(x, y) + scaleTone.at(x, y)) * m
    }
    ink.stipple(tone, [370, 395, 780, 1155], { cell: 1.95, r: [0.5, 0.92], max: 0.8 })
    ink.line(C(BACK_LINE), { ...pen, taper: [0.12, 0.04] })
    ink.line(C(BELLY_LINE), { ...pen, taper: [0.02, 0.15] })
    ink.line(C(CHEST_LINE), { ...fine, taper: 0.3 })
    // the feathery fin down the back of the tail: fine rays fanned between its outer and inner strands
    for (let k = 0; k < 10; k++) {
      const u = k / 9
      const ray = between(C(FRINGE_OUT), C(FRINGE_IN), u, 40)
      ink.line(ray.slice(0, Math.round(40 * (1 - u * 0.2))), { gap: 2.6, r: 0.72, a: 0.55 + 0.2 * Math.sin(k * 1.9) ** 2, jit: 0.25, taper: [0.08, 0.35] })
    }
    for (const f of SMALL_FINS) ink.line(C(f), { ...fine, gap: 1.9, taper: [0.2, 0.1] })
  }

  // ── Caudal fin ──
  ink.hide = union(clear, mTorso)
  fin()

  // ── Waves: curling crests in dotted contours, stippled inside along their undersides, the front ones over the back ──
  const mWaves = new Field(2)
  {
    const mass = union(...WAVE_MASS.map((m) => mask([C(m, true)]))).blur(18)
    const sea = mask([C(SEA, true)]).blur(20)
    const shade = new Field(2)
    const cut = new Field(2)
    const cover = new Field(2)
    const figure = union(clear, mTorso, mFin, mLegT)
    for (const w of WAVES.slice().sort((p, q) => q.z - p.z)) cover.max(wave(w, shade, cut, cover, figure))
    ink.hide = figure
    ink.stipple((x, y) => {
      const m = mass.at(x, y)
      const s = sea.at(x, y)
      const sh = shade.at(x, y)
      if (!m && !s && !sh) return 0
      // between the crests the sea stays pale: only a light spray, thickest close in under the figure
      return (Math.pow(m, 1.6) * 0.13 + s * s * 0.03) * (1 - cut.at(x, y)) + sh
    }, [180, 880, 850, 1310], { cell: 1.9, r: [0.5, 0.88] })
    mWaves.max(mass).max(cover)
    for (let i = 0; i < mWaves.v.length; i++) mWaves.v[i] = mWaves.v[i] > 0.45 ? 1 : 0
    ink.hide = union(figure, mRock, cut)
    foam(union(sea, mass))
  }

  // ── Rock: peaks one in front of another, each lit on its left face and falling into shade on its right ──
  {
    const base = union(clear, mLegR, mLegT, mWaves)
    // its foot sinks into the waves
    const fade = (y: number) => Math.min(1, Math.max(0, (1014 - y) / 70))
    // crumbly, weathered texture: blotches of two sizes
    const grain = (x: number, y: number) => 0.55 + 0.6 * noise(x / 9, y / 6) + 0.35 * (noise(x / 3.2 + 40, y / 3.2) - 0.5)
    for (let i = 0; i < CRAGS.length; i++) {
      const c = CRAGS[i]
      const m = mCrags[i]
      ink.hide = [base, ...mCrags.slice(i + 1)]
      const ridge = C(c.ridge)
      const [rx0, ry0] = ridge[0]
      const [rx1, ry1] = ridge[ridge.length - 1]
      // where the ridge runs at height y (extended straight on past its ends)
      const ridgeX = (y: number) => {
        if (y <= ry0) return rx0
        for (let k = 1; k < ridge.length; k++) {
          const [ax, ay] = ridge[k - 1]
          const [bx, by] = ridge[k]
          if (y <= by) return ax + ((bx - ax) * (y - ay)) / Math.max(1e-6, by - ay)
        }
        return rx1 + ((rx1 - rx0) / Math.max(1e-6, ry1 - ry0)) * (y - ry1)
      }
      const acc = new Field(2)
      // a shadow tucked under each ledge of the right-hand edge, and a dark seam down the ridge
      const right = C(c.right)
      acc.stroke(shift(right, () => -5), 7, 0.2)
      acc.stroke(shift(ridge, () => 3), 5, 0.16)
      const tone = (x: number, y: number) => {
        const k = m.at(x, y)
        if (!k) return 0
        const d = x - ridgeX(y)
        // lit face: pale; shaded face: dark at the ridge, lifting a little toward the far edge (reflected light)
        const face = d < 0 ? 0.3 + 0.12 * Math.max(0, 1 + d / 12) : 0.86 - Math.min(0.22, d * 0.004)
        return (face * grain(x, y) + acc.at(x, y)) * k * fade(y)
      }
      ink.stipple(tone, boxOf(crags[i], 2), { cell: 1.85, r: [0.5, 0.9], max: 0.85 })
      ink.line(C(c.left), { gap: 2.7, r: 0.8, a: 0.5, jit: 0.45, taper: [0.02, 0.3] })
      ink.line(right, { gap: 2.4, r: 0.84, a: 0.62, jit: 0.4, taper: [0.02, 0.3] })
    }
  }

  // ── Halo, axes and far stars (behind everything) ──
  const fig = grow(union(mHead, mEar, mHornB, mHornF, mTorso, mLegR, mLegT, mFin, mRock, mWaves, maneTone), 9)
  ink.hide = union(fig, clear)
  const halo = { gap: 9.6, r: 1.35, a: 0.62, jit: 0, vary: 0.08 }
  ink.line(C(HALO_OUTER), halo)
  ink.line(C(HALO_INNER_L), { ...halo, taper: [0, 0.15] })
  ink.line(C(HALO_INNER_R), { ...halo, taper: [0.1, 0] })
  for (const [a, b] of AXES) ink.line([a, b], { ...halo, gap: 9.8, r: 1.4, a: 0.72 })
  ink.hide = null
  for (const [x, y] of AXIS_DIAMONDS) for (let k = 0; k < 4; k++) ink.dot(x + [0, 2.6, 0, -2.6][k], y + [-2.6, 0, 2.6, 0][k], 0.9, 0.85)
  for (const [x, y, r] of SPECKS) ink.dot(x, y, r, 0.9)

  cache = ink.done()
  return cache

  // ── Element painters ──────────────────────────────────────────────────────

  /** Ridged horn: light stipple, fine rings across it, and dense contours that meet at the tip. */
  function horn(out: Pt[], inn: Pt[], m: Field, rings: number) {
    const t = shading(m, { rim: 0.2, rimW: 2.5, shade: 0.4, depth: 10, base: 0.1 })
    const grooves = new Field(2)
    const N = 80
    const O = evenly(out, N)
    const I = evenly(inn, N)
    const ringLines: Pt[][] = []
    for (let k = 0; k < rings; k++) {
      // rings bunch up toward the tip and stop short of it
      const s = Math.pow((k + 0.7) / rings, 1.15) * 0.78
      const i = Math.min(N - 2, Math.round(s * (N - 1)))
      const o = O[i]
      const n = I[i]
      const dx = O[i + 1][0] - O[i][0] + I[i + 1][0] - I[i][0]
      const dy = O[i + 1][1] - O[i][1] + I[i + 1][1] - I[i][1]
      const l = Math.hypot(dx, dy) || 1
      const bow = 3 + (1 - s) * 3
      const mid: Pt = [(o[0] + n[0]) / 2 + (dx / l) * bow, (o[1] + n[1]) / 2 + (dy / l) * bow]
      const ring = C([o, mid, n])
      ringLines.push(ring)
      // each ring casts a little shade just behind it (toward the base)
      grooves.stroke(shift(ring, () => -2.2), 4.5, 0.14)
    }
    ink.stipple((x, y) => t.at(x, y) + grooves.at(x, y) * m.at(x, y), boxOf([...out, ...inn], 4), { cell: 2.05 })
    for (const r of ringLines) ink.line(r, { gap: 1.9, r: 0.78, a: 0.68, jit: 0.22, taper: 0.1 })
    ink.line(out, { gap: 1.8, r: 0.95, a: 0.92, jit: 0.18, taper: [0.04, 0] })
    ink.line(inn, { gap: 1.8, r: 0.95, a: 0.92, jit: 0.18, taper: [0.08, 0] })
    ink.line(shift(inn, () => 1.4), { gap: 2.2, r: 0.8, a: 0.6, jit: 0.2, taper: [0.1, 0.2] })
  }

  /** A strand-by-strand lock of hair, with its tip curling. */
  function lock(l: Lock, a: number) {
    // the whole lock waves gently as it falls
    const ph0 = R() * Math.PI * 2
    const c = shift(C(l.c), (t) => Math.sin(t * 9 + ph0) * 2.6 * Math.min(1, t * 3))
    const n = l.n
    for (let k = 0; k < n; k++) {
      const u = n === 1 ? 0 : k / (n - 1) - 0.5
      const ph = R() * Math.PI * 2
      const amp = 0.5 + R() * 1.1
      let strand = shift(c, (t) => u * l.w * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.92)) + amp * Math.sin(t * 8 + ph))
      // strands start and end at slightly different places along the lock
      const s0 = R() * 0.1
      const s1 = 1 - R() * 0.12
      strand = strand.slice(Math.floor(s0 * strand.length), Math.ceil(s1 * strand.length))
      if (l.curl && strand.length > 6) strand = withCurl(strand, l.curl, 3 + R() * 3 + Math.abs(u) * 5)
      ink.line(strand, { gap: 2.45 + R() * 0.5, r: 0.8 + R() * 0.12, a: (l.a ?? a) * (0.8 + R() * 0.2), jit: 0.3, taper: [0.15, 0.25] })
    }
  }

  function withCurl(strand: Pt[], dir: number, r: number) {
    const end = frameAt(strand, 1)
    const cx = end.x + end.nx * r * dir
    const cy = end.y + end.ny * r * dir
    const a0 = Math.atan2(end.y - cy, end.x - cx)
    const out = strand.slice()
    for (let q = 1; q <= 12; q++) {
      const ang = a0 + dir * q * 0.4
      const rr = r * (1 - q * 0.04)
      out.push([cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr])
    }
    return out
  }

  /**
   * The mane: locks of 4–8 strands that follow the guide curves down the neck in long S-waves,
   * with the outermost ones flicking into curls. Returns a soft map of where the hair lies.
   */
  function mane() {
    const box: [number, number, number, number] = [370, 380, 720, 740]
    const dir = flowField(MANE_GUIDES.map((g) => C(g)), box)
    const lie = new Field(2)
    const region = mask([C([[518, 400], [560, 394], [604, 398], [632, 418], [656, 452], [672, 492], [678, 532], [684, 572], [694, 612], [694, 650], [672, 666], [630, 674], [590, 680], [550, 688], [510, 694], [470, 704], [436, 716], [404, 724], [388, 700], [386, 668], [390, 636], [398, 606], [412, 578], [430, 552], [452, 530], [478, 516], [498, 500], [512, 476], [520, 448]], true)])
    for (const [sx, sy, len] of MANE_ROOTS) {
      const n = 4 + Math.floor(R() * 4)
      const spread = 2.6 + R() * 1.0
      const phase = R() * Math.PI * 2
      const wav = 2 + R() * 3
      const L = len * (0.8 + R() * 0.35)
      const curlEnd = sx > 590 || (sy > 560 && sx > 620) ? 1 : sx < 470 ? -1 : 0
      // the centre line of the lock
      const path: Pt[] = [[sx, sy]]
      let x = sx
      let y = sy
      for (let d = 0; d < L; d += 2) {
        const [tx, ty] = dir(x, y)
        const wob = Math.sin(d * 0.1 + phase) * 0.55 + Math.sin(d * 0.037 + phase * 1.7) * 0.2
        x += (tx - ty * wob) * 2
        y += (ty + tx * wob) * 2
        if (region.at(x, y) < 0.5) break
        path.push([x, y])
      }
      if (path.length < 8) continue
      lie.stroke(path, 10, 0.5)
      for (let k = 0; k < n; k++) {
        const u = k - (n - 1) / 2
        const ph = R() * Math.PI * 2
        let strand = shift(path, (t) => u * spread * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, 0.15 + t))) + Math.sin(t * wav + ph) * 0.9)
        const s0 = Math.floor(R() * 0.12 * strand.length)
        const s1 = Math.ceil((1 - R() * 0.15) * strand.length)
        strand = strand.slice(s0, s1)
        if (strand.length < 6) continue
        if (curlEnd && R() < 0.8) strand = withCurl(strand, curlEnd, 3 + R() * 4 + Math.abs(u) * 1.2)
        ink.line(strand, { gap: 2.5 + R() * 0.5, r: 0.72 + R() * 0.12, a: 0.4 + R() * 0.2, jit: 0.3, taper: [0.2, 0.3] })
      }
    }
    // shade between the locks: a light stipple that gathers where the hair is thickest
    lie.blur(4)
    ink.stipple((x, y) => Math.max(0, Math.min(0.7, lie.at(x, y)) - 0.15) * 0.18 * region.at(x, y), box, { cell: 2.5 })
    return lie
  }

  /**
   * A leg: a full stipple body (darker along its underside, lit along its top), a soft contour, and a hoof that
   * darkens toward its sole, with a pale band at the coronet where it meets the leg.
   */
  function limb(outline: Pt[], m: Field, hoof: Pt[], under: Pt[], box: [number, number, number, number]) {
    const t = shading(m, { rim: 0.16, rimW: 5, shade: 0.36, depth: 16, base: 0.3 })
    const acc = new Field(2)
    acc.stroke(shift(under, () => -5), 10, 0.16)
    acc.stroke(shift(under, () => -14), 8, -0.06)
    const mh = mask([hoof])
    const [, hy0, , hy1] = boxOf(hoof, 0)
    const sole = (y: number) => 0.16 + 0.44 * Math.min(1, Math.max(0, (y - hy0) / (hy1 - hy0)))
    ink.stipple((x, y) => {
      const h = mh.at(x, y)
      return (t.at(x, y) * (1 - h * 0.5) + (acc.at(x, y) + h * sole(y)) * m.at(x, y))
    }, box, { cell: 1.9, r: [0.5, 0.92], max: 0.8 })
    ink.line(outline, { gap: 2.4, r: 0.84, a: 0.62, jit: 0.24, taper: [0.03, 0.05] })
    ink.line(hoof, { gap: 2.0, r: 0.9, a: 0.8, jit: 0.2 })
  }

  /** Scales on the fish tail: arcs laid around a curving tube, each with a shaded rim. Returns their tone. */
  function scales() {
    const spine = C(TAIL_SPINE)
    const tone = new Field(2)
    const hw = (t: number) => {
      const f = t * (TAIL_HALF.length - 1)
      const i = Math.min(TAIL_HALF.length - 2, Math.floor(f))
      return TAIL_HALF[i] + (TAIL_HALF[i + 1] - TAIL_HALF[i]) * (f - i)
    }
    // precompute the spine's frames once
    const F = Array.from({ length: 401 }, (_, i) => frameAt(spine, i / 400))
    const at = (t: number, th: number): Pt => {
      const f = F[Math.max(0, Math.min(400, Math.round(t * 400)))]
      const w = hw(t)
      return [f.x + f.nx * w * Math.sin(th), f.y + f.ny * w * Math.sin(th)]
    }
    const total = walk(spine, 1).length
    const keep = (x: number, y: number) => mTorso.at(x, y) > 0.6
    let t = 0.075
    let row = 0
    while (t < 0.86) {
      const w = hw(t)
      const size = Math.max(7, w * 0.4)
      const dT = (size * 0.6) / total
      const cols = 8
      const dth = Math.PI / cols
      const fadeIn = Math.min(1, (t - 0.075) / 0.05)
      for (let c = -cols; c <= cols; c++) {
        const th = (c + (row % 2 ? 0.5 : 0)) * dth
        if (Math.abs(th) > Math.PI / 2 - dth * 0.25) continue
        // each scale is a little different, as if drawn by hand
        const arc: Pt[] = []
        const ot = (R() - 0.5) * dT * 0.3
        const oth = (R() - 0.5) * dth * 0.18
        const k = 0.9 + R() * 0.2
        for (let q = 0; q <= 14; q++) {
          const ph = -Math.PI / 2 + (q / 14) * Math.PI
          arc.push(at(t + ot + dT * 1.3 * k * Math.cos(ph), th + oth + (dth / 2) * 1.06 * k * Math.sin(ph)))
        }
        // the inner side of the tail is in deep shade, so its scales sink into the stipple there
        const lit = th > 0 ? 1 - 0.55 * Math.sin(th) : 1 - 0.25 * Math.sin(-th)
        ink.line(arc, { gap: 2.25, r: 0.78, a: 0.6 * lit * fadeIn, jit: 0.3, taper: 0.2, keep })
        tone.stroke(shift(arc, () => -2.5), 3.5, 0.11 * fadeIn)
      }
      t += dT
      row++
    }
    return tone
  }

  /** Caudal fin: two fans of fine rays curving out from the root, darkest where they gather, with a crisp sickle edge. */
  function fin() {
    const [rx, ry] = FIN_ROOT
    const acc = new Field(2)
    // darkest where the rays gather at the root, and along the sickle edge and the lower lobe's outer edge
    acc.dab(rx - 6, ry, 34, 0.4)
    acc.dab(rx - 40, ry - 20, 50, 0.12)
    acc.dab(rx - 30, ry + 40, 44, 0.12)
    acc.stroke(shift(finUnder, () => -6), 10, 0.08)
    acc.stroke(shift(finTop.slice(0, Math.floor(finTop.length * 0.6)), () => 5), 8, 0.12)
    acc.stroke(shift(finLOut, () => 6), 10, 0.14, (t) => Math.min(1, t * 3))
    const t = shading(mFin, { rim: 0.1, rimW: 4, shade: 0.3, depth: 22, base: 0.28 })
    ink.stipple((x, y) => t.at(x, y) + acc.at(x, y) * mFin.at(x, y), [290, 975, 560, 1325], { cell: 2.0, r: [0.5, 0.88], max: 0.9 })

    /**
     * Rays from the root to points along a free edge. Each one bends between the fan's first and last rays
     * (`first` and `last`, both running out from the root), then is drawn onto its own point of the edge.
     */
    const fan = (edge: Pt[], first: Pt[], last: Pt[], n: number, keep: Field) => {
      const E = evenly(edge, n)
      const M = 60
      const A = evenly(first, M)
      const B = evenly(last, M)
      for (let k = 0; k < n; k++) {
        const u = k / (n - 1)
        const ex = A[M - 1][0] * (1 - u) + B[M - 1][0] * u
        const ey = A[M - 1][1] * (1 - u) + B[M - 1][1] * u
        // each ray bows a little differently, as if drawn by hand
        const bow = (R() - 0.5) * 2.4
        const pts: Pt[] = []
        for (let i = 0; i < M; i++) {
          const v = i / (M - 1)
          const w = v * v
          const b = Math.sin(Math.PI * v) * bow
          const x = A[i][0] * (1 - u) + B[i][0] * u + (E[k][0] - ex) * w
          const y = A[i][1] * (1 - u) + B[i][1] * u + (E[k][1] - ey) * w
          const tx = (B[i][0] - A[i][0]) * 0.02
          const ty = (B[i][1] - A[i][1]) * 0.02
          pts.push([x + tx * b, y + ty * b])
        }
        // only every third ray runs right into the root, so the rays don't clot there
        const start = k % 3 ? Math.floor(M * (0.1 + R() * 0.12)) : 0
        const a = 0.66 * (0.72 + 0.28 * Math.sin(k * 2.4) ** 2)
        ink.line(pts.slice(start), { gap: 2.5, r: 0.8, a, jit: 0.24, taper: [0.08, 0.3], press: (t) => 1 - 0.3 * t, keep: (x, y) => keep.at(x, y) > 0.5 })
      }
    }
    fan(finTop, finUnder.slice().reverse(), finSpine.slice().reverse(), 26, mFinU)
    const lowerEdge = finLOut.slice(Math.floor(finLOut.length * 0.1))
    fan(lowerEdge, C([FIN_ROOT, lowerEdge[0]]), finLIn.slice().reverse(), 21, mFinL)

    // the sickle edge of the upper fan is crisp; the rest of the outline is soft
    const k = Math.floor(finTop.length * 0.55)
    ink.line(finTop.slice(0, k), { gap: 1.85, r: 1.0, a: 0.92, jit: 0.16, taper: [0.02, 0.4] })
    ink.line(finTop.slice(k - 4), { gap: 2.6, r: 0.8, a: 0.55, jit: 0.2, taper: [0.3, 0.05] })
    ink.line(finSpine, { gap: 2.3, r: 0.85, a: 0.72, jit: 0.18, taper: [0.05, 0.2] })
    ink.line(finUnder, { gap: 2.7, r: 0.75, a: 0.42, jit: 0.2, taper: [0.2, 0.05] })
    ink.line(finLOut, { gap: 2.2, r: 0.88, a: 0.78, jit: 0.18, taper: [0.15, 0.03] })
    ink.line(finLIn, { gap: 2.5, r: 0.8, a: 0.6, jit: 0.18, taper: [0.03, 0.25] })
  }

  /** A wave: one tube, or a stack of them nested round the same eye (the innermost in front). Returns its coverage. */
  function wave(wv: Wave, shade: Field, cut: Field, cover: Field, figure: Field) {
    const a0 = (wv.a * Math.PI) / 180
    const full = C([...wv.tail, [wv.x + Math.cos(a0) * wv.r, wv.y + Math.sin(a0) * wv.r]])
    // only the last stretch of the sweep shows before the crest curls over
    const keep = Math.max(2, Math.round((wv.r * 1.5 + 26) / 1.5))
    const tail = full.slice(Math.max(0, full.length - keep))
    const gap = Math.max(6, wv.w * 0.75)
    const drop = wv.r * 0.6
    const got = new Field(2)
    for (let k = 0; k < (wv.nest ?? 1); k++) {
      const off = k * (wv.w + gap)
      ink.hide = [figure, cover, got]
      const t = k ? shift(tail, () => -wv.dir * off) : tail
      got.max(tube({ ...wv, r: wv.r + off, turns: wv.turns - k * 0.32, w: wv.w * (1 - k * 0.06) }, t, drop, shade, cut, [cover, got]))
    }
    return got
  }

  /**
   * One wave tube: its dotted outline sweeps along the tail, curls into the spiral (whose radius falls by `drop` a turn)
   * and closes in a rounded tip. Inside, stipple hugs the outer edge and thins toward the inner one, heaviest on the
   * underside of the curl, so each crest reads as a rolling, shaded band. Its coverage goes into `cut` (keeping the
   * sea's spray out of it) and its tone into `shade`, only where nothing in front (`front`) hides them. Returns its
   * coverage.
   */
  function tube(wv: Wave, tail: Pt[], drop: number, shade: Field, cut: Field, front: Field[]) {
    const side = wv.dir
    const a0 = (wv.a * Math.PI) / 180
    const cx = wv.x
    const cy = wv.y
    const N = Math.ceil(wv.turns * 100)
    const spiral: Pt[] = []
    for (let q = 1; q <= N; q++) {
      const s = q / N
      // the crest holds its size most of the way round, then tightens into the eye
      const rr = wv.r - drop * Math.pow(s, 2.2)
      const th = a0 + side * s * wv.turns * Math.PI * 2
      spiral.push([cx + Math.cos(th) * rr, cy + Math.sin(th) * rr])
    }
    const P = tail
    const line = [...P, ...spiral]
    const total = Math.max(1, walk(line, 1).length)
    const tEnd = walk(P, 1).length / total
    const width = (t: number) => (t < tEnd ? wv.w * (0.78 + 0.22 * Math.min(1, t / tEnd)) : wv.w * (1 - 0.42 * ((t - tEnd) / (1 - tEnd))))
    const outer = shift(line, (t) => -side * width(t) * 0.5)
    const inner = shift(line, (t) => side * width(t) * 0.5)
    // rounded tip
    const e = frameAt(line, 1)
    const hw = width(1) * 0.5
    const cap: Pt[] = []
    for (let q = 1; q < 10; q++) {
      const u = Math.cos(Math.PI * (q / 10))
      const v = Math.sin(Math.PI * (q / 10))
      // from the outer edge, round the front, to the inner edge
      cap.push([e.x + (e.ty * side * u + e.tx * v) * hw, e.y + (-e.tx * side * u + e.ty * v) * hw])
    }
    const outline = [...outer, ...cap, ...inner.slice().reverse()]
    const fade = (tEnd * 0.35 * outer.length) / (outer.length + cap.length)
    ink.line([...outer, ...cap], { gap: 2.7, r: 0.88, a: 0.76, jit: 0.24, taper: [fade, 0] })
    ink.line(inner, { gap: 3.0, r: 0.78, a: 0.46, jit: 0.26, taper: [tEnd * 0.4, 0.06] })

    // Inside the tube: a crescent of stipple along the outer edge, densest where that edge faces down (and a little
    // left), away from the light, then a lighter second band, leaving the inner edge of the tube pale.
    const band = new Field(2)
    const under = (t: number) => {
      const f = frameAt(line, t)
      const ox = -side * f.nx
      const oy = -side * f.ny
      const fall = Math.max(0, ox * -0.34 + oy * 0.94)
      return (0.22 + 0.78 * fall) * Math.min(1, t / Math.max(0.05, tEnd * 0.8))
    }
    band.stroke(shift(line, (t) => -side * (width(t) * 0.5 - 2.8)), 5.2, 0.36, under)
    band.stroke(shift(line, (t) => -side * (width(t) * 0.5 - 7.5)), 7, 0.15, under)
    const local = new Field(2)
    const hollow: Pt[] = []
    const rh = Math.max(3, wv.r - wv.w * 0.4)
    for (let q = 0; q < 40; q++) hollow.push([cx + Math.cos((q / 40) * Math.PI * 2) * rh, cy + Math.sin((q / 40) * Math.PI * 2) * rh])
    const mh = mask([hollow]).blur(3)
    for (let k = 0; k < mh.v.length; k++) mh.v[k] *= 0.07
    local.max(mh)
    const ribbon = mask([outline])
    for (let k = 0; k < ribbon.v.length; k++) band.v[k] *= ribbon.v[k]
    local.max(band)
    for (const f of [local, ribbon]) {
      if (!f.box) continue
      const dst = f === local ? shade : cut
      const [i0, j0, i1, j1] = f.box
      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          const k = j * f.w + i
          if (!f.v[k]) continue
          let hid = 0
          for (const g of front) hid = Math.max(hid, g.v[k])
          const v = f.v[k] * (1 - Math.min(1, hid))
          if (f === local) dst.v[k] += v
          else if (v > dst.v[k]) dst.v[k] = v
        }
      }
      dst.touch(i0, j0, i1, j1)
    }
    const disc: Pt[] = []
    for (let q = 0; q < 48; q++) disc.push([cx + Math.cos((q / 48) * Math.PI * 2) * (wv.r + wv.w * 0.5), cy + Math.sin((q / 48) * Math.PI * 2) * (wv.r + wv.w * 0.5)])
    return union(mask([disc]), mask([outline]))
  }

  /** Spray and foam: loose dots scattered through the sea, thinning out toward its edge. */
  function foam(sea: Field) {
    for (let k = 0; k < 2200; k++) {
      const x = 180 + R() * 670
      const y = 900 + R() * 410
      const s = sea.at(x, y)
      if (R() > s * 0.36) continue
      ink.dot(x, y, 0.55 + R() * 0.3, 0.28 + R() * 0.32)
    }
  }
}
