/* Chinese measure words (量词) and noun practice data. */
(function (root) {
  'use strict';

  root.MEASURE_WORDS_DATA = {
    classifiers: [
  {
    "zh": "个",
    "pinyin": "gè",
    "en": "general classifier for people, things, and ideas",
    "rank": 1,
    "top": true
  },
  {
    "zh": "位",
    "pinyin": "wèi",
    "en": "polite classifier for people",
    "rank": 2,
    "top": true
  },
  {
    "zh": "只",
    "pinyin": "zhī",
    "en": "animals, birds, and one of a pair",
    "rank": 3,
    "top": true
  },
  {
    "zh": "本",
    "pinyin": "běn",
    "en": "books, notebooks, and bound volumes",
    "rank": 4,
    "top": true
  },
  {
    "zh": "张",
    "pinyin": "zhāng",
    "en": "flat objects: paper, tables, beds, tickets",
    "rank": 5,
    "top": true
  },
  {
    "zh": "条",
    "pinyin": "tiáo",
    "en": "long flexible things: rivers, roads, pants, fish",
    "rank": 6,
    "top": true
  },
  {
    "zh": "件",
    "pinyin": "jiàn",
    "en": "clothing items, matters, and pieces",
    "rank": 7,
    "top": true
  },
  {
    "zh": "台",
    "pinyin": "tái",
    "en": "machines, devices, and performances",
    "rank": 8,
    "top": true
  },
  {
    "zh": "辆",
    "pinyin": "liàng",
    "en": "wheeled vehicles",
    "rank": 9,
    "top": true
  },
  {
    "zh": "家",
    "pinyin": "jiā",
    "en": "families, businesses, and institutions",
    "rank": 10,
    "top": true
  },
  {
    "zh": "间",
    "pinyin": "jiān",
    "en": "rooms",
    "rank": 11,
    "top": false
  },
  {
    "zh": "把",
    "pinyin": "bǎ",
    "en": "objects with a handle; handfuls",
    "rank": 12,
    "top": false
  },
  {
    "zh": "笔",
    "pinyin": "bǐ",
    "en": "sums of money and transactions",
    "rank": 13,
    "top": false
  },
  {
    "zh": "床",
    "pinyin": "chuáng",
    "en": "beds, quilts, and blankets",
    "rank": 14,
    "top": false
  },
  {
    "zh": "团",
    "pinyin": "tuán",
    "en": "balls, masses, and groups",
    "rank": 15,
    "top": false
  },
  {
    "zh": "杯",
    "pinyin": "bēi",
    "en": "cups of liquid",
    "rank": 16,
    "top": false
  },
  {
    "zh": "瓶",
    "pinyin": "píng",
    "en": "bottles of liquid",
    "rank": 17,
    "top": false
  },
  {
    "zh": "份",
    "pinyin": "fèn",
    "en": "portions, copies, newspapers, and documents",
    "rank": 18,
    "top": false
  },
  {
    "zh": "次",
    "pinyin": "cì",
    "en": "occurrences; times",
    "rank": 19,
    "top": false
  },
  {
    "zh": "场",
    "pinyin": "chǎng / cháng",
    "en": "events, matches, performances (chǎng); rain, illness, experiences (cháng)",
    "rank": 20,
    "top": false
  },
  {
    "zh": "双",
    "pinyin": "shuāng",
    "en": "pairs of shoes, socks, chopsticks, hands",
    "rank": 21,
    "top": false
  },
  {
    "zh": "对",
    "pinyin": "duì",
    "en": "matched pairs: couples, earrings, wings",
    "rank": 22,
    "top": false
  },
  {
    "zh": "套",
    "pinyin": "tào",
    "en": "sets, outfits, and apartments",
    "rank": 23,
    "top": false
  },
  {
    "zh": "座",
    "pinyin": "zuò",
    "en": "buildings, mountains, bridges, and statues",
    "rank": 24,
    "top": false
  },
  {
    "zh": "所",
    "pinyin": "suǒ",
    "en": "institutions such as schools and hospitals",
    "rank": 25,
    "top": false
  },
  {
    "zh": "部",
    "pinyin": "bù",
    "en": "films, literary works, and some machines/phones",
    "rank": 26,
    "top": false
  },
  {
    "zh": "篇",
    "pinyin": "piān",
    "en": "articles, essays, and written pieces",
    "rank": 27,
    "top": false
  },
  {
    "zh": "首",
    "pinyin": "shǒu",
    "en": "songs and poems",
    "rank": 28,
    "top": false
  },
  {
    "zh": "句",
    "pinyin": "jù",
    "en": "sentences and utterances",
    "rank": 29,
    "top": false
  },
  {
    "zh": "道",
    "pinyin": "dào",
    "en": "dishes, questions, beams, and streaks",
    "rank": 30,
    "top": false
  },
  {
    "zh": "项",
    "pinyin": "xiàng",
    "en": "tasks, items, and policies",
    "rank": 31,
    "top": false
  },
  {
    "zh": "层",
    "pinyin": "céng",
    "en": "layers and floors",
    "rank": 32,
    "top": false
  },
  {
    "zh": "排",
    "pinyin": "pái",
    "en": "rows",
    "rank": 33,
    "top": false
  },
  {
    "zh": "群",
    "pinyin": "qún",
    "en": "groups of people or animals",
    "rank": 34,
    "top": false
  },
  {
    "zh": "批",
    "pinyin": "pī",
    "en": "batches",
    "rank": 35,
    "top": false
  },
  {
    "zh": "组",
    "pinyin": "zǔ",
    "en": "groups and sets",
    "rank": 36,
    "top": false
  },
  {
    "zh": "串",
    "pinyin": "chuàn",
    "en": "strings and skewers",
    "rank": 37,
    "top": false
  },
  {
    "zh": "束",
    "pinyin": "shù",
    "en": "bundles and bouquets",
    "rank": 38,
    "top": false
  },
  {
    "zh": "捆",
    "pinyin": "kǔn",
    "en": "bundles tied together",
    "rank": 39,
    "top": false
  },
  {
    "zh": "包",
    "pinyin": "bāo",
    "en": "packs and packets",
    "rank": 40,
    "top": false
  },
  {
    "zh": "袋",
    "pinyin": "dài",
    "en": "bags and sacks",
    "rank": 41,
    "top": false
  },
  {
    "zh": "盒",
    "pinyin": "hé",
    "en": "boxes",
    "rank": 42,
    "top": false
  },
  {
    "zh": "箱",
    "pinyin": "xiāng",
    "en": "cases and boxes",
    "rank": 43,
    "top": false
  },
  {
    "zh": "罐",
    "pinyin": "guàn",
    "en": "cans and jars",
    "rank": 44,
    "top": false
  },
  {
    "zh": "桶",
    "pinyin": "tǒng",
    "en": "buckets and barrels",
    "rank": 45,
    "top": false
  },
  {
    "zh": "碗",
    "pinyin": "wǎn",
    "en": "bowls of food or liquid",
    "rank": 46,
    "top": false
  },
  {
    "zh": "盘",
    "pinyin": "pán",
    "en": "plates, games, and reels",
    "rank": 47,
    "top": false
  },
  {
    "zh": "碟",
    "pinyin": "dié",
    "en": "small dishes",
    "rank": 48,
    "top": false
  },
  {
    "zh": "壶",
    "pinyin": "hú",
    "en": "pots and kettles",
    "rank": 49,
    "top": false
  },
  {
    "zh": "勺",
    "pinyin": "sháo",
    "en": "spoonfuls",
    "rank": 50,
    "top": false
  },
  {
    "zh": "滴",
    "pinyin": "dī",
    "en": "drops of liquid",
    "rank": 51,
    "top": false
  },
  {
    "zh": "片",
    "pinyin": "piàn",
    "en": "slices, tablets, and flat areas",
    "rank": 52,
    "top": false
  },
  {
    "zh": "块",
    "pinyin": "kuài",
    "en": "pieces, lumps, and yuan",
    "rank": 53,
    "top": false
  },
  {
    "zh": "封",
    "pinyin": "fēng",
    "en": "letters and sealed items",
    "rank": 54,
    "top": false
  },
  {
    "zh": "种",
    "pinyin": "zhǒng",
    "en": "kinds and types",
    "rank": 55,
    "top": false
  },
  {
    "zh": "段",
    "pinyin": "duàn",
    "en": "segments, paragraphs, and periods",
    "rank": 56,
    "top": false
  },
  {
    "zh": "根",
    "pinyin": "gēn",
    "en": "long rigid objects",
    "rank": 57,
    "top": false
  },
  {
    "zh": "支",
    "pinyin": "zhī",
    "en": "pens, rods, and slender objects",
    "rank": 58,
    "top": false
  },
  {
    "zh": "枝",
    "pinyin": "zhī",
    "en": "branches and stemmed flowers",
    "rank": 59,
    "top": false
  },
  {
    "zh": "丝",
    "pinyin": "sī",
    "en": "threads and tiny wisps",
    "rank": 60,
    "top": false
  },
  {
    "zh": "缕",
    "pinyin": "lǚ",
    "en": "wisps and strands",
    "rank": 61,
    "top": false
  },
  {
    "zh": "股",
    "pinyin": "gǔ",
    "en": "streams, smells, gusts, and strength",
    "rank": 62,
    "top": false
  },
  {
    "zh": "阵",
    "pinyin": "zhèn",
    "en": "gusts, bursts, and spells",
    "rank": 63,
    "top": false
  },
  {
    "zh": "番",
    "pinyin": "fān",
    "en": "bouts and turns of action (formal)",
    "rank": 64,
    "top": false
  },
  {
    "zh": "通",
    "pinyin": "tōng",
    "en": "telephone calls and lessons",
    "rank": 65,
    "top": false
  },
  {
    "zh": "下",
    "pinyin": "xià",
    "en": "brief actions; times",
    "rank": 66,
    "top": false
  },
  {
    "zh": "回",
    "pinyin": "huí",
    "en": "occurrences; times",
    "rank": 67,
    "top": false
  },
  {
    "zh": "趟",
    "pinyin": "tàng",
    "en": "trips and journeys",
    "rank": 68,
    "top": false
  },
  {
    "zh": "遍",
    "pinyin": "biàn",
    "en": "complete repetitions; times",
    "rank": 69,
    "top": false
  },
  {
    "zh": "顿",
    "pinyin": "dùn",
    "en": "meals and scoldings",
    "rank": 70,
    "top": false
  },
  {
    "zh": "夜",
    "pinyin": "yè",
    "en": "nights",
    "rank": 71,
    "top": false
  },
  {
    "zh": "晚",
    "pinyin": "wǎn",
    "en": "evenings",
    "rank": 72,
    "top": false
  },
  {
    "zh": "周",
    "pinyin": "zhōu",
    "en": "weeks",
    "rank": 73,
    "top": false
  },
  {
    "zh": "天",
    "pinyin": "tiān",
    "en": "days",
    "rank": 74,
    "top": false
  },
  {
    "zh": "日",
    "pinyin": "rì",
    "en": "days (formal/written)",
    "rank": 75,
    "top": false
  },
  {
    "zh": "年",
    "pinyin": "nián",
    "en": "years",
    "rank": 76,
    "top": false
  },
  {
    "zh": "载",
    "pinyin": "zǎi",
    "en": "years (literary)",
    "rank": 77,
    "top": false
  },
  {
    "zh": "秒",
    "pinyin": "miǎo",
    "en": "seconds",
    "rank": 78,
    "top": false
  },
  {
    "zh": "分",
    "pinyin": "fēn",
    "en": "minutes; points; hundredths",
    "rank": 79,
    "top": false
  },
  {
    "zh": "刻",
    "pinyin": "kè",
    "en": "quarter-hours; moments",
    "rank": 80,
    "top": false
  },
  {
    "zh": "岁",
    "pinyin": "suì",
    "en": "years of age",
    "rank": 81,
    "top": false
  },
  {
    "zh": "届",
    "pinyin": "jiè",
    "en": "sessions and graduating classes",
    "rank": 82,
    "top": false
  },
  {
    "zh": "任",
    "pinyin": "rèn",
    "en": "terms of office",
    "rank": 83,
    "top": false
  },
  {
    "zh": "期",
    "pinyin": "qī",
    "en": "issues and periods",
    "rank": 84,
    "top": false
  },
  {
    "zh": "宿",
    "pinyin": "sù",
    "en": "nights of lodging",
    "rank": 85,
    "top": false
  },
  {
    "zh": "堂",
    "pinyin": "táng",
    "en": "classes and sessions",
    "rank": 86,
    "top": false
  },
  {
    "zh": "节",
    "pinyin": "jié",
    "en": "sections, lessons, and batteries",
    "rank": 87,
    "top": false
  },
  {
    "zh": "页",
    "pinyin": "yè",
    "en": "pages",
    "rank": 88,
    "top": false
  },
  {
    "zh": "章",
    "pinyin": "zhāng",
    "en": "chapters",
    "rank": 89,
    "top": false
  },
  {
    "zh": "册",
    "pinyin": "cè",
    "en": "volumes and copies of books",
    "rank": 90,
    "top": false
  },
  {
    "zh": "卷",
    "pinyin": "juǎn",
    "en": "rolls and scrolls",
    "rank": 91,
    "top": false
  },
  {
    "zh": "幅",
    "pinyin": "fú",
    "en": "paintings and pieces of cloth",
    "rank": 92,
    "top": false
  },
  {
    "zh": "帧",
    "pinyin": "zhēn",
    "en": "frames (photos, animation)",
    "rank": 93,
    "top": false
  },
  {
    "zh": "面",
    "pinyin": "miàn",
    "en": "mirrors, flags, and walls",
    "rank": 94,
    "top": false
  },
  {
    "zh": "顶",
    "pinyin": "dǐng",
    "en": "hats and tents",
    "rank": 95,
    "top": false
  },
  {
    "zh": "枚",
    "pinyin": "méi",
    "en": "small coins, medals, and stamps",
    "rank": 96,
    "top": false
  },
  {
    "zh": "颗",
    "pinyin": "kē",
    "en": "small round objects",
    "rank": 97,
    "top": false
  },
  {
    "zh": "粒",
    "pinyin": "lì",
    "en": "grains and pills",
    "rank": 98,
    "top": false
  },
  {
    "zh": "丸",
    "pinyin": "wán",
    "en": "pills",
    "rank": 99,
    "top": false
  },
  {
    "zh": "剂",
    "pinyin": "jì",
    "en": "doses of medicine",
    "rank": 100,
    "top": false
  },
  {
    "zh": "服",
    "pinyin": "fú",
    "en": "doses of Chinese medicine",
    "rank": 101,
    "top": false
  },
  {
    "zh": "味",
    "pinyin": "wèi",
    "en": "ingredients in medicine",
    "rank": 102,
    "top": false
  },
  {
    "zh": "贴",
    "pinyin": "tiē",
    "en": "patches (medicated plaster)",
    "rank": 103,
    "top": false
  },
  {
    "zh": "株",
    "pinyin": "zhū",
    "en": "plants and trees",
    "rank": 104,
    "top": false
  },
  {
    "zh": "棵",
    "pinyin": "kē",
    "en": "trees and plants",
    "rank": 105,
    "top": false
  },
  {
    "zh": "丛",
    "pinyin": "cóng",
    "en": "clusters of plants",
    "rank": 106,
    "top": false
  },
  {
    "zh": "簇",
    "pinyin": "cù",
    "en": "clusters and bunches",
    "rank": 107,
    "top": false
  },
  {
    "zh": "朵",
    "pinyin": "duǒ",
    "en": "flowers and clouds",
    "rank": 108,
    "top": false
  },
  {
    "zh": "瓣",
    "pinyin": "bàn",
    "en": "petals and cloves",
    "rank": 109,
    "top": false
  },
  {
    "zh": "盆",
    "pinyin": "pén",
    "en": "pots and basins of",
    "rank": 110,
    "top": false
  },
  {
    "zh": "缸",
    "pinyin": "gāng",
    "en": "vats and jars",
    "rank": 111,
    "top": false
  },
  {
    "zh": "坛",
    "pinyin": "tán",
    "en": "jars",
    "rank": 112,
    "top": false
  },
  {
    "zh": "筐",
    "pinyin": "kuāng",
    "en": "baskets",
    "rank": 113,
    "top": false
  },
  {
    "zh": "篮",
    "pinyin": "lán",
    "en": "baskets",
    "rank": 114,
    "top": false
  },
  {
    "zh": "篓",
    "pinyin": "lǒu",
    "en": "baskets",
    "rank": 115,
    "top": false
  },
  {
    "zh": "箩",
    "pinyin": "luó",
    "en": "baskets",
    "rank": 116,
    "top": false
  },
  {
    "zh": "担",
    "pinyin": "dàn",
    "en": "piculs; loads carried on a pole",
    "rank": 117,
    "top": false
  },
  {
    "zh": "匹",
    "pinyin": "pǐ",
    "en": "horses and bolts of cloth",
    "rank": 118,
    "top": false
  },
  {
    "zh": "峰",
    "pinyin": "fēng",
    "en": "camels",
    "rank": 119,
    "top": false
  },
  {
    "zh": "尾",
    "pinyin": "wěi",
    "en": "fish",
    "rank": 120,
    "top": false
  },
  {
    "zh": "头",
    "pinyin": "tóu",
    "en": "cattle and large animals",
    "rank": 121,
    "top": false
  },
  {
    "zh": "口",
    "pinyin": "kǒu",
    "en": "mouthfuls, wells, pots, and family members",
    "rank": 122,
    "top": false
  },
  {
    "zh": "艘",
    "pinyin": "sōu",
    "en": "ships and boats",
    "rank": 123,
    "top": false
  },
  {
    "zh": "架",
    "pinyin": "jià",
    "en": "airplanes, pianos, and machines",
    "rank": 124,
    "top": false
  },
  {
    "zh": "列",
    "pinyin": "liè",
    "en": "trains and rows",
    "rank": 125,
    "top": false
  },
  {
    "zh": "门",
    "pinyin": "mén",
    "en": "courses, subjects, and cannons",
    "rank": 126,
    "top": false
  },
  {
    "zh": "栋",
    "pinyin": "dòng",
    "en": "buildings",
    "rank": 127,
    "top": false
  },
  {
    "zh": "幢",
    "pinyin": "zhuàng",
    "en": "buildings",
    "rank": 128,
    "top": false
  },
  {
    "zh": "堵",
    "pinyin": "dǔ",
    "en": "walls",
    "rank": 129,
    "top": false
  },
  {
    "zh": "扇",
    "pinyin": "shàn",
    "en": "doors, windows, and fans",
    "rank": 130,
    "top": false
  },
  {
    "zh": "盏",
    "pinyin": "zhǎn",
    "en": "lamps and cups",
    "rank": 131,
    "top": false
  },
  {
    "zh": "副",
    "pinyin": "fù",
    "en": "sets, glasses, and gloves",
    "rank": 132,
    "top": false
  },
  {
    "zh": "身",
    "pinyin": "shēn",
    "en": "outfits and full-body items",
    "rank": 133,
    "top": false
  },
  {
    "zh": "窝",
    "pinyin": "wō",
    "en": "nests and litters",
    "rank": 134,
    "top": false
  },
  {
    "zh": "户",
    "pinyin": "hù",
    "en": "households",
    "rank": 135,
    "top": false
  },
  {
    "zh": "名",
    "pinyin": "míng",
    "en": "people and names",
    "rank": 136,
    "top": false
  },
  {
    "zh": "帮",
    "pinyin": "bāng",
    "en": "groups and bands",
    "rank": 137,
    "top": false
  },
  {
    "zh": "伙",
    "pinyin": "huǒ",
    "en": "groups and gangs",
    "rank": 138,
    "top": false
  },
  {
    "zh": "拨",
    "pinyin": "bō",
    "en": "groups and batches",
    "rank": 139,
    "top": false
  },
  {
    "zh": "队",
    "pinyin": "duì",
    "en": "teams and queues",
    "rank": 140,
    "top": false
  },
  {
    "zh": "班",
    "pinyin": "bān",
    "en": "classes and groups",
    "rank": 141,
    "top": false
  },
  {
    "zh": "行",
    "pinyin": "háng",
    "en": "lines, rows, and professions",
    "rank": 142,
    "top": false
  },
  {
    "zh": "则",
    "pinyin": "zé",
    "en": "news items, rules, and writings (formal)",
    "rank": 143,
    "top": false
  },
  {
    "zh": "款",
    "pinyin": "kuǎn",
    "en": "items, styles, and clauses",
    "rank": 144,
    "top": false
  },
  {
    "zh": "宗",
    "pinyin": "zōng",
    "en": "cases and matters",
    "rank": 145,
    "top": false
  },
  {
    "zh": "桩",
    "pinyin": "zhuāng",
    "en": "matters and cases",
    "rank": 146,
    "top": false
  },
  {
    "zh": "起",
    "pinyin": "qǐ",
    "en": "incidents and cases",
    "rank": 147,
    "top": false
  },
  {
    "zh": "例",
    "pinyin": "lì",
    "en": "cases and examples",
    "rank": 148,
    "top": false
  },
  {
    "zh": "集",
    "pinyin": "jí",
    "en": "episodes and volumes",
    "rank": 149,
    "top": false
  },
  {
    "zh": "档",
    "pinyin": "dàng",
    "en": "programs and files",
    "rank": 150,
    "top": false
  },
  {
    "zh": "版",
    "pinyin": "bǎn",
    "en": "editions and page layouts",
    "rank": 151,
    "top": false
  },
  {
    "zh": "折",
    "pinyin": "zhé",
    "en": "folds; tenths of a discount",
    "rank": 152,
    "top": false
  },
  {
    "zh": "成",
    "pinyin": "chéng",
    "en": "tenths; ten percent",
    "rank": 153,
    "top": false
  },
  {
    "zh": "倍",
    "pinyin": "bèi",
    "en": "multiples; times",
    "rank": 154,
    "top": false
  },
  {
    "zh": "度",
    "pinyin": "dù",
    "en": "degrees; times",
    "rank": 155,
    "top": false
  },
  {
    "zh": "米",
    "pinyin": "mǐ",
    "en": "meters",
    "rank": 156,
    "top": false
  },
  {
    "zh": "厘米",
    "pinyin": "límǐ",
    "en": "centimeters",
    "rank": 157,
    "top": false
  },
  {
    "zh": "毫米",
    "pinyin": "háomǐ",
    "en": "millimeters",
    "rank": 158,
    "top": false
  },
  {
    "zh": "公里",
    "pinyin": "gōnglǐ",
    "en": "kilometers",
    "rank": 159,
    "top": false
  },
  {
    "zh": "尺",
    "pinyin": "chǐ",
    "en": "chi (1/3 meter)",
    "rank": 160,
    "top": false
  },
  {
    "zh": "寸",
    "pinyin": "cùn",
    "en": "cun (1/10 chi)",
    "rank": 161,
    "top": false
  },
  {
    "zh": "丈",
    "pinyin": "zhàng",
    "en": "zhang (3.3 meters)",
    "rank": 162,
    "top": false
  },
  {
    "zh": "里",
    "pinyin": "lǐ",
    "en": "li (500 meters)",
    "rank": 163,
    "top": false
  },
  {
    "zh": "亩",
    "pinyin": "mǔ",
    "en": "mu (area)",
    "rank": 164,
    "top": false
  },
  {
    "zh": "公顷",
    "pinyin": "gōngqǐng",
    "en": "hectares",
    "rank": 165,
    "top": false
  },
  {
    "zh": "斤",
    "pinyin": "jīn",
    "en": "jin (500 grams)",
    "rank": 166,
    "top": false
  },
  {
    "zh": "两",
    "pinyin": "liǎng",
    "en": "liang (50 grams)",
    "rank": 167,
    "top": false
  },
  {
    "zh": "克",
    "pinyin": "kè",
    "en": "grams",
    "rank": 168,
    "top": false
  },
  {
    "zh": "千克",
    "pinyin": "qiānkè",
    "en": "kilograms",
    "rank": 169,
    "top": false
  },
  {
    "zh": "公斤",
    "pinyin": "gōngjīn",
    "en": "kilograms",
    "rank": 170,
    "top": false
  },
  {
    "zh": "吨",
    "pinyin": "dūn",
    "en": "tons",
    "rank": 171,
    "top": false
  },
  {
    "zh": "磅",
    "pinyin": "bàng",
    "en": "pounds",
    "rank": 172,
    "top": false
  },
  {
    "zh": "升",
    "pinyin": "shēng",
    "en": "liters",
    "rank": 173,
    "top": false
  },
  {
    "zh": "毫升",
    "pinyin": "háoshēng",
    "en": "milliliters",
    "rank": 174,
    "top": false
  },
  {
    "zh": "元",
    "pinyin": "yuán",
    "en": "yuan",
    "rank": 175,
    "top": false
  },
  {
    "zh": "角",
    "pinyin": "jiǎo",
    "en": "jiao (0.1 yuan)",
    "rank": 176,
    "top": false
  },
  {
    "zh": "毛",
    "pinyin": "máo",
    "en": "mao (0.1 yuan)",
    "rank": 177,
    "top": false
  },
  {
    "zh": "沓",
    "pinyin": "dá",
    "en": "pads and stacks of paper",
    "rank": 178,
    "top": false
  },
  {
    "zh": "叠",
    "pinyin": "dié",
    "en": "stacks and piles",
    "rank": 179,
    "top": false
  },
  {
    "zh": "摞",
    "pinyin": "luò",
    "en": "stacks",
    "rank": 180,
    "top": false
  },
  {
    "zh": "堆",
    "pinyin": "duī",
    "en": "piles",
    "rank": 181,
    "top": false
  },
  {
    "zh": "垛",
    "pinyin": "duò",
    "en": "stacks and piles",
    "rank": 182,
    "top": false
  },
  {
    "zh": "摊",
    "pinyin": "tān",
    "en": "puddles and messes",
    "rank": 183,
    "top": false
  },
  {
    "zh": "汪",
    "pinyin": "wāng",
    "en": "puddles of liquid",
    "rank": 184,
    "top": false
  },
  {
    "zh": "潭",
    "pinyin": "tán",
    "en": "pools of water",
    "rank": 185,
    "top": false
  },
  {
    "zh": "抹",
    "pinyin": "mǒ",
    "en": "streaks and smears",
    "rank": 186,
    "top": false
  },
  {
    "zh": "线",
    "pinyin": "xiàn",
    "en": "threads and rays",
    "rank": 187,
    "top": false
  },
  {
    "zh": "环",
    "pinyin": "huán",
    "en": "rings",
    "rank": 188,
    "top": false
  },
  {
    "zh": "圈",
    "pinyin": "quān",
    "en": "circles and rounds",
    "rank": 189,
    "top": false
  },
  {
    "zh": "弯",
    "pinyin": "wān",
    "en": "crescents",
    "rank": 190,
    "top": false
  },
  {
    "zh": "轮",
    "pinyin": "lún",
    "en": "rounds; moons and suns",
    "rank": 191,
    "top": false
  },
  {
    "zh": "方",
    "pinyin": "fāng",
    "en": "square things",
    "rank": 192,
    "top": false
  },
  {
    "zh": "具",
    "pinyin": "jù",
    "en": "corpses and coffins",
    "rank": 193,
    "top": false
  },
  {
    "zh": "尊",
    "pinyin": "zūn",
    "en": "statues and cannons",
    "rank": 194,
    "top": false
  },
  {
    "zh": "步",
    "pinyin": "bù",
    "en": "steps",
    "rank": 195,
    "top": false
  },
  {
    "zh": "局",
    "pinyin": "jú",
    "en": "games and matches",
    "rank": 196,
    "top": false
  },
  {
    "zh": "声",
    "pinyin": "shēng",
    "en": "sounds and utterances",
    "rank": 197,
    "top": false
  },
  {
    "zh": "餐",
    "pinyin": "cān",
    "en": "meals",
    "rank": 198,
    "top": false
  },
  {
    "zh": "席",
    "pinyin": "xí",
    "en": "banquets, seats, and talks",
    "rank": 199,
    "top": false
  },
  {
    "zh": "出",
    "pinyin": "chū",
    "en": "plays and theatrical pieces",
    "rank": 200,
    "top": false
  },
  {
    "zh": "幕",
    "pinyin": "mù",
    "en": "acts and scenes",
    "rank": 201,
    "top": false
  },
  {
    "zh": "阕",
    "pinyin": "què",
    "en": "songs and poems (formal)",
    "rank": 202,
    "top": false
  },
  {
    "zh": "曲",
    "pinyin": "qǔ",
    "en": "songs and tunes",
    "rank": 203,
    "top": false
  },
  {
    "zh": "辑",
    "pinyin": "jí",
    "en": "collections and volumes",
    "rank": 204,
    "top": false
  },
  {
    "zh": "季",
    "pinyin": "jì",
    "en": "seasons; crops",
    "rank": 205,
    "top": false
  },
  {
    "zh": "点",
    "pinyin": "diǎn",
    "en": "a little; small amounts",
    "rank": 206,
    "top": false
  },
  {
    "zh": "柄",
    "pinyin": "bǐng",
    "en": "handled objects such as swords (formal)",
    "rank": 207,
    "top": false
  },
  {
    "zh": "杆",
    "pinyin": "gǎn",
    "en": "poles and guns",
    "rank": 208,
    "top": false
  },
  {
    "zh": "管",
    "pinyin": "guǎn",
    "en": "tubes and tube-shaped items",
    "rank": 209,
    "top": false
  },
  {
    "zh": "筒",
    "pinyin": "tǒng",
    "en": "tubes and cans",
    "rank": 210,
    "top": false
  },
  {
    "zh": "针",
    "pinyin": "zhēn",
    "en": "stitches and injections",
    "rank": 211,
    "top": false
  },
  {
    "zh": "笼",
    "pinyin": "lóng",
    "en": "steamer baskets",
    "rank": 212,
    "top": false
  },
  {
    "zh": "屉",
    "pinyin": "tì",
    "en": "steamer trays",
    "rank": 213,
    "top": false
  },
  {
    "zh": "兜",
    "pinyin": "dōu",
    "en": "pocketfuls and bags",
    "rank": 214,
    "top": false
  },
  {
    "zh": "挂",
    "pinyin": "guà",
    "en": "strings of firecrackers",
    "rank": 215,
    "top": false
  },
  {
    "zh": "炷",
    "pinyin": "zhù",
    "en": "sticks of incense",
    "rank": 216,
    "top": false
  },
  {
    "zh": "撮",
    "pinyin": "zuǒ",
    "en": "pinches",
    "rank": 217,
    "top": false
  },
  {
    "zh": "捧",
    "pinyin": "pěng",
    "en": "handfuls",
    "rank": 218,
    "top": false
  },
  {
    "zh": "掬",
    "pinyin": "jū",
    "en": "handfuls (literary)",
    "rank": 219,
    "top": false
  },
  {
    "zh": "绺",
    "pinyin": "liǔ",
    "en": "strands and locks of hair",
    "rank": 220,
    "top": false
  },
  {
    "zh": "扎",
    "pinyin": "zā",
    "en": "bundles (also zhā for a mug of draft beer)",
    "rank": 221,
    "top": false
  },
  {
    "zh": "级",
    "pinyin": "jí",
    "en": "levels and grades",
    "rank": 222,
    "top": false
  },
  {
    "zh": "号",
    "pinyin": "hào",
    "en": "numbers, orders, and people",
    "rank": 223,
    "top": false
  }
],
    nouns: [
  {
    "zh": "人",
    "pinyin": "rén",
    "en": "person",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "我认识一{blank}人。"
  },
  {
    "zh": "老师",
    "pinyin": "lǎoshī",
    "en": "teacher",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "名",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "照片里有一{blank}老师。"
  },
  {
    "zh": "学生",
    "pinyin": "xuéshēng",
    "en": "student",
    "category": "people",
    "answers": [
      {
        "zh": "名",
        "formal": true
      },
      {
        "zh": "位",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我认识一{blank}学生。"
  },
  {
    "zh": "医生",
    "pinyin": "yīshēng",
    "en": "doctor",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "名",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "照片里有一{blank}医生。"
  },
  {
    "zh": "护士",
    "pinyin": "hùshi",
    "en": "nurse",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "名",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "刚才有一{blank}护士来找你。"
  },
  {
    "zh": "朋友",
    "pinyin": "péngyou",
    "en": "friend",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "刚才有一{blank}朋友来找你。"
  },
  {
    "zh": "客人",
    "pinyin": "kèrén",
    "en": "guest",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "名",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "照片里有一{blank}客人。"
  },
  {
    "zh": "顾客",
    "pinyin": "gùkè",
    "en": "customer",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "名",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我想介绍一{blank}顾客给你认识。"
  },
  {
    "zh": "同事",
    "pinyin": "tóngshì",
    "en": "colleague",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "刚才有一{blank}同事来找你。"
  },
  {
    "zh": "同学",
    "pinyin": "tóngxué",
    "en": "classmate",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "名",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我想介绍一{blank}同学给你认识。"
  },
  {
    "zh": "孩子",
    "pinyin": "háizi",
    "en": "child",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "名",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "远处走着一{blank}孩子。"
  },
  {
    "zh": "儿子",
    "pinyin": "érzi",
    "en": "son",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "刚才有一{blank}儿子来找你。"
  },
  {
    "zh": "女儿",
    "pinyin": "nǚér",
    "en": "daughter",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "我想介绍一{blank}女儿给你认识。"
  },
  {
    "zh": "父亲",
    "pinyin": "fùqīn",
    "en": "father",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "门口站着一{blank}父亲。"
  },
  {
    "zh": "母亲",
    "pinyin": "mǔqīn",
    "en": "mother",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "远处走着一{blank}母亲。"
  },
  {
    "zh": "哥哥",
    "pinyin": "gēge",
    "en": "older brother",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "照片里有一{blank}哥哥。"
  },
  {
    "zh": "姐姐",
    "pinyin": "jiějie",
    "en": "older sister",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "照片里有一{blank}姐姐。"
  },
  {
    "zh": "弟弟",
    "pinyin": "dìdi",
    "en": "younger brother",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "刚才有一{blank}弟弟来找你。"
  },
  {
    "zh": "妹妹",
    "pinyin": "mèimei",
    "en": "younger sister",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "门口站着一{blank}妹妹。"
  },
  {
    "zh": "老人",
    "pinyin": "lǎorén",
    "en": "elderly person",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "照片里有一{blank}老人。"
  },
  {
    "zh": "年轻人",
    "pinyin": "niánqīngrén",
    "en": "young person",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "位",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "刚才有一{blank}年轻人来找你。"
  },
  {
    "zh": "男人",
    "pinyin": "nánrén",
    "en": "man",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "位",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "照片里有一{blank}男人。"
  },
  {
    "zh": "女人",
    "pinyin": "nǚrén",
    "en": "woman",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "位",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "门口站着一{blank}女人。"
  },
  {
    "zh": "男孩",
    "pinyin": "nánhái",
    "en": "boy",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "我认识一{blank}男孩。"
  },
  {
    "zh": "女孩",
    "pinyin": "nǚhái",
    "en": "girl",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "我想介绍一{blank}女孩给你认识。"
  },
  {
    "zh": "警察",
    "pinyin": "jǐngchá",
    "en": "police officer",
    "category": "people",
    "answers": [
      {
        "zh": "名",
        "formal": true
      },
      {
        "zh": "位",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "远处走着一{blank}警察。"
  },
  {
    "zh": "司机",
    "pinyin": "sījī",
    "en": "driver",
    "category": "people",
    "answers": [
      {
        "zh": "名",
        "formal": true
      },
      {
        "zh": "位",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我认识一{blank}司机。"
  },
  {
    "zh": "工人",
    "pinyin": "gōngrén",
    "en": "worker",
    "category": "people",
    "answers": [
      {
        "zh": "名",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "照片里有一{blank}工人。"
  },
  {
    "zh": "农民",
    "pinyin": "nóngmín",
    "en": "farmer",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "名",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "照片里有一{blank}农民。"
  },
  {
    "zh": "作家",
    "pinyin": "zuòjiā",
    "en": "writer",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "名",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "远处走着一{blank}作家。"
  },
  {
    "zh": "画家",
    "pinyin": "huàjiā",
    "en": "painter",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "名",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "远处走着一{blank}画家。"
  },
  {
    "zh": "歌手",
    "pinyin": "gēshǒu",
    "en": "singer",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "名",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "门口站着一{blank}歌手。"
  },
  {
    "zh": "演员",
    "pinyin": "yǎnyuán",
    "en": "actor",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "名",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "照片里有一{blank}演员。"
  },
  {
    "zh": "运动员",
    "pinyin": "yùndòngyuán",
    "en": "athlete",
    "category": "people",
    "answers": [
      {
        "zh": "名",
        "formal": true
      },
      {
        "zh": "位",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我想介绍一{blank}运动员给你认识。"
  },
  {
    "zh": "科学家",
    "pinyin": "kēxuéjiā",
    "en": "scientist",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "名",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "门口站着一{blank}科学家。"
  },
  {
    "zh": "国王",
    "pinyin": "guówáng",
    "en": "king",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "刚才有一{blank}国王来找你。"
  },
  {
    "zh": "总统",
    "pinyin": "zǒngtǒng",
    "en": "president",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "名",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "远处走着一{blank}总统。"
  },
  {
    "zh": "经理",
    "pinyin": "jīnglǐ",
    "en": "manager",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "名",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "照片里有一{blank}经理。"
  },
  {
    "zh": "老板",
    "pinyin": "lǎobǎn",
    "en": "boss",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "远处走着一{blank}老板。"
  },
  {
    "zh": "服务员",
    "pinyin": "fúwùyuán",
    "en": "server",
    "category": "people",
    "answers": [
      {
        "zh": "名",
        "formal": true
      },
      {
        "zh": "位",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "刚才有一{blank}服务员来找你。"
  },
  {
    "zh": "代表",
    "pinyin": "dàibiǎo",
    "en": "representative",
    "category": "people",
    "answers": [
      {
        "zh": "名",
        "formal": true
      },
      {
        "zh": "位",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我想介绍一{blank}代表给你认识。"
  },
  {
    "zh": "英雄",
    "pinyin": "yīngxióng",
    "en": "hero",
    "category": "people",
    "answers": [
      {
        "zh": "位",
        "formal": true
      },
      {
        "zh": "名",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "照片里有一{blank}英雄。"
  },
  {
    "zh": "陌生人",
    "pinyin": "mòshēngrén",
    "en": "stranger",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "位",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "照片里有一{blank}陌生人。"
  },
  {
    "zh": "邻居",
    "pinyin": "línjū",
    "en": "neighbor",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "位",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "刚才有一{blank}邻居来找你。"
  },
  {
    "zh": "亲戚",
    "pinyin": "qīnqi",
    "en": "relative",
    "category": "people",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "位",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我认识一{blank}亲戚。"
  },
  {
    "zh": "猫",
    "pinyin": "māo",
    "en": "cat",
    "category": "pet",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "她抱着一{blank}猫走进来。"
  },
  {
    "zh": "狗",
    "pinyin": "gǒu",
    "en": "dog",
    "category": "pet",
    "answers": [
      {
        "zh": "只",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "宠物店里有一{blank}狗。"
  },
  {
    "zh": "鸟",
    "pinyin": "niǎo",
    "en": "bird",
    "category": "pet",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "她抱着一{blank}鸟走进来。"
  },
  {
    "zh": "鱼",
    "pinyin": "yú",
    "en": "fish",
    "category": "pet",
    "answers": [
      {
        "zh": "条",
        "formal": true
      },
      {
        "zh": "尾",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "小朋友围着一{blank}鱼看个不停。"
  },
  {
    "zh": "兔子",
    "pinyin": "tùzi",
    "en": "rabbit",
    "category": "pet",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "邻居家也养了一{blank}兔子。"
  },
  {
    "zh": "老鼠",
    "pinyin": "lǎoshǔ",
    "en": "mouse",
    "category": "pet",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "你见过这么可爱的一{blank}老鼠吗？"
  },
  {
    "zh": "乌龟",
    "pinyin": "wūguī",
    "en": "turtle",
    "category": "pet",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "邻居家也养了一{blank}乌龟。"
  },
  {
    "zh": "马",
    "pinyin": "mǎ",
    "en": "horse",
    "category": "animal",
    "answers": [
      {
        "zh": "匹",
        "formal": true
      }
    ],
    "sentence": "画册里画着一{blank}马。"
  },
  {
    "zh": "牛",
    "pinyin": "niú",
    "en": "cow",
    "category": "animal",
    "answers": [
      {
        "zh": "头",
        "formal": true
      }
    ],
    "sentence": "动物园里有一{blank}牛。"
  },
  {
    "zh": "羊",
    "pinyin": "yáng",
    "en": "sheep",
    "category": "animal",
    "answers": [
      {
        "zh": "只",
        "formal": true
      },
      {
        "zh": "头",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "游客们围着一{blank}羊拍照。"
  },
  {
    "zh": "猪",
    "pinyin": "zhū",
    "en": "pig",
    "category": "animal",
    "answers": [
      {
        "zh": "头",
        "formal": true
      },
      {
        "zh": "口",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你见过一{blank}猪吗？"
  },
  {
    "zh": "鸡",
    "pinyin": "jī",
    "en": "chicken",
    "category": "farm",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "奶奶家的院子里有一{blank}鸡。"
  },
  {
    "zh": "鸭",
    "pinyin": "yā",
    "en": "duck",
    "category": "farm",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "农场里养了一{blank}鸭。"
  },
  {
    "zh": "鹅",
    "pinyin": "é",
    "en": "goose",
    "category": "farm",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "农场里养了一{blank}鹅。"
  },
  {
    "zh": "老虎",
    "pinyin": "lǎohǔ",
    "en": "tiger",
    "category": "animal",
    "answers": [
      {
        "zh": "只",
        "formal": true
      },
      {
        "zh": "头",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "画册里画着一{blank}老虎。"
  },
  {
    "zh": "狮子",
    "pinyin": "shīzi",
    "en": "lion",
    "category": "animal",
    "answers": [
      {
        "zh": "头",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "游客们围着一{blank}狮子拍照。"
  },
  {
    "zh": "大象",
    "pinyin": "dàxiàng",
    "en": "elephant",
    "category": "animal",
    "answers": [
      {
        "zh": "头",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "动物园里有一{blank}大象。"
  },
  {
    "zh": "熊猫",
    "pinyin": "xióngmāo",
    "en": "panda",
    "category": "animal",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "游客们围着一{blank}熊猫拍照。"
  },
  {
    "zh": "猴子",
    "pinyin": "hóuzi",
    "en": "monkey",
    "category": "animal",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "你见过一{blank}猴子吗？"
  },
  {
    "zh": "熊",
    "pinyin": "xióng",
    "en": "bear",
    "category": "animal",
    "answers": [
      {
        "zh": "头",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "动物园里有一{blank}熊。"
  },
  {
    "zh": "狼",
    "pinyin": "láng",
    "en": "wolf",
    "category": "animal",
    "answers": [
      {
        "zh": "只",
        "formal": true
      },
      {
        "zh": "匹",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你见过一{blank}狼吗？"
  },
  {
    "zh": "狐狸",
    "pinyin": "húli",
    "en": "fox",
    "category": "animal",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "游客们围着一{blank}狐狸拍照。"
  },
  {
    "zh": "鹿",
    "pinyin": "lù",
    "en": "deer",
    "category": "animal",
    "answers": [
      {
        "zh": "只",
        "formal": true
      },
      {
        "zh": "头",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "游客们围着一{blank}鹿拍照。"
  },
  {
    "zh": "蛇",
    "pinyin": "shé",
    "en": "snake",
    "category": "animal",
    "answers": [
      {
        "zh": "条",
        "formal": true
      }
    ],
    "sentence": "你见过一{blank}蛇吗？"
  },
  {
    "zh": "龙",
    "pinyin": "lóng",
    "en": "dragon",
    "category": "animal",
    "answers": [
      {
        "zh": "条",
        "formal": true
      }
    ],
    "sentence": "动物园里有一{blank}龙。"
  },
  {
    "zh": "虫子",
    "pinyin": "chóngzi",
    "en": "bug",
    "category": "bug",
    "answers": [
      {
        "zh": "只",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "树叶上停着一{blank}虫子。"
  },
  {
    "zh": "蝴蝶",
    "pinyin": "húdié",
    "en": "butterfly",
    "category": "bug",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "我在路边看到一{blank}蝴蝶。"
  },
  {
    "zh": "蜜蜂",
    "pinyin": "mìfēng",
    "en": "bee",
    "category": "bug",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "你见过一{blank}蜜蜂吗？"
  },
  {
    "zh": "蚂蚁",
    "pinyin": "mǎyǐ",
    "en": "ant",
    "category": "bug",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "我在路边看到一{blank}蚂蚁。"
  },
  {
    "zh": "蚊子",
    "pinyin": "wénzi",
    "en": "mosquito",
    "category": "bug",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "你见过一{blank}蚊子吗？"
  },
  {
    "zh": "苍蝇",
    "pinyin": "cāngying",
    "en": "fly",
    "category": "bug",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "画册里画着一{blank}苍蝇。"
  },
  {
    "zh": "蜘蛛",
    "pinyin": "zhīzhū",
    "en": "spider",
    "category": "bug",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "你见过一{blank}蜘蛛吗？"
  },
  {
    "zh": "螃蟹",
    "pinyin": "pángxiè",
    "en": "crab",
    "category": "animal",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "沙滩上爬着一{blank}螃蟹。"
  },
  {
    "zh": "青蛙",
    "pinyin": "qīngwā",
    "en": "frog",
    "category": "bug",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "画册里画着一{blank}青蛙。"
  },
  {
    "zh": "鲸鱼",
    "pinyin": "jīngyú",
    "en": "whale",
    "category": "animal",
    "answers": [
      {
        "zh": "头",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "海洋馆里有一{blank}鲸鱼。"
  },
  {
    "zh": "海豚",
    "pinyin": "hǎitún",
    "en": "dolphin",
    "category": "animal",
    "answers": [
      {
        "zh": "只",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "海洋馆里有一{blank}海豚。"
  },
  {
    "zh": "骆驼",
    "pinyin": "luòtuo",
    "en": "camel",
    "category": "animal",
    "answers": [
      {
        "zh": "峰",
        "formal": true
      },
      {
        "zh": "头",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "饲养员正在照顾一{blank}骆驼。"
  },
  {
    "zh": "斑马",
    "pinyin": "bānmǎ",
    "en": "zebra",
    "category": "animal",
    "answers": [
      {
        "zh": "匹",
        "formal": true
      }
    ],
    "sentence": "我在电视上看到了一{blank}斑马。"
  },
  {
    "zh": "长颈鹿",
    "pinyin": "chángjǐnglù",
    "en": "giraffe",
    "category": "animal",
    "answers": [
      {
        "zh": "只",
        "formal": true
      },
      {
        "zh": "头",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "画册里画着一{blank}长颈鹿。"
  },
  {
    "zh": "燕子",
    "pinyin": "yànzi",
    "en": "swallow",
    "category": "animal",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "你见过一{blank}燕子吗？"
  },
  {
    "zh": "鸽子",
    "pinyin": "gēzi",
    "en": "pigeon",
    "category": "animal",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "游客们围着一{blank}鸽子拍照。"
  },
  {
    "zh": "老鹰",
    "pinyin": "lǎoyīng",
    "en": "eagle",
    "category": "animal",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "你见过一{blank}老鹰吗？"
  },
  {
    "zh": "猫头鹰",
    "pinyin": "māotóuyīng",
    "en": "owl",
    "category": "animal",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "画册里画着一{blank}猫头鹰。"
  },
  {
    "zh": "孔雀",
    "pinyin": "kǒngquè",
    "en": "peacock",
    "category": "animal",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "画册里画着一{blank}孔雀。"
  },
  {
    "zh": "企鹅",
    "pinyin": "qǐé",
    "en": "penguin",
    "category": "animal",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "游客们围着一{blank}企鹅拍照。"
  },
  {
    "zh": "树",
    "pinyin": "shù",
    "en": "tree",
    "category": "plant",
    "answers": [
      {
        "zh": "棵",
        "formal": true
      },
      {
        "zh": "株",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "阳台上摆着一{blank}树。"
  },
  {
    "zh": "花",
    "pinyin": "huā",
    "en": "flower",
    "category": "plant",
    "answers": [
      {
        "zh": "朵",
        "formal": true
      },
      {
        "zh": "枝",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "春天到了，院子里长出一{blank}花。"
  },
  {
    "zh": "草",
    "pinyin": "cǎo",
    "en": "grass",
    "category": "plant",
    "answers": [
      {
        "zh": "棵",
        "formal": true
      },
      {
        "zh": "株",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "根",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}草长得真好。"
  },
  {
    "zh": "叶子",
    "pinyin": "yèzi",
    "en": "leaf",
    "category": "plant",
    "answers": [
      {
        "zh": "片",
        "formal": true
      }
    ],
    "sentence": "这{blank}叶子长得真好。"
  },
  {
    "zh": "竹子",
    "pinyin": "zhúzi",
    "en": "bamboo",
    "category": "plant",
    "answers": [
      {
        "zh": "棵",
        "formal": true
      },
      {
        "zh": "根",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我在路边看到一{blank}竹子。"
  },
  {
    "zh": "玫瑰",
    "pinyin": "méiguī",
    "en": "rose",
    "category": "plant",
    "answers": [
      {
        "zh": "朵",
        "formal": true
      },
      {
        "zh": "枝",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "花园里种了一{blank}玫瑰。"
  },
  {
    "zh": "向日葵",
    "pinyin": "xiàngrìkuí",
    "en": "sunflower",
    "category": "plant",
    "answers": [
      {
        "zh": "朵",
        "formal": true
      },
      {
        "zh": "棵",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}向日葵长得真好。"
  },
  {
    "zh": "松树",
    "pinyin": "sōngshù",
    "en": "pine tree",
    "category": "plant",
    "answers": [
      {
        "zh": "棵",
        "formal": true
      }
    ],
    "sentence": "这{blank}松树长得真好。"
  },
  {
    "zh": "柳树",
    "pinyin": "liǔshù",
    "en": "willow tree",
    "category": "plant",
    "answers": [
      {
        "zh": "棵",
        "formal": true
      }
    ],
    "sentence": "我在路边看到一{blank}柳树。"
  },
  {
    "zh": "苹果树",
    "pinyin": "píngguǒshù",
    "en": "apple tree",
    "category": "plant",
    "answers": [
      {
        "zh": "棵",
        "formal": true
      }
    ],
    "sentence": "她指着一{blank}苹果树问我名字。"
  },
  {
    "zh": "香蕉",
    "pinyin": "xiāngjiāo",
    "en": "banana",
    "category": "food",
    "answers": [
      {
        "zh": "根",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你能帮我拿一{blank}香蕉吗？"
  },
  {
    "zh": "草莓",
    "pinyin": "cǎoméi",
    "en": "strawberry",
    "category": "food",
    "answers": [
      {
        "zh": "颗",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "妈妈从厨房端出一{blank}草莓。"
  },
  {
    "zh": "葡萄",
    "pinyin": "pútáo",
    "en": "grape",
    "category": "food",
    "answers": [
      {
        "zh": "颗",
        "formal": true
      },
      {
        "zh": "粒",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他手里拿着一{blank}葡萄。"
  },
  {
    "zh": "橘子",
    "pinyin": "júzi",
    "en": "tangerine",
    "category": "food",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "他手里拿着一{blank}橘子。"
  },
  {
    "zh": "苹果",
    "pinyin": "píngguǒ",
    "en": "apple",
    "category": "food",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "我去超市买了一{blank}苹果。"
  },
  {
    "zh": "梨",
    "pinyin": "lí",
    "en": "pear",
    "category": "food",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "我去超市买了一{blank}梨。"
  },
  {
    "zh": "桃子",
    "pinyin": "táozi",
    "en": "peach",
    "category": "food",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "你能帮我拿一{blank}桃子吗？"
  },
  {
    "zh": "西红柿",
    "pinyin": "xīhóngshì",
    "en": "tomato",
    "category": "produce",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "冰箱里放着一{blank}西红柿。"
  },
  {
    "zh": "土豆",
    "pinyin": "tǔdòu",
    "en": "potato",
    "category": "produce",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "厨房里还有一{blank}土豆。"
  },
  {
    "zh": "胡萝卜",
    "pinyin": "húluóbo",
    "en": "carrot",
    "category": "produce",
    "answers": [
      {
        "zh": "根",
        "formal": true
      }
    ],
    "sentence": "我去超市买了一{blank}胡萝卜。"
  },
  {
    "zh": "黄瓜",
    "pinyin": "huángguā",
    "en": "cucumber",
    "category": "produce",
    "answers": [
      {
        "zh": "根",
        "formal": true
      }
    ],
    "sentence": "冰箱里放着一{blank}黄瓜。"
  },
  {
    "zh": "茄子",
    "pinyin": "qiézi",
    "en": "eggplant",
    "category": "produce",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "根",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "妈妈从市场带回一{blank}茄子。"
  },
  {
    "zh": "白菜",
    "pinyin": "báicài",
    "en": "cabbage",
    "category": "produce",
    "answers": [
      {
        "zh": "棵",
        "formal": true
      },
      {
        "zh": "颗",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "厨房里还有一{blank}白菜。"
  },
  {
    "zh": "萝卜",
    "pinyin": "luóbo",
    "en": "radish",
    "category": "produce",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "根",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "做菜还需要一{blank}萝卜。"
  },
  {
    "zh": "米饭",
    "pinyin": "mǐfàn",
    "en": "cooked rice",
    "category": "food",
    "answers": [
      {
        "zh": "碗",
        "formal": true
      }
    ],
    "sentence": "你能帮我拿一{blank}米饭吗？"
  },
  {
    "zh": "面条",
    "pinyin": "miàntiáo",
    "en": "noodles",
    "category": "food",
    "answers": [
      {
        "zh": "碗",
        "formal": true
      },
      {
        "zh": "根",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你能帮我拿一{blank}面条吗？"
  },
  {
    "zh": "面包",
    "pinyin": "miànbāo",
    "en": "bread",
    "category": "food",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "片",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "妈妈从厨房端出一{blank}面包。"
  },
  {
    "zh": "鸡蛋",
    "pinyin": "jīdàn",
    "en": "egg",
    "category": "produce",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "颗",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "冰箱里放着一{blank}鸡蛋。"
  },
  {
    "zh": "蛋糕",
    "pinyin": "dàngāo",
    "en": "cake",
    "category": "food",
    "answers": [
      {
        "zh": "块",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我去超市买了一{blank}蛋糕。"
  },
  {
    "zh": "饼干",
    "pinyin": "bǐnggān",
    "en": "cookie",
    "category": "food",
    "answers": [
      {
        "zh": "块",
        "formal": true
      },
      {
        "zh": "片",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "服务员端来一{blank}饼干。"
  },
  {
    "zh": "糖",
    "pinyin": "táng",
    "en": "candy",
    "category": "food",
    "answers": [
      {
        "zh": "块",
        "formal": true
      },
      {
        "zh": "颗",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "妈妈从厨房端出一{blank}糖。"
  },
  {
    "zh": "巧克力",
    "pinyin": "qiǎokèlì",
    "en": "chocolate",
    "category": "food",
    "answers": [
      {
        "zh": "块",
        "formal": true
      }
    ],
    "sentence": "我想要一{blank}巧克力。"
  },
  {
    "zh": "饺子",
    "pinyin": "jiǎozi",
    "en": "dumpling",
    "category": "food",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "冰箱里还有一{blank}饺子。"
  },
  {
    "zh": "包子",
    "pinyin": "bāozi",
    "en": "steamed bun",
    "category": "food",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我想要一{blank}包子。"
  },
  {
    "zh": "馒头",
    "pinyin": "mántou",
    "en": "steamed bread",
    "category": "food",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "妈妈从厨房端出一{blank}馒头。"
  },
  {
    "zh": "三明治",
    "pinyin": "sānmíngzhì",
    "en": "sandwich",
    "category": "food",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "份",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "妈妈从厨房端出一{blank}三明治。"
  },
  {
    "zh": "汉堡",
    "pinyin": "hànbǎo",
    "en": "hamburger",
    "category": "food",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "他手里拿着一{blank}汉堡。"
  },
  {
    "zh": "披萨",
    "pinyin": "pīsà",
    "en": "pizza",
    "category": "food",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "块",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "餐桌上摆着一{blank}披萨。"
  },
  {
    "zh": "薯条",
    "pinyin": "shǔtiáo",
    "en": "French fries",
    "category": "food",
    "answers": [
      {
        "zh": "包",
        "formal": true
      },
      {
        "zh": "份",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "根",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他手里拿着一{blank}薯条。"
  },
  {
    "zh": "汤",
    "pinyin": "tāng",
    "en": "soup",
    "category": "food",
    "answers": [
      {
        "zh": "碗",
        "formal": true
      }
    ],
    "sentence": "你能帮我拿一{blank}汤吗？"
  },
  {
    "zh": "粥",
    "pinyin": "zhōu",
    "en": "porridge",
    "category": "food",
    "answers": [
      {
        "zh": "碗",
        "formal": true
      }
    ],
    "sentence": "他手里拿着一{blank}粥。"
  },
  {
    "zh": "早餐",
    "pinyin": "zǎocān",
    "en": "breakfast",
    "category": "food",
    "answers": [
      {
        "zh": "顿",
        "formal": true
      },
      {
        "zh": "份",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我今天吃了一{blank}早餐。"
  },
  {
    "zh": "午餐",
    "pinyin": "wǔcān",
    "en": "lunch",
    "category": "food",
    "answers": [
      {
        "zh": "顿",
        "formal": true
      },
      {
        "zh": "份",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我今天吃了一{blank}午餐。"
  },
  {
    "zh": "晚餐",
    "pinyin": "wǎncān",
    "en": "dinner",
    "category": "food",
    "answers": [
      {
        "zh": "顿",
        "formal": true
      },
      {
        "zh": "份",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我今天吃了一{blank}晚餐。"
  },
  {
    "zh": "咖啡",
    "pinyin": "kāfēi",
    "en": "coffee",
    "category": "drink",
    "answers": [
      {
        "zh": "杯",
        "formal": true
      }
    ],
    "sentence": "冰箱里还剩一{blank}咖啡。"
  },
  {
    "zh": "茶",
    "pinyin": "chá",
    "en": "tea",
    "category": "drink",
    "answers": [
      {
        "zh": "杯",
        "formal": true
      },
      {
        "zh": "壶",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "运动完以后，他一口气喝了一{blank}茶。"
  },
  {
    "zh": "牛奶",
    "pinyin": "niúnǎi",
    "en": "milk",
    "category": "drink",
    "answers": [
      {
        "zh": "杯",
        "formal": true
      },
      {
        "zh": "瓶",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "盒",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "冰箱里还剩一{blank}牛奶。"
  },
  {
    "zh": "水",
    "pinyin": "shuǐ",
    "en": "water",
    "category": "drink",
    "answers": [
      {
        "zh": "杯",
        "formal": true
      },
      {
        "zh": "瓶",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "滴",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "桌子上放着一{blank}水，不知道是谁的。"
  },
  {
    "zh": "果汁",
    "pinyin": "guǒzhī",
    "en": "juice",
    "category": "drink",
    "answers": [
      {
        "zh": "杯",
        "formal": true
      },
      {
        "zh": "瓶",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "运动完以后，他一口气喝了一{blank}果汁。"
  },
  {
    "zh": "啤酒",
    "pinyin": "píjiǔ",
    "en": "beer",
    "category": "drink",
    "answers": [
      {
        "zh": "瓶",
        "formal": true
      },
      {
        "zh": "杯",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "罐",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "桌子上放着一{blank}啤酒，不知道是谁的。"
  },
  {
    "zh": "酒",
    "pinyin": "jiǔ",
    "en": "alcohol",
    "category": "drink",
    "answers": [
      {
        "zh": "瓶",
        "formal": true
      },
      {
        "zh": "杯",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "冰箱里还剩一{blank}酒。"
  },
  {
    "zh": "可乐",
    "pinyin": "kělè",
    "en": "cola",
    "category": "drink",
    "answers": [
      {
        "zh": "瓶",
        "formal": true
      },
      {
        "zh": "罐",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "杯",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "桌子上放着一{blank}可乐，不知道是谁的。"
  },
  {
    "zh": "矿泉水",
    "pinyin": "kuàngquánshuǐ",
    "en": "mineral water",
    "category": "drink",
    "answers": [
      {
        "zh": "瓶",
        "formal": true
      }
    ],
    "sentence": "桌子上放着一{blank}矿泉水，不知道是谁的。"
  },
  {
    "zh": "香肠",
    "pinyin": "xiāngcháng",
    "en": "sausage",
    "category": "produce",
    "answers": [
      {
        "zh": "根",
        "formal": true
      }
    ],
    "sentence": "冰箱里放着一{blank}香肠。"
  },
  {
    "zh": "火腿",
    "pinyin": "huǒtuǐ",
    "en": "ham",
    "category": "produce",
    "answers": [
      {
        "zh": "块",
        "formal": true
      },
      {
        "zh": "片",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "妈妈从市场带回一{blank}火腿。"
  },
  {
    "zh": "肉",
    "pinyin": "ròu",
    "en": "meat",
    "category": "produce",
    "answers": [
      {
        "zh": "块",
        "formal": true
      },
      {
        "zh": "片",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "斤",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "冰箱里放着一{blank}肉。"
  },
  {
    "zh": "牛肉",
    "pinyin": "niúròu",
    "en": "beef",
    "category": "produce",
    "answers": [
      {
        "zh": "块",
        "formal": true
      },
      {
        "zh": "斤",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "妈妈从市场带回一{blank}牛肉。"
  },
  {
    "zh": "猪肉",
    "pinyin": "zhūròu",
    "en": "pork",
    "category": "produce",
    "answers": [
      {
        "zh": "块",
        "formal": true
      },
      {
        "zh": "斤",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "厨房里还有一{blank}猪肉。"
  },
  {
    "zh": "鸡肉",
    "pinyin": "jīròu",
    "en": "chicken meat",
    "category": "produce",
    "answers": [
      {
        "zh": "块",
        "formal": true
      },
      {
        "zh": "斤",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "妈妈从市场带回一{blank}鸡肉。"
  },
  {
    "zh": "虾",
    "pinyin": "xiā",
    "en": "shrimp",
    "category": "food",
    "answers": [
      {
        "zh": "只",
        "formal": true
      }
    ],
    "sentence": "服务员端来一{blank}虾。"
  },
  {
    "zh": "米",
    "pinyin": "mǐ",
    "en": "raw rice",
    "category": "produce",
    "answers": [
      {
        "zh": "粒",
        "formal": true
      },
      {
        "zh": "袋",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "斤",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你能帮我拿一{blank}米吗？"
  },
  {
    "zh": "面粉",
    "pinyin": "miànfěn",
    "en": "flour",
    "category": "produce",
    "answers": [
      {
        "zh": "袋",
        "formal": true
      },
      {
        "zh": "斤",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "厨房里还有一{blank}面粉。"
  },
  {
    "zh": "盐",
    "pinyin": "yán",
    "en": "salt",
    "category": "produce",
    "answers": [
      {
        "zh": "勺",
        "formal": true
      },
      {
        "zh": "袋",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "做菜还需要一{blank}盐。"
  },
  {
    "zh": "书",
    "pinyin": "shū",
    "en": "book",
    "category": "writing",
    "answers": [
      {
        "zh": "本",
        "formal": true
      },
      {
        "zh": "册",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "老师让我们读一{blank}书。"
  },
  {
    "zh": "字典",
    "pinyin": "zìdiǎn",
    "en": "dictionary",
    "category": "writing",
    "answers": [
      {
        "zh": "本",
        "formal": true
      },
      {
        "zh": "部",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我买了一{blank}字典。"
  },
  {
    "zh": "词典",
    "pinyin": "cídiǎn",
    "en": "dictionary",
    "category": "writing",
    "answers": [
      {
        "zh": "本",
        "formal": true
      },
      {
        "zh": "部",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我买了一{blank}词典。"
  },
  {
    "zh": "小说",
    "pinyin": "xiǎoshuō",
    "en": "novel",
    "category": "writing",
    "answers": [
      {
        "zh": "本",
        "formal": true
      },
      {
        "zh": "部",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "朋友给我推荐了一{blank}小说。"
  },
  {
    "zh": "杂志",
    "pinyin": "zázhì",
    "en": "magazine",
    "category": "writing",
    "answers": [
      {
        "zh": "本",
        "formal": true
      },
      {
        "zh": "份",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我在书店翻了一{blank}杂志。"
  },
  {
    "zh": "报纸",
    "pinyin": "bàozhǐ",
    "en": "newspaper",
    "category": "writing",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "张",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "爸爸每天早上买一{blank}报纸。"
  },
  {
    "zh": "信",
    "pinyin": "xìn",
    "en": "letter",
    "category": "writing",
    "answers": [
      {
        "zh": "封",
        "formal": true
      }
    ],
    "sentence": "我在书店看到一{blank}信。"
  },
  {
    "zh": "明信片",
    "pinyin": "míngxìnpiàn",
    "en": "postcard",
    "category": "writing",
    "answers": [
      {
        "zh": "张",
        "formal": true
      }
    ],
    "sentence": "我收到了一{blank}明信片。"
  },
  {
    "zh": "邮票",
    "pinyin": "yóupiào",
    "en": "stamp",
    "category": "object",
    "answers": [
      {
        "zh": "枚",
        "formal": true
      },
      {
        "zh": "张",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这是谁的一{blank}邮票？"
  },
  {
    "zh": "照片",
    "pinyin": "zhàopiàn",
    "en": "photo",
    "category": "object",
    "answers": [
      {
        "zh": "张",
        "formal": true
      }
    ],
    "sentence": "我昨天刚买了一{blank}照片。"
  },
  {
    "zh": "画",
    "pinyin": "huà",
    "en": "painting",
    "category": "object",
    "answers": [
      {
        "zh": "幅",
        "formal": true
      },
      {
        "zh": "张",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "架子上摆着一{blank}画。"
  },
  {
    "zh": "地图",
    "pinyin": "dìtú",
    "en": "map",
    "category": "object",
    "answers": [
      {
        "zh": "张",
        "formal": true
      },
      {
        "zh": "幅",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "房间里有一{blank}地图。"
  },
  {
    "zh": "纸",
    "pinyin": "zhǐ",
    "en": "paper",
    "category": "object",
    "answers": [
      {
        "zh": "张",
        "formal": true
      }
    ],
    "sentence": "她手里拿着一{blank}纸。"
  },
  {
    "zh": "纸巾",
    "pinyin": "zhǐjīn",
    "en": "tissue",
    "category": "object",
    "answers": [
      {
        "zh": "张",
        "formal": true
      },
      {
        "zh": "包",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "架子上摆着一{blank}纸巾。"
  },
  {
    "zh": "笔记本",
    "pinyin": "bǐjìběn",
    "en": "notebook",
    "category": "object",
    "answers": [
      {
        "zh": "本",
        "formal": true
      }
    ],
    "sentence": "你看见我的那一{blank}笔记本了吗？"
  },
  {
    "zh": "本子",
    "pinyin": "běnzi",
    "en": "notebook",
    "category": "object",
    "answers": [
      {
        "zh": "本",
        "formal": true
      }
    ],
    "sentence": "房间里有一{blank}本子。"
  },
  {
    "zh": "日记",
    "pinyin": "rìjì",
    "en": "diary",
    "category": "writing",
    "answers": [
      {
        "zh": "本",
        "formal": true
      },
      {
        "zh": "篇",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我写了一{blank}日记。"
  },
  {
    "zh": "作文",
    "pinyin": "zuòwén",
    "en": "essay",
    "category": "writing",
    "answers": [
      {
        "zh": "篇",
        "formal": true
      }
    ],
    "sentence": "他昨天完成了一{blank}作文。"
  },
  {
    "zh": "文章",
    "pinyin": "wénzhāng",
    "en": "article",
    "category": "writing",
    "answers": [
      {
        "zh": "篇",
        "formal": true
      }
    ],
    "sentence": "他昨天完成了一{blank}文章。"
  },
  {
    "zh": "诗",
    "pinyin": "shī",
    "en": "poem",
    "category": "writing",
    "answers": [
      {
        "zh": "首",
        "formal": true
      },
      {
        "zh": "篇",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "书架上放着一{blank}诗。"
  },
  {
    "zh": "歌词",
    "pinyin": "gēcí",
    "en": "lyrics",
    "category": "writing",
    "answers": [
      {
        "zh": "首",
        "formal": true
      },
      {
        "zh": "段",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "朋友给我推荐了一{blank}歌词。"
  },
  {
    "zh": "歌",
    "pinyin": "gē",
    "en": "song",
    "category": "music",
    "answers": [
      {
        "zh": "首",
        "formal": true
      }
    ],
    "sentence": "她轻轻哼了一{blank}歌。"
  },
  {
    "zh": "音乐",
    "pinyin": "yīnyuè",
    "en": "music",
    "category": "music",
    "answers": [
      {
        "zh": "段",
        "formal": true
      },
      {
        "zh": "首",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "电台里刚播了一{blank}音乐。"
  },
  {
    "zh": "电影",
    "pinyin": "diànyǐng",
    "en": "movie",
    "category": "media",
    "answers": [
      {
        "zh": "部",
        "formal": true
      },
      {
        "zh": "场",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "朋友推荐我看一{blank}电影。"
  },
  {
    "zh": "电视剧",
    "pinyin": "diànshìjù",
    "en": "TV series",
    "category": "media",
    "answers": [
      {
        "zh": "部",
        "formal": true
      },
      {
        "zh": "集",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "电视上正在播一{blank}电视剧。"
  },
  {
    "zh": "节目",
    "pinyin": "jiémù",
    "en": "program",
    "category": "media",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "期",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我看了一{blank}节目。"
  },
  {
    "zh": "新闻",
    "pinyin": "xīnwén",
    "en": "news item",
    "category": "media",
    "answers": [
      {
        "zh": "则",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "电视上刚播了一{blank}新闻。"
  },
  {
    "zh": "故事",
    "pinyin": "gùshi",
    "en": "story",
    "category": "writing",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "则",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "篇",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "朋友给我推荐了一{blank}故事。"
  },
  {
    "zh": "笑话",
    "pinyin": "xiàohua",
    "en": "joke",
    "category": "writing",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "则",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他讲了一{blank}笑话。"
  },
  {
    "zh": "问题",
    "pinyin": "wèntí",
    "en": "question; problem",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "道",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "关于这一{blank}问题，我们以后再谈。"
  },
  {
    "zh": "题",
    "pinyin": "tí",
    "en": "question (exercise)",
    "category": "abstract",
    "answers": [
      {
        "zh": "道",
        "formal": true
      }
    ],
    "sentence": "大家都在谈论这一{blank}题。"
  },
  {
    "zh": "题目",
    "pinyin": "tímù",
    "en": "topic; question",
    "category": "abstract",
    "answers": [
      {
        "zh": "道",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "关于这一{blank}题目，我们以后再谈。"
  },
  {
    "zh": "作业",
    "pinyin": "zuòyè",
    "en": "homework",
    "category": "abstract",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "项",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}作业让我想了很久。"
  },
  {
    "zh": "任务",
    "pinyin": "rènwu",
    "en": "task",
    "category": "abstract",
    "answers": [
      {
        "zh": "项",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}任务让我想了很久。"
  },
  {
    "zh": "计划",
    "pinyin": "jìhuà",
    "en": "plan",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "项",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "份",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你对这一{blank}计划有什么看法？"
  },
  {
    "zh": "方案",
    "pinyin": "fāngàn",
    "en": "proposal; plan",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "份",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "套",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这一{blank}方案对他来说很重要。"
  },
  {
    "zh": "办法",
    "pinyin": "bànfǎ",
    "en": "way; method",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "种",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这一{blank}办法对他来说很重要。"
  },
  {
    "zh": "主意",
    "pinyin": "zhǔyi",
    "en": "idea",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "这一{blank}主意对他来说很重要。"
  },
  {
    "zh": "想法",
    "pinyin": "xiǎngfǎ",
    "en": "idea; thought",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "关于这一{blank}想法，我们以后再谈。"
  },
  {
    "zh": "建议",
    "pinyin": "jiànyì",
    "en": "suggestion",
    "category": "abstract",
    "answers": [
      {
        "zh": "条",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "关于这一{blank}建议，我们以后再谈。"
  },
  {
    "zh": "意见",
    "pinyin": "yìjiàn",
    "en": "opinion",
    "category": "abstract",
    "answers": [
      {
        "zh": "条",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "关于这一{blank}意见，我们以后再谈。"
  },
  {
    "zh": "消息",
    "pinyin": "xiāoxi",
    "en": "news; message",
    "category": "media",
    "answers": [
      {
        "zh": "条",
        "formal": true
      },
      {
        "zh": "则",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我刚收到一{blank}消息。"
  },
  {
    "zh": "短信",
    "pinyin": "duǎnxìn",
    "en": "text message",
    "category": "media",
    "answers": [
      {
        "zh": "条",
        "formal": true
      }
    ],
    "sentence": "他给我发了一{blank}短信。"
  },
  {
    "zh": "邮件",
    "pinyin": "yóujiàn",
    "en": "email",
    "category": "document",
    "answers": [
      {
        "zh": "封",
        "formal": true
      }
    ],
    "sentence": "他递给我一{blank}邮件。"
  },
  {
    "zh": "微信",
    "pinyin": "wēixìn",
    "en": "WeChat message",
    "category": "media",
    "answers": [
      {
        "zh": "条",
        "formal": true
      }
    ],
    "sentence": "她给我发了一{blank}微信。"
  },
  {
    "zh": "电话",
    "pinyin": "diànhuà",
    "en": "phone call",
    "category": "abstract",
    "answers": [
      {
        "zh": "通",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}电话让我想了很久。"
  },
  {
    "zh": "手机",
    "pinyin": "shǒujī",
    "en": "mobile phone",
    "category": "object",
    "answers": [
      {
        "zh": "部",
        "formal": true
      },
      {
        "zh": "台",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他从包里拿出一{blank}手机。"
  },
  {
    "zh": "电脑",
    "pinyin": "diànnǎo",
    "en": "computer",
    "category": "object",
    "answers": [
      {
        "zh": "台",
        "formal": true
      },
      {
        "zh": "部",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "她手里拿着一{blank}电脑。"
  },
  {
    "zh": "电视",
    "pinyin": "diànshì",
    "en": "TV set",
    "category": "room",
    "answers": [
      {
        "zh": "台",
        "formal": true
      }
    ],
    "sentence": "屋里摆着一{blank}电视。"
  },
  {
    "zh": "冰箱",
    "pinyin": "bīngxiāng",
    "en": "refrigerator",
    "category": "room",
    "answers": [
      {
        "zh": "台",
        "formal": true
      }
    ],
    "sentence": "房间里放着一{blank}冰箱。"
  },
  {
    "zh": "洗衣机",
    "pinyin": "xǐyījī",
    "en": "washing machine",
    "category": "room",
    "answers": [
      {
        "zh": "台",
        "formal": true
      }
    ],
    "sentence": "屋里摆着一{blank}洗衣机。"
  },
  {
    "zh": "空调",
    "pinyin": "kōngtiáo",
    "en": "air conditioner",
    "category": "room",
    "answers": [
      {
        "zh": "台",
        "formal": true
      }
    ],
    "sentence": "昨天刚送来一{blank}空调。"
  },
  {
    "zh": "相机",
    "pinyin": "xiàngjī",
    "en": "camera",
    "category": "object",
    "answers": [
      {
        "zh": "台",
        "formal": true
      },
      {
        "zh": "部",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "她手里拿着一{blank}相机。"
  },
  {
    "zh": "收音机",
    "pinyin": "shōuyīnjī",
    "en": "radio",
    "category": "object",
    "answers": [
      {
        "zh": "台",
        "formal": true
      }
    ],
    "sentence": "房间里有一{blank}收音机。"
  },
  {
    "zh": "手表",
    "pinyin": "shǒubiǎo",
    "en": "wristwatch",
    "category": "object",
    "answers": [
      {
        "zh": "块",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他从包里拿出一{blank}手表。"
  },
  {
    "zh": "钟",
    "pinyin": "zhōng",
    "en": "clock",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "座",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这是谁的一{blank}钟？"
  },
  {
    "zh": "灯",
    "pinyin": "dēng",
    "en": "lamp",
    "category": "object",
    "answers": [
      {
        "zh": "盏",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "桌子上放着一{blank}灯。"
  },
  {
    "zh": "蜡烛",
    "pinyin": "làzhú",
    "en": "candle",
    "category": "object",
    "answers": [
      {
        "zh": "根",
        "formal": true
      },
      {
        "zh": "支",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你看见我的那一{blank}蜡烛了吗？"
  },
  {
    "zh": "伞",
    "pinyin": "sǎn",
    "en": "umbrella",
    "category": "object",
    "answers": [
      {
        "zh": "把",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我昨天刚买了一{blank}伞。"
  },
  {
    "zh": "钥匙",
    "pinyin": "yàoshi",
    "en": "key",
    "category": "object",
    "answers": [
      {
        "zh": "把",
        "formal": true
      },
      {
        "zh": "串",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我昨天刚买了一{blank}钥匙。"
  },
  {
    "zh": "锁",
    "pinyin": "suǒ",
    "en": "lock",
    "category": "object",
    "answers": [
      {
        "zh": "把",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "架子上摆着一{blank}锁。"
  },
  {
    "zh": "刀",
    "pinyin": "dāo",
    "en": "knife",
    "category": "object",
    "answers": [
      {
        "zh": "把",
        "formal": true
      }
    ],
    "sentence": "架子上摆着一{blank}刀。"
  },
  {
    "zh": "剪刀",
    "pinyin": "jiǎndāo",
    "en": "scissors",
    "category": "object",
    "answers": [
      {
        "zh": "把",
        "formal": true
      }
    ],
    "sentence": "我昨天刚买了一{blank}剪刀。"
  },
  {
    "zh": "吉他",
    "pinyin": "jítā",
    "en": "guitar",
    "category": "room",
    "answers": [
      {
        "zh": "把",
        "formal": true
      }
    ],
    "sentence": "搬家时，我们买了一{blank}吉他。"
  },
  {
    "zh": "钢琴",
    "pinyin": "gāngqín",
    "en": "piano",
    "category": "room",
    "answers": [
      {
        "zh": "架",
        "formal": true
      }
    ],
    "sentence": "家里有一{blank}钢琴。"
  },
  {
    "zh": "小提琴",
    "pinyin": "xiǎotíqín",
    "en": "violin",
    "category": "room",
    "answers": [
      {
        "zh": "把",
        "formal": true
      }
    ],
    "sentence": "我家里新添了一{blank}小提琴。"
  },
  {
    "zh": "椅子",
    "pinyin": "yǐzi",
    "en": "chair",
    "category": "room",
    "answers": [
      {
        "zh": "把",
        "formal": true
      },
      {
        "zh": "张",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "屋里摆着一{blank}椅子。"
  },
  {
    "zh": "桌子",
    "pinyin": "zhuōzi",
    "en": "table",
    "category": "room",
    "answers": [
      {
        "zh": "张",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "昨天刚送来一{blank}桌子。"
  },
  {
    "zh": "床",
    "pinyin": "chuáng",
    "en": "bed",
    "category": "room",
    "answers": [
      {
        "zh": "张",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "搬家时，我们买了一{blank}床。"
  },
  {
    "zh": "沙发",
    "pinyin": "shāfā",
    "en": "sofa",
    "category": "room",
    "answers": [
      {
        "zh": "张",
        "formal": true
      },
      {
        "zh": "套",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "搬家时，我们买了一{blank}沙发。"
  },
  {
    "zh": "柜子",
    "pinyin": "guìzi",
    "en": "cabinet",
    "category": "room",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "组",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "搬家时，我们买了一{blank}柜子。"
  },
  {
    "zh": "书架",
    "pinyin": "shūjià",
    "en": "bookshelf",
    "category": "room",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "排",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "屋里摆着一{blank}书架。"
  },
  {
    "zh": "扇子",
    "pinyin": "shànzi",
    "en": "fan",
    "category": "object",
    "answers": [
      {
        "zh": "把",
        "formal": true
      }
    ],
    "sentence": "桌子上放着一{blank}扇子。"
  },
  {
    "zh": "镜子",
    "pinyin": "jìngzi",
    "en": "mirror",
    "category": "object",
    "answers": [
      {
        "zh": "面",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "架子上摆着一{blank}镜子。"
  },
  {
    "zh": "梳子",
    "pinyin": "shūzi",
    "en": "comb",
    "category": "object",
    "answers": [
      {
        "zh": "把",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "架子上摆着一{blank}梳子。"
  },
  {
    "zh": "毛巾",
    "pinyin": "máojīn",
    "en": "towel",
    "category": "object",
    "answers": [
      {
        "zh": "条",
        "formal": true
      }
    ],
    "sentence": "这是谁的一{blank}毛巾？"
  },
  {
    "zh": "被子",
    "pinyin": "bèizi",
    "en": "quilt",
    "category": "room",
    "answers": [
      {
        "zh": "床",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "屋里摆着一{blank}被子。"
  },
  {
    "zh": "枕头",
    "pinyin": "zhěntou",
    "en": "pillow",
    "category": "room",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "家里有一{blank}枕头。"
  },
  {
    "zh": "毯子",
    "pinyin": "tǎnzi",
    "en": "blanket",
    "category": "room",
    "answers": [
      {
        "zh": "条",
        "formal": true
      },
      {
        "zh": "床",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "昨天刚送来一{blank}毯子。"
  },
  {
    "zh": "窗帘",
    "pinyin": "chuānglián",
    "en": "curtain",
    "category": "room",
    "answers": [
      {
        "zh": "块",
        "formal": true
      },
      {
        "zh": "幅",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我家里新添了一{blank}窗帘。"
  },
  {
    "zh": "地毯",
    "pinyin": "dìtǎn",
    "en": "carpet",
    "category": "room",
    "answers": [
      {
        "zh": "块",
        "formal": true
      },
      {
        "zh": "张",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "家里有一{blank}地毯。"
  },
  {
    "zh": "布",
    "pinyin": "bù",
    "en": "cloth",
    "category": "object",
    "answers": [
      {
        "zh": "块",
        "formal": true
      },
      {
        "zh": "匹",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "她手里拿着一{blank}布。"
  },
  {
    "zh": "绳子",
    "pinyin": "shéngzi",
    "en": "rope",
    "category": "object",
    "answers": [
      {
        "zh": "根",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "架子上摆着一{blank}绳子。"
  },
  {
    "zh": "线",
    "pinyin": "xiàn",
    "en": "thread",
    "category": "object",
    "answers": [
      {
        "zh": "根",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你看见我的那一{blank}线了吗？"
  },
  {
    "zh": "针",
    "pinyin": "zhēn",
    "en": "needle",
    "category": "object",
    "answers": [
      {
        "zh": "根",
        "formal": true
      },
      {
        "zh": "枚",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "她手里拿着一{blank}针。"
  },
  {
    "zh": "钉子",
    "pinyin": "dīngzi",
    "en": "nail",
    "category": "object",
    "answers": [
      {
        "zh": "颗",
        "formal": true
      },
      {
        "zh": "枚",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "根",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这是谁的一{blank}钉子？"
  },
  {
    "zh": "石头",
    "pinyin": "shítou",
    "en": "stone",
    "category": "object",
    "answers": [
      {
        "zh": "块",
        "formal": true
      },
      {
        "zh": "颗",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他从包里拿出一{blank}石头。"
  },
  {
    "zh": "砖",
    "pinyin": "zhuān",
    "en": "brick",
    "category": "object",
    "answers": [
      {
        "zh": "块",
        "formal": true
      }
    ],
    "sentence": "架子上摆着一{blank}砖。"
  },
  {
    "zh": "木板",
    "pinyin": "mùbǎn",
    "en": "plank",
    "category": "object",
    "answers": [
      {
        "zh": "块",
        "formal": true
      }
    ],
    "sentence": "我昨天刚买了一{blank}木板。"
  },
  {
    "zh": "木头",
    "pinyin": "mùtou",
    "en": "wood",
    "category": "object",
    "answers": [
      {
        "zh": "块",
        "formal": true
      },
      {
        "zh": "根",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他从包里拿出一{blank}木头。"
  },
  {
    "zh": "橡皮",
    "pinyin": "xiàngpí",
    "en": "eraser",
    "category": "object",
    "answers": [
      {
        "zh": "块",
        "formal": true
      }
    ],
    "sentence": "房间里有一{blank}橡皮。"
  },
  {
    "zh": "铅笔",
    "pinyin": "qiānbǐ",
    "en": "pencil",
    "category": "object",
    "answers": [
      {
        "zh": "支",
        "formal": true
      },
      {
        "zh": "根",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我昨天刚买了一{blank}铅笔。"
  },
  {
    "zh": "钢笔",
    "pinyin": "gāngbǐ",
    "en": "fountain pen",
    "category": "object",
    "answers": [
      {
        "zh": "支",
        "formal": true
      }
    ],
    "sentence": "这是谁的一{blank}钢笔？"
  },
  {
    "zh": "笔",
    "pinyin": "bǐ",
    "en": "pen",
    "category": "object",
    "answers": [
      {
        "zh": "支",
        "formal": true
      }
    ],
    "sentence": "他从包里拿出一{blank}笔。"
  },
  {
    "zh": "毛笔",
    "pinyin": "máobǐ",
    "en": "writing brush",
    "category": "object",
    "answers": [
      {
        "zh": "支",
        "formal": true
      }
    ],
    "sentence": "他从包里拿出一{blank}毛笔。"
  },
  {
    "zh": "画笔",
    "pinyin": "huàbǐ",
    "en": "paintbrush",
    "category": "object",
    "answers": [
      {
        "zh": "支",
        "formal": true
      },
      {
        "zh": "把",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你看见我的那一{blank}画笔了吗？"
  },
  {
    "zh": "粉笔",
    "pinyin": "fěnbǐ",
    "en": "chalk",
    "category": "object",
    "answers": [
      {
        "zh": "支",
        "formal": true
      },
      {
        "zh": "根",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他从包里拿出一{blank}粉笔。"
  },
  {
    "zh": "尺子",
    "pinyin": "chǐzi",
    "en": "ruler",
    "category": "object",
    "answers": [
      {
        "zh": "把",
        "formal": true
      }
    ],
    "sentence": "房间里有一{blank}尺子。"
  },
  {
    "zh": "书包",
    "pinyin": "shūbāo",
    "en": "schoolbag",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我昨天刚买了一{blank}书包。"
  },
  {
    "zh": "铅笔盒",
    "pinyin": "qiānbǐhé",
    "en": "pencil case",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我昨天刚买了一{blank}铅笔盒。"
  },
  {
    "zh": "卡片",
    "pinyin": "kǎpiàn",
    "en": "card",
    "category": "object",
    "answers": [
      {
        "zh": "张",
        "formal": true
      }
    ],
    "sentence": "架子上摆着一{blank}卡片。"
  },
  {
    "zh": "光盘",
    "pinyin": "guāngpán",
    "en": "CD",
    "category": "object",
    "answers": [
      {
        "zh": "张",
        "formal": true
      }
    ],
    "sentence": "这是谁的一{blank}光盘？"
  },
  {
    "zh": "磁带",
    "pinyin": "cídài",
    "en": "cassette tape",
    "category": "object",
    "answers": [
      {
        "zh": "盘",
        "formal": true
      },
      {
        "zh": "盒",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "桌子上放着一{blank}磁带。"
  },
  {
    "zh": "电池",
    "pinyin": "diànchí",
    "en": "battery",
    "category": "object",
    "answers": [
      {
        "zh": "节",
        "formal": true
      },
      {
        "zh": "块",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "她手里拿着一{blank}电池。"
  },
  {
    "zh": "灯泡",
    "pinyin": "dēngpào",
    "en": "light bulb",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "桌子上放着一{blank}灯泡。"
  },
  {
    "zh": "火柴",
    "pinyin": "huǒchái",
    "en": "match",
    "category": "object",
    "answers": [
      {
        "zh": "根",
        "formal": true
      },
      {
        "zh": "盒",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "她手里拿着一{blank}火柴。"
  },
  {
    "zh": "打火机",
    "pinyin": "dǎhuǒjī",
    "en": "lighter",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "架子上摆着一{blank}打火机。"
  },
  {
    "zh": "香烟",
    "pinyin": "xiāngyān",
    "en": "cigarette",
    "category": "object",
    "answers": [
      {
        "zh": "支",
        "formal": true
      },
      {
        "zh": "根",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "包",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "她手里拿着一{blank}香烟。"
  },
  {
    "zh": "礼物",
    "pinyin": "lǐwù",
    "en": "gift",
    "category": "abstract",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "件",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "大家都在谈论这一{blank}礼物。"
  },
  {
    "zh": "红包",
    "pinyin": "hóngbāo",
    "en": "red envelope",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "桌子上放着一{blank}红包。"
  },
  {
    "zh": "钱",
    "pinyin": "qián",
    "en": "money",
    "category": "abstract",
    "answers": [
      {
        "zh": "笔",
        "formal": true
      },
      {
        "zh": "沓",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这是一{blank}钱。"
  },
  {
    "zh": "工资",
    "pinyin": "gōngzī",
    "en": "salary",
    "category": "abstract",
    "answers": [
      {
        "zh": "笔",
        "formal": true
      },
      {
        "zh": "份",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他这个月拿到了一{blank}工资。"
  },
  {
    "zh": "奖金",
    "pinyin": "jiǎngjīn",
    "en": "bonus",
    "category": "abstract",
    "answers": [
      {
        "zh": "笔",
        "formal": true
      },
      {
        "zh": "份",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他这个月拿到了一{blank}奖金。"
  },
  {
    "zh": "存款",
    "pinyin": "cúnkuǎn",
    "en": "savings",
    "category": "abstract",
    "answers": [
      {
        "zh": "笔",
        "formal": true
      }
    ],
    "sentence": "你对这一{blank}存款有什么看法？"
  },
  {
    "zh": "债",
    "pinyin": "zhài",
    "en": "debt",
    "category": "abstract",
    "answers": [
      {
        "zh": "笔",
        "formal": true
      }
    ],
    "sentence": "这一{blank}债对他来说很重要。"
  },
  {
    "zh": "账",
    "pinyin": "zhàng",
    "en": "bill; account",
    "category": "abstract",
    "answers": [
      {
        "zh": "本",
        "formal": true
      },
      {
        "zh": "笔",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这是一{blank}账。"
  },
  {
    "zh": "发票",
    "pinyin": "fāpiào",
    "en": "invoice",
    "category": "document",
    "answers": [
      {
        "zh": "张",
        "formal": true
      }
    ],
    "sentence": "请给我开一{blank}发票。"
  },
  {
    "zh": "票",
    "pinyin": "piào",
    "en": "ticket",
    "category": "object",
    "answers": [
      {
        "zh": "张",
        "formal": true
      }
    ],
    "sentence": "架子上摆着一{blank}票。"
  },
  {
    "zh": "电影票",
    "pinyin": "diànyǐngpiào",
    "en": "movie ticket",
    "category": "object",
    "answers": [
      {
        "zh": "张",
        "formal": true
      }
    ],
    "sentence": "房间里有一{blank}电影票。"
  },
  {
    "zh": "机票",
    "pinyin": "jīpiào",
    "en": "plane ticket",
    "category": "object",
    "answers": [
      {
        "zh": "张",
        "formal": true
      }
    ],
    "sentence": "他从包里拿出一{blank}机票。"
  },
  {
    "zh": "车票",
    "pinyin": "chēpiào",
    "en": "travel ticket",
    "category": "object",
    "answers": [
      {
        "zh": "张",
        "formal": true
      }
    ],
    "sentence": "这是谁的一{blank}车票？"
  },
  {
    "zh": "门票",
    "pinyin": "ménpiào",
    "en": "admission ticket",
    "category": "object",
    "answers": [
      {
        "zh": "张",
        "formal": true
      }
    ],
    "sentence": "他从包里拿出一{blank}门票。"
  },
  {
    "zh": "硬币",
    "pinyin": "yìngbì",
    "en": "coin",
    "category": "object",
    "answers": [
      {
        "zh": "枚",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "钱包里有一{blank}硬币。"
  },
  {
    "zh": "纸币",
    "pinyin": "zhǐbì",
    "en": "banknote",
    "category": "object",
    "answers": [
      {
        "zh": "张",
        "formal": true
      }
    ],
    "sentence": "钱包里有一{blank}纸币。"
  },
  {
    "zh": "钞票",
    "pinyin": "chāopiào",
    "en": "banknote",
    "category": "object",
    "answers": [
      {
        "zh": "张",
        "formal": true
      },
      {
        "zh": "沓",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "她从包里拿出一{blank}钞票。"
  },
  {
    "zh": "房子",
    "pinyin": "fángzi",
    "en": "house",
    "category": "place",
    "answers": [
      {
        "zh": "栋",
        "formal": true
      },
      {
        "zh": "座",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "套",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "地图上标着一{blank}房子。"
  },
  {
    "zh": "房间",
    "pinyin": "fángjiān",
    "en": "room",
    "category": "place",
    "answers": [
      {
        "zh": "间",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "房子里有一{blank}房间。"
  },
  {
    "zh": "卧室",
    "pinyin": "wòshì",
    "en": "bedroom",
    "category": "place",
    "answers": [
      {
        "zh": "间",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "房子里有一{blank}卧室。"
  },
  {
    "zh": "厨房",
    "pinyin": "chúfáng",
    "en": "kitchen",
    "category": "place",
    "answers": [
      {
        "zh": "间",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "房子里有一{blank}厨房。"
  },
  {
    "zh": "教室",
    "pinyin": "jiàoshì",
    "en": "classroom",
    "category": "place",
    "answers": [
      {
        "zh": "间",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "学校里有一{blank}教室。"
  },
  {
    "zh": "办公室",
    "pinyin": "bàngōngshì",
    "en": "office",
    "category": "place",
    "answers": [
      {
        "zh": "间",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "公司里有一{blank}办公室。"
  },
  {
    "zh": "公寓",
    "pinyin": "gōngyù",
    "en": "apartment",
    "category": "place",
    "answers": [
      {
        "zh": "套",
        "formal": true
      },
      {
        "zh": "间",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "附近有一{blank}公寓。"
  },
  {
    "zh": "楼",
    "pinyin": "lóu",
    "en": "building; floor",
    "category": "place",
    "answers": [
      {
        "zh": "栋",
        "formal": true
      },
      {
        "zh": "座",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "层",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "地图上标着一{blank}楼。"
  },
  {
    "zh": "大楼",
    "pinyin": "dàlóu",
    "en": "large building",
    "category": "place",
    "answers": [
      {
        "zh": "栋",
        "formal": true
      },
      {
        "zh": "座",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我从远处看到一{blank}大楼。"
  },
  {
    "zh": "学校",
    "pinyin": "xuéxiào",
    "en": "school",
    "category": "place",
    "answers": [
      {
        "zh": "所",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我从远处看到一{blank}学校。"
  },
  {
    "zh": "大学",
    "pinyin": "dàxué",
    "en": "university",
    "category": "place",
    "answers": [
      {
        "zh": "所",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}大学看上去很漂亮。"
  },
  {
    "zh": "医院",
    "pinyin": "yīyuàn",
    "en": "hospital",
    "category": "place",
    "answers": [
      {
        "zh": "家",
        "formal": true
      },
      {
        "zh": "所",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "附近有一{blank}医院。"
  },
  {
    "zh": "银行",
    "pinyin": "yínháng",
    "en": "bank",
    "category": "place",
    "answers": [
      {
        "zh": "家",
        "formal": true
      }
    ],
    "sentence": "我们城市里有一{blank}银行。"
  },
  {
    "zh": "公司",
    "pinyin": "gōngsī",
    "en": "company",
    "category": "place",
    "answers": [
      {
        "zh": "家",
        "formal": true
      }
    ],
    "sentence": "我从远处看到一{blank}公司。"
  },
  {
    "zh": "工厂",
    "pinyin": "gōngchǎng",
    "en": "factory",
    "category": "place",
    "answers": [
      {
        "zh": "家",
        "formal": true
      },
      {
        "zh": "座",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}工厂看上去很漂亮。"
  },
  {
    "zh": "商店",
    "pinyin": "shāngdiàn",
    "en": "shop",
    "category": "place",
    "answers": [
      {
        "zh": "家",
        "formal": true
      },
      {
        "zh": "间",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "地图上标着一{blank}商店。"
  },
  {
    "zh": "超市",
    "pinyin": "chāoshì",
    "en": "supermarket",
    "category": "place",
    "answers": [
      {
        "zh": "家",
        "formal": true
      }
    ],
    "sentence": "地图上标着一{blank}超市。"
  },
  {
    "zh": "饭店",
    "pinyin": "fàndiàn",
    "en": "restaurant",
    "category": "place",
    "answers": [
      {
        "zh": "家",
        "formal": true
      }
    ],
    "sentence": "附近有一{blank}饭店。"
  },
  {
    "zh": "酒店",
    "pinyin": "jiǔdiàn",
    "en": "hotel",
    "category": "place",
    "answers": [
      {
        "zh": "家",
        "formal": true
      },
      {
        "zh": "座",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "照片里是一{blank}酒店。"
  },
  {
    "zh": "图书馆",
    "pinyin": "túshūguǎn",
    "en": "library",
    "category": "place",
    "answers": [
      {
        "zh": "座",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "地图上标着一{blank}图书馆。"
  },
  {
    "zh": "博物馆",
    "pinyin": "bówùguǎn",
    "en": "museum",
    "category": "place",
    "answers": [
      {
        "zh": "座",
        "formal": true
      },
      {
        "zh": "家",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我们城市里有一{blank}博物馆。"
  },
  {
    "zh": "公园",
    "pinyin": "gōngyuán",
    "en": "park",
    "category": "place",
    "answers": [
      {
        "zh": "座",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}公园看上去很漂亮。"
  },
  {
    "zh": "机场",
    "pinyin": "jīchǎng",
    "en": "airport",
    "category": "place",
    "answers": [
      {
        "zh": "座",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "附近有一{blank}机场。"
  },
  {
    "zh": "车站",
    "pinyin": "chēzhàn",
    "en": "station",
    "category": "place",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "座",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我从远处看到一{blank}车站。"
  },
  {
    "zh": "桥",
    "pinyin": "qiáo",
    "en": "bridge",
    "category": "place",
    "answers": [
      {
        "zh": "座",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我从远处看到一{blank}桥。"
  },
  {
    "zh": "大门",
    "pinyin": "dàmén",
    "en": "main gate; main door",
    "category": "place",
    "answers": [
      {
        "zh": "扇",
        "formal": true
      }
    ],
    "sentence": "房子前面有一{blank}大门。"
  },
  {
    "zh": "窗户",
    "pinyin": "chuānghu",
    "en": "window",
    "category": "place",
    "answers": [
      {
        "zh": "扇",
        "formal": true
      }
    ],
    "sentence": "房间里有一{blank}窗户。"
  },
  {
    "zh": "旗子",
    "pinyin": "qízi",
    "en": "flag",
    "category": "place",
    "answers": [
      {
        "zh": "面",
        "formal": true
      }
    ],
    "sentence": "广场上有一{blank}旗子。"
  },
  {
    "zh": "塔",
    "pinyin": "tǎ",
    "en": "tower",
    "category": "place",
    "answers": [
      {
        "zh": "座",
        "formal": true
      }
    ],
    "sentence": "照片里是一{blank}塔。"
  },
  {
    "zh": "庙",
    "pinyin": "miào",
    "en": "temple",
    "category": "place",
    "answers": [
      {
        "zh": "座",
        "formal": true
      }
    ],
    "sentence": "附近有一{blank}庙。"
  },
  {
    "zh": "教堂",
    "pinyin": "jiàotáng",
    "en": "church",
    "category": "place",
    "answers": [
      {
        "zh": "座",
        "formal": true
      }
    ],
    "sentence": "我从远处看到一{blank}教堂。"
  },
  {
    "zh": "城堡",
    "pinyin": "chéngbǎo",
    "en": "castle",
    "category": "place",
    "answers": [
      {
        "zh": "座",
        "formal": true
      }
    ],
    "sentence": "这{blank}城堡看上去很漂亮。"
  },
  {
    "zh": "城市",
    "pinyin": "chéngshì",
    "en": "city",
    "category": "place",
    "answers": [
      {
        "zh": "座",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我们城市里有一{blank}城市。"
  },
  {
    "zh": "国家",
    "pinyin": "guójiā",
    "en": "country",
    "category": "place",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "附近有一{blank}国家。"
  },
  {
    "zh": "省",
    "pinyin": "shěng",
    "en": "province",
    "category": "place",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "我们国家有一{blank}省。"
  },
  {
    "zh": "村",
    "pinyin": "cūn",
    "en": "village",
    "category": "place",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "座",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "山脚下有一{blank}村。"
  },
  {
    "zh": "岛",
    "pinyin": "dǎo",
    "en": "island",
    "category": "place",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "座",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我从远处看到一{blank}岛。"
  },
  {
    "zh": "山",
    "pinyin": "shān",
    "en": "mountain",
    "category": "nature",
    "answers": [
      {
        "zh": "座",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他指着一{blank}山让我看。"
  },
  {
    "zh": "河",
    "pinyin": "hé",
    "en": "river",
    "category": "nature",
    "answers": [
      {
        "zh": "条",
        "formal": true
      }
    ],
    "sentence": "远处有一{blank}河。"
  },
  {
    "zh": "江",
    "pinyin": "jiāng",
    "en": "river",
    "category": "nature",
    "answers": [
      {
        "zh": "条",
        "formal": true
      }
    ],
    "sentence": "他指着一{blank}江让我看。"
  },
  {
    "zh": "湖",
    "pinyin": "hú",
    "en": "lake",
    "category": "nature",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "片",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他指着一{blank}湖让我看。"
  },
  {
    "zh": "海",
    "pinyin": "hǎi",
    "en": "sea",
    "category": "nature",
    "answers": [
      {
        "zh": "片",
        "formal": true
      }
    ],
    "sentence": "他指着一{blank}海让我看。"
  },
  {
    "zh": "森林",
    "pinyin": "sēnlín",
    "en": "forest",
    "category": "nature",
    "answers": [
      {
        "zh": "片",
        "formal": true
      }
    ],
    "sentence": "画上画着一{blank}森林。"
  },
  {
    "zh": "草原",
    "pinyin": "cǎoyuán",
    "en": "grassland",
    "category": "nature",
    "answers": [
      {
        "zh": "片",
        "formal": true
      }
    ],
    "sentence": "我看见了一{blank}草原。"
  },
  {
    "zh": "沙漠",
    "pinyin": "shāmò",
    "en": "desert",
    "category": "nature",
    "answers": [
      {
        "zh": "片",
        "formal": true
      }
    ],
    "sentence": "照片里有一{blank}沙漠。"
  },
  {
    "zh": "花园",
    "pinyin": "huāyuán",
    "en": "garden",
    "category": "place",
    "answers": [
      {
        "zh": "座",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我们城市里有一{blank}花园。"
  },
  {
    "zh": "广场",
    "pinyin": "guǎngchǎng",
    "en": "square",
    "category": "place",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "座",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}广场看上去很漂亮。"
  },
  {
    "zh": "车",
    "pinyin": "chē",
    "en": "car",
    "category": "transport",
    "answers": [
      {
        "zh": "辆",
        "formal": true
      }
    ],
    "sentence": "这{blank}车看起来很新。"
  },
  {
    "zh": "汽车",
    "pinyin": "qìchē",
    "en": "car",
    "category": "transport",
    "answers": [
      {
        "zh": "辆",
        "formal": true
      },
      {
        "zh": "台",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他刚买了一{blank}汽车。"
  },
  {
    "zh": "自行车",
    "pinyin": "zìxíngchē",
    "en": "bicycle",
    "category": "transport",
    "answers": [
      {
        "zh": "辆",
        "formal": true
      }
    ],
    "sentence": "这{blank}自行车看起来很新。"
  },
  {
    "zh": "摩托车",
    "pinyin": "mótuōchē",
    "en": "motorcycle",
    "category": "transport",
    "answers": [
      {
        "zh": "辆",
        "formal": true
      }
    ],
    "sentence": "路上有一{blank}摩托车正慢慢开过来。"
  },
  {
    "zh": "卡车",
    "pinyin": "kǎchē",
    "en": "truck",
    "category": "transport",
    "answers": [
      {
        "zh": "辆",
        "formal": true
      },
      {
        "zh": "台",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我见过一{blank}卡车。"
  },
  {
    "zh": "公交车",
    "pinyin": "gōngjiāochē",
    "en": "bus",
    "category": "transport",
    "answers": [
      {
        "zh": "辆",
        "formal": true
      },
      {
        "zh": "台",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "路边停着一{blank}公交车。"
  },
  {
    "zh": "出租车",
    "pinyin": "chūzūchē",
    "en": "taxi",
    "category": "transport",
    "answers": [
      {
        "zh": "辆",
        "formal": true
      }
    ],
    "sentence": "路上有一{blank}出租车正慢慢开过来。"
  },
  {
    "zh": "火车",
    "pinyin": "huǒchē",
    "en": "train",
    "category": "transport",
    "answers": [
      {
        "zh": "列",
        "formal": true
      },
      {
        "zh": "辆",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "路上有一{blank}火车正慢慢开过来。"
  },
  {
    "zh": "飞机",
    "pinyin": "fēijī",
    "en": "airplane",
    "category": "transport",
    "answers": [
      {
        "zh": "架",
        "formal": true
      }
    ],
    "sentence": "路上有一{blank}飞机正慢慢开过来。"
  },
  {
    "zh": "船",
    "pinyin": "chuán",
    "en": "boat",
    "category": "transport",
    "answers": [
      {
        "zh": "艘",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "路上有一{blank}船正慢慢开过来。"
  },
  {
    "zh": "轮船",
    "pinyin": "lúnchuán",
    "en": "ship",
    "category": "transport",
    "answers": [
      {
        "zh": "艘",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}轮船看起来很新。"
  },
  {
    "zh": "帆船",
    "pinyin": "fānchuán",
    "en": "sailboat",
    "category": "transport",
    "answers": [
      {
        "zh": "艘",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "门口有一{blank}帆船。"
  },
  {
    "zh": "地铁",
    "pinyin": "dìtiě",
    "en": "subway",
    "category": "transport",
    "answers": [
      {
        "zh": "列",
        "formal": true
      }
    ],
    "sentence": "车站里有一{blank}地铁。"
  },
  {
    "zh": "拖拉机",
    "pinyin": "tuōlājī",
    "en": "tractor",
    "category": "transport",
    "answers": [
      {
        "zh": "台",
        "formal": true
      },
      {
        "zh": "辆",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我见过一{blank}拖拉机。"
  },
  {
    "zh": "衣服",
    "pinyin": "yīfu",
    "en": "clothes",
    "category": "clothing",
    "answers": [
      {
        "zh": "件",
        "formal": true
      },
      {
        "zh": "套",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "她试了一{blank}衣服，觉得很合适。"
  },
  {
    "zh": "衬衫",
    "pinyin": "chènshān",
    "en": "shirt",
    "category": "clothing",
    "answers": [
      {
        "zh": "件",
        "formal": true
      }
    ],
    "sentence": "出门前，他又检查了一{blank}衬衫。"
  },
  {
    "zh": "裤子",
    "pinyin": "kùzi",
    "en": "pants",
    "category": "clothing",
    "answers": [
      {
        "zh": "条",
        "formal": true
      }
    ],
    "sentence": "我买了一{blank}裤子。"
  },
  {
    "zh": "裙子",
    "pinyin": "qúnzi",
    "en": "skirt",
    "category": "clothing",
    "answers": [
      {
        "zh": "条",
        "formal": true
      }
    ],
    "sentence": "这{blank}裙子是新的。"
  },
  {
    "zh": "外套",
    "pinyin": "wàitào",
    "en": "coat",
    "category": "clothing",
    "answers": [
      {
        "zh": "件",
        "formal": true
      }
    ],
    "sentence": "我买了一{blank}外套。"
  },
  {
    "zh": "大衣",
    "pinyin": "dàyī",
    "en": "overcoat",
    "category": "clothing",
    "answers": [
      {
        "zh": "件",
        "formal": true
      }
    ],
    "sentence": "这{blank}大衣是新的。"
  },
  {
    "zh": "毛衣",
    "pinyin": "máoyī",
    "en": "sweater",
    "category": "clothing",
    "answers": [
      {
        "zh": "件",
        "formal": true
      }
    ],
    "sentence": "出门前，他又检查了一{blank}毛衣。"
  },
  {
    "zh": "T恤",
    "pinyin": "T-xù",
    "en": "T-shirt",
    "category": "clothing",
    "answers": [
      {
        "zh": "件",
        "formal": true
      }
    ],
    "sentence": "收拾行李时，我带了一{blank}T恤。"
  },
  {
    "zh": "帽子",
    "pinyin": "màozi",
    "en": "hat",
    "category": "clothing",
    "answers": [
      {
        "zh": "顶",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我买了一{blank}帽子。"
  },
  {
    "zh": "鞋",
    "pinyin": "xié",
    "en": "shoe",
    "category": "clothing",
    "answers": [
      {
        "zh": "双",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "商店里挂着一{blank}鞋。"
  },
  {
    "zh": "袜子",
    "pinyin": "wàzi",
    "en": "sock",
    "category": "clothing",
    "answers": [
      {
        "zh": "双",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "商店里挂着一{blank}袜子。"
  },
  {
    "zh": "手套",
    "pinyin": "shǒutào",
    "en": "glove",
    "category": "clothing",
    "answers": [
      {
        "zh": "双",
        "formal": true
      },
      {
        "zh": "副",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "出门前，他又检查了一{blank}手套。"
  },
  {
    "zh": "眼镜",
    "pinyin": "yǎnjìng",
    "en": "glasses",
    "category": "clothing",
    "answers": [
      {
        "zh": "副",
        "formal": true
      }
    ],
    "sentence": "出门前，他又检查了一{blank}眼镜。"
  },
  {
    "zh": "围巾",
    "pinyin": "wéijīn",
    "en": "scarf",
    "category": "clothing",
    "answers": [
      {
        "zh": "条",
        "formal": true
      }
    ],
    "sentence": "她试了一{blank}围巾，觉得很合适。"
  },
  {
    "zh": "领带",
    "pinyin": "lǐngdài",
    "en": "tie",
    "category": "clothing",
    "answers": [
      {
        "zh": "条",
        "formal": true
      }
    ],
    "sentence": "收拾行李时，我带了一{blank}领带。"
  },
  {
    "zh": "腰带",
    "pinyin": "yāodài",
    "en": "belt",
    "category": "clothing",
    "answers": [
      {
        "zh": "条",
        "formal": true
      }
    ],
    "sentence": "她试了一{blank}腰带，觉得很合适。"
  },
  {
    "zh": "背包",
    "pinyin": "bēibāo",
    "en": "backpack",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这是谁的一{blank}背包？"
  },
  {
    "zh": "钱包",
    "pinyin": "qiánbāo",
    "en": "wallet",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "她手里拿着一{blank}钱包。"
  },
  {
    "zh": "行李箱",
    "pinyin": "xínglixiāng",
    "en": "suitcase",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我昨天刚买了一{blank}行李箱。"
  },
  {
    "zh": "袋子",
    "pinyin": "dàizi",
    "en": "bag",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我昨天刚买了一{blank}袋子。"
  },
  {
    "zh": "盒子",
    "pinyin": "hézi",
    "en": "box",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我昨天刚买了一{blank}盒子。"
  },
  {
    "zh": "瓶子",
    "pinyin": "píngzi",
    "en": "bottle",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "架子上摆着一{blank}瓶子。"
  },
  {
    "zh": "杯子",
    "pinyin": "bēizi",
    "en": "cup",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "桌子上放着一{blank}杯子。"
  },
  {
    "zh": "碗",
    "pinyin": "wǎn",
    "en": "bowl",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我昨天刚买了一{blank}碗。"
  },
  {
    "zh": "盘子",
    "pinyin": "pánzi",
    "en": "plate",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你看见我的那一{blank}盘子了吗？"
  },
  {
    "zh": "筷子",
    "pinyin": "kuàizi",
    "en": "chopsticks",
    "category": "object",
    "answers": [
      {
        "zh": "双",
        "formal": true
      },
      {
        "zh": "根",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你看见我的那一{blank}筷子了吗？"
  },
  {
    "zh": "勺子",
    "pinyin": "sháozi",
    "en": "spoon",
    "category": "object",
    "answers": [
      {
        "zh": "把",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这是谁的一{blank}勺子？"
  },
  {
    "zh": "叉子",
    "pinyin": "chāzi",
    "en": "fork",
    "category": "object",
    "answers": [
      {
        "zh": "把",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这是谁的一{blank}叉子？"
  },
  {
    "zh": "锅",
    "pinyin": "guō",
    "en": "pot",
    "category": "kitchen",
    "answers": [
      {
        "zh": "口",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "妈妈刚洗好一{blank}锅。"
  },
  {
    "zh": "壶",
    "pinyin": "hú",
    "en": "kettle",
    "category": "object",
    "answers": [
      {
        "zh": "把",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "架子上摆着一{blank}壶。"
  },
  {
    "zh": "桶",
    "pinyin": "tǒng",
    "en": "bucket",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这是谁的一{blank}桶？"
  },
  {
    "zh": "篮子",
    "pinyin": "lánzi",
    "en": "basket",
    "category": "object",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "只",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "桌子上放着一{blank}篮子。"
  },
  {
    "zh": "云",
    "pinyin": "yún",
    "en": "cloud",
    "category": "nature",
    "answers": [
      {
        "zh": "朵",
        "formal": true
      },
      {
        "zh": "片",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我看见了一{blank}云。"
  },
  {
    "zh": "雨",
    "pinyin": "yǔ",
    "en": "rain",
    "category": "weather",
    "answers": [
      {
        "zh": "场",
        "formal": true
      },
      {
        "zh": "阵",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "外面下着一{blank}雨。"
  },
  {
    "zh": "雪",
    "pinyin": "xuě",
    "en": "snow",
    "category": "weather",
    "answers": [
      {
        "zh": "场",
        "formal": true
      },
      {
        "zh": "片",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "窗外下着一{blank}雪。"
  },
  {
    "zh": "风",
    "pinyin": "fēng",
    "en": "wind",
    "category": "wind",
    "answers": [
      {
        "zh": "阵",
        "formal": true
      },
      {
        "zh": "股",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "外面刮着一{blank}风。"
  },
  {
    "zh": "雷",
    "pinyin": "léi",
    "en": "thunder",
    "category": "music",
    "answers": [
      {
        "zh": "声",
        "formal": true
      },
      {
        "zh": "阵",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "外面响着一{blank}雷。"
  },
  {
    "zh": "闪电",
    "pinyin": "shǎndiàn",
    "en": "lightning",
    "category": "nature",
    "answers": [
      {
        "zh": "道",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我看见了一{blank}闪电。"
  },
  {
    "zh": "星星",
    "pinyin": "xīngxing",
    "en": "star",
    "category": "nature",
    "answers": [
      {
        "zh": "颗",
        "formal": true
      }
    ],
    "sentence": "我看见了一{blank}星星。"
  },
  {
    "zh": "月亮",
    "pinyin": "yuèliang",
    "en": "moon",
    "category": "nature",
    "answers": [
      {
        "zh": "轮",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我看见了一{blank}月亮。"
  },
  {
    "zh": "太阳",
    "pinyin": "tàiyáng",
    "en": "sun",
    "category": "nature",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "轮",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "远处有一{blank}太阳。"
  },
  {
    "zh": "彩虹",
    "pinyin": "cǎihóng",
    "en": "rainbow",
    "category": "nature",
    "answers": [
      {
        "zh": "道",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "照片里有一{blank}彩虹。"
  },
  {
    "zh": "火",
    "pinyin": "huǒ",
    "en": "fire",
    "category": "nature",
    "answers": [
      {
        "zh": "团",
        "formal": true
      },
      {
        "zh": "把",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我看见了一{blank}火。"
  },
  {
    "zh": "烟",
    "pinyin": "yān",
    "en": "smoke",
    "category": "nature",
    "answers": [
      {
        "zh": "缕",
        "formal": true
      },
      {
        "zh": "股",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "远处有一{blank}烟。"
  },
  {
    "zh": "雾",
    "pinyin": "wù",
    "en": "fog",
    "category": "nature",
    "answers": [
      {
        "zh": "场",
        "formal": true
      },
      {
        "zh": "片",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "清晨，外面有一{blank}雾。"
  },
  {
    "zh": "波浪",
    "pinyin": "bōlàng",
    "en": "wave",
    "category": "nature",
    "answers": [
      {
        "zh": "道",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "海面上涌起一{blank}波浪。"
  },
  {
    "zh": "路",
    "pinyin": "lù",
    "en": "road",
    "category": "nature",
    "answers": [
      {
        "zh": "条",
        "formal": true
      }
    ],
    "sentence": "我看见了一{blank}路。"
  },
  {
    "zh": "事",
    "pinyin": "shì",
    "en": "matter; thing",
    "category": "abstract",
    "answers": [
      {
        "zh": "件",
        "formal": true
      },
      {
        "zh": "桩",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这一{blank}事对他来说很重要。"
  },
  {
    "zh": "事情",
    "pinyin": "shìqing",
    "en": "matter; affair",
    "category": "abstract",
    "answers": [
      {
        "zh": "件",
        "formal": true
      },
      {
        "zh": "桩",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你对这一{blank}事情有什么看法？"
  },
  {
    "zh": "东西",
    "pinyin": "dōngxi",
    "en": "thing",
    "category": "abstract",
    "answers": [
      {
        "zh": "件",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "关于这一{blank}东西，我们以后再谈。"
  },
  {
    "zh": "会议",
    "pinyin": "huìyì",
    "en": "meeting",
    "category": "event",
    "answers": [
      {
        "zh": "场",
        "formal": true
      },
      {
        "zh": "次",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "昨天有一{blank}会议。"
  },
  {
    "zh": "会",
    "pinyin": "huì",
    "en": "meeting",
    "category": "event",
    "answers": [
      {
        "zh": "场",
        "formal": true
      },
      {
        "zh": "次",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "昨天有一{blank}会。"
  },
  {
    "zh": "比赛",
    "pinyin": "bǐsài",
    "en": "match; competition",
    "category": "event",
    "answers": [
      {
        "zh": "场",
        "formal": true
      }
    ],
    "sentence": "这{blank}比赛给我留下了很深的印象。"
  },
  {
    "zh": "考试",
    "pinyin": "kǎoshì",
    "en": "exam",
    "category": "event",
    "answers": [
      {
        "zh": "场",
        "formal": true
      },
      {
        "zh": "次",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "听说下个月有一{blank}考试。"
  },
  {
    "zh": "课",
    "pinyin": "kè",
    "en": "class; lesson",
    "category": "event",
    "answers": [
      {
        "zh": "节",
        "formal": true
      },
      {
        "zh": "堂",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "今天我们上了一{blank}课。"
  },
  {
    "zh": "讲座",
    "pinyin": "jiǎngzuò",
    "en": "lecture",
    "category": "event",
    "answers": [
      {
        "zh": "场",
        "formal": true
      },
      {
        "zh": "堂",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "昨天有一{blank}讲座。"
  },
  {
    "zh": "病",
    "pinyin": "bìng",
    "en": "illness",
    "category": "event",
    "answers": [
      {
        "zh": "场",
        "formal": true
      },
      {
        "zh": "种",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他得了一{blank}病。"
  },
  {
    "zh": "手术",
    "pinyin": "shǒushù",
    "en": "surgery",
    "category": "event",
    "answers": [
      {
        "zh": "台",
        "formal": true
      },
      {
        "zh": "次",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}手术给我留下了很深的印象。"
  },
  {
    "zh": "旅行",
    "pinyin": "lǚxíng",
    "en": "trip",
    "category": "event",
    "answers": [
      {
        "zh": "次",
        "formal": true
      },
      {
        "zh": "趟",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "大家聊起了一{blank}旅行。"
  },
  {
    "zh": "假期",
    "pinyin": "jiàqī",
    "en": "vacation",
    "category": "event",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "段",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这个月有一{blank}假期。"
  },
  {
    "zh": "周末",
    "pinyin": "zhōumò",
    "en": "weekend",
    "category": "event",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "我们度过了一{blank}周末。"
  },
  {
    "zh": "生日",
    "pinyin": "shēngrì",
    "en": "birthday",
    "category": "event",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "今年我们给他过一{blank}生日。"
  },
  {
    "zh": "派对",
    "pinyin": "pàiduì",
    "en": "party",
    "category": "event",
    "answers": [
      {
        "zh": "场",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}派对给我留下了很深的印象。"
  },
  {
    "zh": "婚礼",
    "pinyin": "hūnlǐ",
    "en": "wedding",
    "category": "event",
    "answers": [
      {
        "zh": "场",
        "formal": true
      }
    ],
    "sentence": "昨天有一{blank}婚礼。"
  },
  {
    "zh": "葬礼",
    "pinyin": "zànglǐ",
    "en": "funeral",
    "category": "event",
    "answers": [
      {
        "zh": "场",
        "formal": true
      }
    ],
    "sentence": "听说下个月有一{blank}葬礼。"
  },
  {
    "zh": "演出",
    "pinyin": "yǎnchū",
    "en": "performance",
    "category": "event",
    "answers": [
      {
        "zh": "场",
        "formal": true
      }
    ],
    "sentence": "这{blank}演出真让人难忘。"
  },
  {
    "zh": "音乐会",
    "pinyin": "yīnyuèhuì",
    "en": "concert",
    "category": "event",
    "answers": [
      {
        "zh": "场",
        "formal": true
      }
    ],
    "sentence": "这{blank}音乐会真让人难忘。"
  },
  {
    "zh": "展览",
    "pinyin": "zhǎnlǎn",
    "en": "exhibition",
    "category": "event",
    "answers": [
      {
        "zh": "场",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "听说下个月有一{blank}展览。"
  },
  {
    "zh": "战争",
    "pinyin": "zhànzhēng",
    "en": "war",
    "category": "event",
    "answers": [
      {
        "zh": "场",
        "formal": true
      },
      {
        "zh": "次",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "听说下个月有一{blank}战争。"
  },
  {
    "zh": "战斗",
    "pinyin": "zhàndòu",
    "en": "battle",
    "category": "event",
    "answers": [
      {
        "zh": "场",
        "formal": true
      },
      {
        "zh": "次",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "大家聊起了一{blank}战斗。"
  },
  {
    "zh": "机会",
    "pinyin": "jīhuì",
    "en": "opportunity",
    "category": "abstract",
    "answers": [
      {
        "zh": "次",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这一{blank}机会对他来说很重要。"
  },
  {
    "zh": "访问",
    "pinyin": "fǎngwèn",
    "en": "visit",
    "category": "event",
    "answers": [
      {
        "zh": "次",
        "formal": true
      }
    ],
    "sentence": "这{blank}访问给我留下了很深的印象。"
  },
  {
    "zh": "实验",
    "pinyin": "shíyàn",
    "en": "experiment",
    "category": "event",
    "answers": [
      {
        "zh": "次",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}实验对他来说很重要。"
  },
  {
    "zh": "梦",
    "pinyin": "mèng",
    "en": "dream",
    "category": "event",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "场",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "昨晚我做了一{blank}梦。"
  },
  {
    "zh": "谎话",
    "pinyin": "huǎnghuà",
    "en": "lie",
    "category": "abstract",
    "answers": [
      {
        "zh": "句",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他说了一{blank}谎话。"
  },
  {
    "zh": "话",
    "pinyin": "huà",
    "en": "words; speech",
    "category": "abstract",
    "answers": [
      {
        "zh": "句",
        "formal": true
      },
      {
        "zh": "番",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这一{blank}话对他来说很重要。"
  },
  {
    "zh": "语言",
    "pinyin": "yǔyán",
    "en": "language",
    "category": "language",
    "answers": [
      {
        "zh": "门",
        "formal": true
      },
      {
        "zh": "种",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "老师向我们介绍了一{blank}语言。"
  },
  {
    "zh": "外语",
    "pinyin": "wàiyǔ",
    "en": "foreign language",
    "category": "language",
    "answers": [
      {
        "zh": "门",
        "formal": true
      },
      {
        "zh": "种",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "老师向我们介绍了一{blank}外语。"
  },
  {
    "zh": "课程",
    "pinyin": "kèchéng",
    "en": "course",
    "category": "language",
    "answers": [
      {
        "zh": "门",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我对这一{blank}课程很感兴趣。"
  },
  {
    "zh": "学科",
    "pinyin": "xuékē",
    "en": "subject",
    "category": "language",
    "answers": [
      {
        "zh": "门",
        "formal": true
      }
    ],
    "sentence": "老师向我们介绍了一{blank}学科。"
  },
  {
    "zh": "技术",
    "pinyin": "jìshù",
    "en": "technique; technology",
    "category": "language",
    "answers": [
      {
        "zh": "门",
        "formal": true
      },
      {
        "zh": "项",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我对这一{blank}技术很感兴趣。"
  },
  {
    "zh": "手艺",
    "pinyin": "shǒuyì",
    "en": "craft; skill",
    "category": "language",
    "answers": [
      {
        "zh": "门",
        "formal": true
      }
    ],
    "sentence": "这一{blank}手艺需要时间练习。"
  },
  {
    "zh": "专业",
    "pinyin": "zhuānyè",
    "en": "major; profession",
    "category": "language",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "门",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "老师向我们介绍了一{blank}专业。"
  },
  {
    "zh": "学问",
    "pinyin": "xuéwen",
    "en": "knowledge; learning",
    "category": "language",
    "answers": [
      {
        "zh": "门",
        "formal": true
      }
    ],
    "sentence": "这是一{blank}学问。"
  },
  {
    "zh": "艺术",
    "pinyin": "yìshù",
    "en": "art",
    "category": "language",
    "answers": [
      {
        "zh": "门",
        "formal": true
      },
      {
        "zh": "种",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我对这一{blank}艺术很感兴趣。"
  },
  {
    "zh": "文化",
    "pinyin": "wénhuà",
    "en": "culture",
    "category": "abstract",
    "answers": [
      {
        "zh": "种",
        "formal": true
      }
    ],
    "sentence": "这一{blank}文化对他来说很重要。"
  },
  {
    "zh": "传统",
    "pinyin": "chuántǒng",
    "en": "tradition",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "种",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}传统让我想了很久。"
  },
  {
    "zh": "风俗",
    "pinyin": "fēngsú",
    "en": "custom",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "种",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你对这一{blank}风俗有什么看法？"
  },
  {
    "zh": "习惯",
    "pinyin": "xíguàn",
    "en": "habit",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "种",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "大家都在谈论这一{blank}习惯。"
  },
  {
    "zh": "方法",
    "pinyin": "fāngfǎ",
    "en": "method",
    "category": "abstract",
    "answers": [
      {
        "zh": "种",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这一{blank}方法对他来说很重要。"
  },
  {
    "zh": "政策",
    "pinyin": "zhèngcè",
    "en": "policy",
    "category": "abstract",
    "answers": [
      {
        "zh": "项",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "关于这一{blank}政策，我们以后再谈。"
  },
  {
    "zh": "法律",
    "pinyin": "fǎlǜ",
    "en": "law",
    "category": "abstract",
    "answers": [
      {
        "zh": "条",
        "formal": true
      },
      {
        "zh": "部",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "大家都在谈论这一{blank}法律。"
  },
  {
    "zh": "规定",
    "pinyin": "guīdìng",
    "en": "rule; regulation",
    "category": "abstract",
    "answers": [
      {
        "zh": "条",
        "formal": true
      },
      {
        "zh": "项",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}规定让我想了很久。"
  },
  {
    "zh": "规则",
    "pinyin": "guīzé",
    "en": "rule",
    "category": "abstract",
    "answers": [
      {
        "zh": "条",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这是一{blank}规则。"
  },
  {
    "zh": "合同",
    "pinyin": "hétong",
    "en": "contract",
    "category": "document",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "桌上放着一{blank}合同。"
  },
  {
    "zh": "文件",
    "pinyin": "wénjiàn",
    "en": "document",
    "category": "document",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "桌上放着一{blank}文件。"
  },
  {
    "zh": "报告",
    "pinyin": "bàogào",
    "en": "report",
    "category": "document",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "篇",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我收到了一{blank}报告。"
  },
  {
    "zh": "表格",
    "pinyin": "biǎogé",
    "en": "form; table",
    "category": "document",
    "answers": [
      {
        "zh": "张",
        "formal": true
      },
      {
        "zh": "份",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "请填好一{blank}表格。"
  },
  {
    "zh": "名单",
    "pinyin": "míngdān",
    "en": "name list",
    "category": "document",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "张",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "老师贴出了一{blank}名单。"
  },
  {
    "zh": "清单",
    "pinyin": "qīngdān",
    "en": "list",
    "category": "document",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "张",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我列了一{blank}清单。"
  },
  {
    "zh": "简历",
    "pinyin": "jiǎnlì",
    "en": "resume",
    "category": "document",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "张",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我投了一{blank}简历。"
  },
  {
    "zh": "证明",
    "pinyin": "zhèngmíng",
    "en": "certificate",
    "category": "document",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "张",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "公司给我开了一{blank}证明。"
  },
  {
    "zh": "证书",
    "pinyin": "zhèngshū",
    "en": "certificate",
    "category": "document",
    "answers": [
      {
        "zh": "本",
        "formal": true
      },
      {
        "zh": "张",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我拿到了一{blank}证书。"
  },
  {
    "zh": "奖状",
    "pinyin": "jiǎngzhuàng",
    "en": "award certificate",
    "category": "document",
    "answers": [
      {
        "zh": "张",
        "formal": true
      }
    ],
    "sentence": "他获得了一{blank}奖状。"
  },
  {
    "zh": "奖杯",
    "pinyin": "jiǎngbēi",
    "en": "trophy",
    "category": "object",
    "answers": [
      {
        "zh": "座",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我昨天刚买了一{blank}奖杯。"
  },
  {
    "zh": "奖牌",
    "pinyin": "jiǎngpái",
    "en": "medal",
    "category": "object",
    "answers": [
      {
        "zh": "枚",
        "formal": true
      },
      {
        "zh": "块",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他从包里拿出一{blank}奖牌。"
  },
  {
    "zh": "理想",
    "pinyin": "lǐxiǎng",
    "en": "ideal",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "这一{blank}理想对他来说很重要。"
  },
  {
    "zh": "目标",
    "pinyin": "mùbiāo",
    "en": "goal",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "项",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你对这一{blank}目标有什么看法？"
  },
  {
    "zh": "要求",
    "pinyin": "yāoqiú",
    "en": "requirement",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "项",
        "formal": false,
        "note": "also correct"
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "关于这一{blank}要求，我们以后再谈。"
  },
  {
    "zh": "条件",
    "pinyin": "tiáojiàn",
    "en": "condition",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "项",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这一{blank}条件对他来说很重要。"
  },
  {
    "zh": "理由",
    "pinyin": "lǐyóu",
    "en": "reason",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "大家都在谈论这一{blank}理由。"
  },
  {
    "zh": "原因",
    "pinyin": "yuányīn",
    "en": "cause; reason",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}原因让我想了很久。"
  },
  {
    "zh": "结果",
    "pinyin": "jiéguǒ",
    "en": "result",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "项",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "关于这一{blank}结果，我们以后再谈。"
  },
  {
    "zh": "好处",
    "pinyin": "hǎochu",
    "en": "benefit",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这一{blank}好处对他来说很重要。"
  },
  {
    "zh": "坏处",
    "pinyin": "huàichu",
    "en": "disadvantage",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你对这一{blank}坏处有什么看法？"
  },
  {
    "zh": "优点",
    "pinyin": "yōudiǎn",
    "en": "advantage",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "关于这一{blank}优点，我们以后再谈。"
  },
  {
    "zh": "缺点",
    "pinyin": "quēdiǎn",
    "en": "weakness",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "大家都在谈论这一{blank}缺点。"
  },
  {
    "zh": "特点",
    "pinyin": "tèdiǎn",
    "en": "characteristic",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "大家都在谈论这一{blank}特点。"
  },
  {
    "zh": "区别",
    "pinyin": "qūbié",
    "en": "difference",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "种",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "大家都在谈论这一{blank}区别。"
  },
  {
    "zh": "关系",
    "pinyin": "guānxi",
    "en": "relationship",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "种",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我们之间有一{blank}关系。"
  },
  {
    "zh": "联系",
    "pinyin": "liánxì",
    "en": "connection",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "条",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我们之间有一{blank}联系。"
  },
  {
    "zh": "印象",
    "pinyin": "yìnxiàng",
    "en": "impression",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "他给了我一{blank}好印象。"
  },
  {
    "zh": "感觉",
    "pinyin": "gǎnjué",
    "en": "feeling",
    "category": "abstract",
    "answers": [
      {
        "zh": "种",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我有一{blank}感觉，他今天不会来。"
  },
  {
    "zh": "感情",
    "pinyin": "gǎnqíng",
    "en": "emotion; affection",
    "category": "abstract",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "种",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}感情让我想了很久。"
  },
  {
    "zh": "爱情",
    "pinyin": "àiqíng",
    "en": "love",
    "category": "abstract",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "段",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "关于这一{blank}爱情，我们以后再谈。"
  },
  {
    "zh": "友谊",
    "pinyin": "yǒuyì",
    "en": "friendship",
    "category": "abstract",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "段",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这一{blank}友谊对他来说很重要。"
  },
  {
    "zh": "回忆",
    "pinyin": "huíyì",
    "en": "memory",
    "category": "abstract",
    "answers": [
      {
        "zh": "段",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这{blank}回忆让我想了很久。"
  },
  {
    "zh": "经历",
    "pinyin": "jīnglì",
    "en": "experience",
    "category": "abstract",
    "answers": [
      {
        "zh": "段",
        "formal": true
      },
      {
        "zh": "次",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "大家都在谈论这一{blank}经历。"
  },
  {
    "zh": "梦想",
    "pinyin": "mèngxiǎng",
    "en": "dream",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      }
    ],
    "sentence": "这{blank}梦想让我想了很久。"
  },
  {
    "zh": "希望",
    "pinyin": "xīwàng",
    "en": "hope",
    "category": "emotion",
    "answers": [
      {
        "zh": "丝",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我看到了一{blank}希望。"
  },
  {
    "zh": "耐心",
    "pinyin": "nàixīn",
    "en": "patience",
    "category": "emotion",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "点",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我需要一{blank}耐心。"
  },
  {
    "zh": "信心",
    "pinyin": "xìnxīn",
    "en": "confidence",
    "category": "emotion",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "点",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他的话给了我一{blank}信心。"
  },
  {
    "zh": "勇气",
    "pinyin": "yǒngqì",
    "en": "courage",
    "category": "emotion",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "股",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他的话给了我一{blank}勇气。"
  },
  {
    "zh": "力量",
    "pinyin": "lìliàng",
    "en": "strength",
    "category": "emotion",
    "answers": [
      {
        "zh": "股",
        "formal": true
      },
      {
        "zh": "份",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他的话给了我一{blank}力量。"
  },
  {
    "zh": "能力",
    "pinyin": "nénglì",
    "en": "ability",
    "category": "abstract",
    "answers": [
      {
        "zh": "种",
        "formal": true
      },
      {
        "zh": "项",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "关于这一{blank}能力，我们以后再谈。"
  },
  {
    "zh": "力气",
    "pinyin": "lìqi",
    "en": "physical strength",
    "category": "emotion",
    "answers": [
      {
        "zh": "股",
        "formal": true
      },
      {
        "zh": "把",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他使出了一{blank}力气。"
  },
  {
    "zh": "精神",
    "pinyin": "jīngshén",
    "en": "spirit",
    "category": "emotion",
    "answers": [
      {
        "zh": "种",
        "formal": true
      },
      {
        "zh": "股",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "生活里需要一{blank}精神。"
  },
  {
    "zh": "心情",
    "pinyin": "xīnqíng",
    "en": "mood",
    "category": "abstract",
    "answers": [
      {
        "zh": "种",
        "formal": true
      },
      {
        "zh": "份",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "我今天有一{blank}好心情。"
  },
  {
    "zh": "态度",
    "pinyin": "tàidu",
    "en": "attitude",
    "category": "abstract",
    "answers": [
      {
        "zh": "种",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你对这一{blank}态度有什么看法？"
  },
  {
    "zh": "性格",
    "pinyin": "xìnggé",
    "en": "personality",
    "category": "abstract",
    "answers": [
      {
        "zh": "种",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "大家都在谈论这一{blank}性格。"
  },
  {
    "zh": "脾气",
    "pinyin": "píqi",
    "en": "temper",
    "category": "abstract",
    "answers": [
      {
        "zh": "种",
        "formal": true
      },
      {
        "zh": "个",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "大家都在谈论这一{blank}脾气。"
  },
  {
    "zh": "兴趣",
    "pinyin": "xìngqù",
    "en": "interest",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "种",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "他对音乐有一{blank}兴趣。"
  },
  {
    "zh": "爱好",
    "pinyin": "àihào",
    "en": "hobby",
    "category": "abstract",
    "answers": [
      {
        "zh": "个",
        "formal": true
      },
      {
        "zh": "种",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "关于这一{blank}爱好，我们以后再谈。"
  },
  {
    "zh": "才能",
    "pinyin": "cáinéng",
    "en": "talent",
    "category": "abstract",
    "answers": [
      {
        "zh": "种",
        "formal": true
      },
      {
        "zh": "份",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "这一{blank}才能对他来说很重要。"
  },
  {
    "zh": "天赋",
    "pinyin": "tiānfù",
    "en": "natural gift",
    "category": "abstract",
    "answers": [
      {
        "zh": "份",
        "formal": true
      },
      {
        "zh": "种",
        "formal": false,
        "note": "also correct"
      }
    ],
    "sentence": "你对这一{blank}天赋有什么看法？"
  }
],
  };
})(typeof window !== 'undefined' ? window : globalThis);
