/* Chinese sentence-final particles (mood words) minimal-pair dataset. */
(function (root) {
  'use strict';

  root.MOOD_FRAMES_DATA = {
    version: 1,
    patterns: [
  {
    "id": "P01_question_flip",
    "label": "Question flip",
    "dimension": "force",
    "particle": "吗",
    "pinyin": "ma",
    "pragmaticTag": "polar_question",
    "stanceValue": 0,
    "summary": "Turns a statement into a yes/no question without changing word order. Do not add 吗 to a sentence that already has a question word like 什么 or 哪儿."
  },
  {
    "id": "P02_soft_suggestion_guess",
    "label": "Pressure / Suggestion & Estimation",
    "dimension": "force",
    "particle": "吧",
    "pinyin": "ba",
    "pragmaticTag": "soft_suggestion_or_guess",
    "stanceValue": -0.3,
    "summary": "Softens a command into an invitation, or marks a guess. Stress can still make 吧 sound like an urging nudge."
  },
  {
    "id": "P03_open_thread",
    "label": "Open thread",
    "dimension": "discourse_redirect",
    "particle": "呢",
    "pinyin": "ne",
    "pragmaticTag": "topic_redirect",
    "stanceValue": 0.1,
    "summary": "Opens a side thread (“what about X?” / “where is X?”) or keeps an ongoing state in view (“he is sleeping”)."
  },
  {
    "id": "P04_status_switch",
    "label": "Status switch",
    "dimension": "aspect_state",
    "particle": "了",
    "pinyin": "le",
    "pragmaticTag": "change_of_state",
    "stanceValue": 0.2,
    "summary": "Marks a change of state: something is different now (not a past-tense marker)."
  },
  {
    "id": "P05_emotion_pump",
    "label": "Emotion pump",
    "dimension": "affect",
    "particle": "啊",
    "pinyin": "a",
    "pragmaticTag": "affective_boost",
    "stanceValue": 0.5,
    "summary": "Adds surprise, discovery, or emotional colour. 啊 is often written 呀 or 哇 after certain sounds; 哦 marks recognition or a gentle reminder."
  },
  {
    "id": "P06_obvious_reminder",
    "label": "Obvious reminder",
    "dimension": "epistemic",
    "particle": "嘛",
    "pinyin": "ma",
    "pragmaticTag": "obvious_reminder",
    "registerWarning": "Can sound impatient or parental if used with strangers or elders.",
    "stanceValue": 0.8,
    "summary": "Signals “you already know this” or coaxes (“come on…”). Can sound obvious or impatient with strangers or elders."
  },
  {
    "id": "P07_status_emotion_fusion",
    "label": "Status + Emotion fusion",
    "dimension": "aspect_state",
    "particle": "啦",
    "pinyin": "la",
    "pragmaticTag": "urgent_state_change",
    "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings.",
    "stanceValue": 0.9,
    "summary": "啦 fuses 了 + 啊: a state change plus warmth, urgency, or a parental/playful tone."
  },
  {
    "id": "P08_casual_shrug",
    "label": "Casual shrug",
    "dimension": "affect",
    "particle": "算了",
    "pinyin": "suàn le",
    "pragmaticTag": "resignation_shrug",
    "registerWarning": "May sound dismissive or passive-aggressive if used about someone else’s suggestion.",
    "stanceValue": -0.6,
    "summary": "Shrugs it off: “forget it, drop it” (算了) or “just do that then” (呗)."
  },
  {
    "id": "P09_downplay",
    "label": "Downplay",
    "dimension": "force",
    "particle": "而已",
    "pinyin": "ér yǐ",
    "pragmaticTag": "minimizer",
    "stanceValue": -0.7,
    "summary": "Downplays: “just X, nothing more” (而已; slightly formal 罢了)."
  },
  {
    "id": "P10_certainty_stamp",
    "label": "Certainty stamp",
    "dimension": "epistemic",
    "particle": "的",
    "pinyin": "de",
    "pragmaticTag": "certainty_vouch",
    "stanceValue": 0.7,
    "summary": "Stamps certainty (“I vouch for this”), often in 是…的 or verb + 的 patterns."
  },
  {
    "id": "P11_completive_check",
    "label": "Completive check",
    "dimension": "aspect_state",
    "particle": "了吗",
    "pinyin": "le ma",
    "pragmaticTag": "completed_yet_check",
    "stanceValue": 0,
    "summary": "Asks whether a change has happened yet: “already X?” (了吗, casual 了没)."
  },
  {
    "id": "P12_friendly_ha",
    "label": "Friendly softener",
    "dimension": "affect",
    "particle": "哈",
    "pinyin": "ha",
    "pragmaticTag": "friendly_softener",
    "registerWarning": "Very casual (especially northern speech and online chat); avoid in formal writing or with distant superiors.",
    "stanceValue": 0.3,
    "summary": "Softens a request or reminder into a friendly, casual “okay?” (哈)."
  },
  {
    "id": "P13_lively_announcement",
    "label": "Lively announcement",
    "dimension": "aspect_state",
    "particle": "喽",
    "pinyin": "lou",
    "pragmaticTag": "lively_announcement",
    "registerWarning": "Very casual and playful; 喽 / 咯 / 嘞 vary by region and can sound overly cute in formal settings.",
    "stanceValue": 0.4,
    "summary": "Marks a light, lively announcement or reminder — a casual cousin of 啦 (喽; variants 咯 and 嘞)."
  },
  {
    "id": "P14_coaxing_ma",
    "label": "Coaxing plea",
    "dimension": "affect",
    "particle": "嘛",
    "pinyin": "ma",
    "pragmaticTag": "coaxing_plea",
    "registerWarning": "Can sound wheedling, childish, or overly familiar; best with close friends or family.",
    "stanceValue": -0.2,
    "summary": "Coaxes or pleads: “come on…” (嘛). Different from the obvious-reminder 嘛 in P06."
  },
  {
    "id": "P15_playful_yo",
    "label": "Playful tease",
    "dimension": "affect",
    "particle": "哟",
    "pinyin": "yo",
    "pragmaticTag": "playful_tease",
    "registerWarning": "Playful, flirtatious, or teasing; can sound affected if overused, and is regional/casual.",
    "stanceValue": 0.4,
    "summary": "Adds playful teasing, affectionate surprise, or a light reminder (哟)."
  }
],
    frames: [
  {
    "id": "mp-p01-tea",
    "targetSlotId": "slot-mp-p01-tea-p01",
    "baseProposition": "你喝茶",
    "basePinyin": "nǐ hē chá",
    "baseGloss": "you drink tea",
    "contextPrompt": "Ask your friend whether they drink tea, without changing the word order.",
    "slots": [
      {
        "id": "slot-mp-p01-tea-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0,
        "isTarget": true
      },
      {
        "id": "slot-mp-p01-tea-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      },
      {
        "id": "slot-mp-p01-tea-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p01-tea-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p01-come",
    "targetSlotId": "slot-mp-p01-come-p01",
    "baseProposition": "他会来",
    "basePinyin": "tā huì lái",
    "baseGloss": "he will come",
    "contextPrompt": "Ask whether he will come.",
    "slots": [
      {
        "id": "slot-mp-p01-come-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0,
        "isTarget": true
      },
      {
        "id": "slot-mp-p01-come-p10",
        "patternId": "P10_certainty_stamp",
        "dimension": "epistemic",
        "particle": "的",
        "pinyin": "de",
        "pragmaticTag": "certainty_vouch",
        "stanceValue": 0.7
      },
      {
        "id": "slot-mp-p01-come-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p01-come-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p01-book",
    "targetSlotId": "slot-mp-p01-book-p01",
    "baseProposition": "这是你的书",
    "basePinyin": "zhè shì nǐ de shū",
    "baseGloss": "this is your book",
    "contextPrompt": "Ask if this is your book.",
    "slots": [
      {
        "id": "slot-mp-p01-book-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0,
        "isTarget": true
      },
      {
        "id": "slot-mp-p01-book-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p01-book-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      },
      {
        "id": "slot-mp-p01-book-p09",
        "patternId": "P09_downplay",
        "dimension": "force",
        "particle": "而已",
        "pinyin": "ér yǐ",
        "pragmaticTag": "minimizer",
        "stanceValue": -0.7
      }
    ]
  },
  {
    "id": "mp-p01-spicy",
    "targetSlotId": "slot-mp-p01-spicy-p01",
    "baseProposition": "你喜欢吃辣",
    "basePinyin": "nǐ xǐhuan chī là",
    "baseGloss": "you like spicy food",
    "contextPrompt": "Ask whether they like spicy food.",
    "slots": [
      {
        "id": "slot-mp-p01-spicy-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0,
        "isTarget": true
      },
      {
        "id": "slot-mp-p01-spicy-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p01-spicy-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      },
      {
        "id": "slot-mp-p01-spicy-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      }
    ]
  },
  {
    "id": "mp-p02-go",
    "targetSlotId": "slot-mp-p02-go-p02",
    "baseProposition": "走",
    "basePinyin": "zǒu",
    "baseGloss": "go / leave",
    "contextPrompt": "Your friend is lingering at the door after you both agreed to head out. Nudge them gently without sounding bossy.",
    "slots": [
      {
        "id": "slot-mp-p02-go-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3,
        "isTarget": true
      },
      {
        "id": "slot-mp-p02-go-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p02-go-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      },
      {
        "id": "slot-mp-p02-go-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p02-eat",
    "targetSlotId": "slot-mp-p02-eat-p02",
    "baseProposition": "我们吃饭",
    "basePinyin": "wǒmen chīfàn",
    "baseGloss": "we eat / let’s eat",
    "contextPrompt": "Suggest having a meal together; keep it friendly, not bossy.",
    "slots": [
      {
        "id": "slot-mp-p02-eat-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3,
        "isTarget": true
      },
      {
        "id": "slot-mp-p02-eat-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p02-eat-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      },
      {
        "id": "slot-mp-p02-eat-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      }
    ]
  },
  {
    "id": "mp-p02-student",
    "targetSlotId": "slot-mp-p02-student-p02",
    "baseProposition": "你是学生",
    "basePinyin": "nǐ shì xuéshēng",
    "baseGloss": "you are a student",
    "contextPrompt": "Guess that the other person is a student, leaving room to be corrected.",
    "slots": [
      {
        "id": "slot-mp-p02-student-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3,
        "isTarget": true
      },
      {
        "id": "slot-mp-p02-student-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p02-student-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      },
      {
        "id": "slot-mp-p02-student-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p02-cheap",
    "targetSlotId": "slot-mp-p02-cheap-p02",
    "baseProposition": "这个便宜",
    "basePinyin": "zhège piányi",
    "baseGloss": "this is cheap",
    "contextPrompt": "Guess that this item is cheap, inviting confirmation.",
    "slots": [
      {
        "id": "slot-mp-p02-cheap-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3,
        "isTarget": true
      },
      {
        "id": "slot-mp-p02-cheap-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p02-cheap-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      },
      {
        "id": "slot-mp-p02-cheap-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      }
    ]
  },
  {
    "id": "mp-p03-coffee",
    "targetSlotId": "slot-mp-p03-coffee-p03",
    "baseProposition": "咖啡",
    "basePinyin": "kāfēi",
    "baseGloss": "coffee",
    "contextPrompt": "You are ordering drinks and want to ask “what about coffee?” for the other person.",
    "slots": [
      {
        "id": "slot-mp-p03-coffee-p03",
        "patternId": "P03_open_thread",
        "dimension": "discourse_redirect",
        "particle": "呢",
        "pinyin": "ne",
        "pragmaticTag": "topic_redirect",
        "stanceValue": 0.1,
        "isTarget": true
      },
      {
        "id": "slot-mp-p03-coffee-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p03-coffee-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p03-coffee-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p03-phone",
    "targetSlotId": "slot-mp-p03-phone-p03",
    "baseProposition": "我的手机",
    "basePinyin": "wǒ de shǒujī",
    "baseGloss": "my mobile phone",
    "contextPrompt": "You cannot find your phone and wonder “where is my phone?”",
    "slots": [
      {
        "id": "slot-mp-p03-phone-p03",
        "patternId": "P03_open_thread",
        "dimension": "discourse_redirect",
        "particle": "呢",
        "pinyin": "ne",
        "pragmaticTag": "topic_redirect",
        "stanceValue": 0.1,
        "isTarget": true
      },
      {
        "id": "slot-mp-p03-phone-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p03-phone-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p03-phone-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p03-you",
    "targetSlotId": "slot-mp-p03-you-p03",
    "baseProposition": "你",
    "basePinyin": "nǐ",
    "baseGloss": "you",
    "contextPrompt": "You have answered the question; redirect it back: “and you?”",
    "slots": [
      {
        "id": "slot-mp-p03-you-p03",
        "patternId": "P03_open_thread",
        "dimension": "discourse_redirect",
        "particle": "呢",
        "pinyin": "ne",
        "pragmaticTag": "topic_redirect",
        "stanceValue": 0.1,
        "isTarget": true
      },
      {
        "id": "slot-mp-p03-you-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p03-you-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p03-you-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p03-nextweek",
    "targetSlotId": "slot-mp-p03-nextweek-p03",
    "baseProposition": "下个星期",
    "basePinyin": "xià ge xīngqī",
    "baseGloss": "next week",
    "contextPrompt": "You are comparing schedules and ask “what about next week?”",
    "slots": [
      {
        "id": "slot-mp-p03-nextweek-p03",
        "patternId": "P03_open_thread",
        "dimension": "discourse_redirect",
        "particle": "呢",
        "pinyin": "ne",
        "pragmaticTag": "topic_redirect",
        "stanceValue": 0.1,
        "isTarget": true
      },
      {
        "id": "slot-mp-p03-nextweek-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p03-nextweek-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p03-nextweek-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      }
    ]
  },
  {
    "id": "mp-p03-sleep",
    "targetSlotId": "slot-mp-p03-sleep-p03",
    "baseProposition": "他在睡觉",
    "basePinyin": "tā zài shuìjiào",
    "baseGloss": "he is sleeping",
    "contextPrompt": "Someone is being loud; remind them that he is still sleeping.",
    "slots": [
      {
        "id": "slot-mp-p03-sleep-p03",
        "patternId": "P03_open_thread",
        "dimension": "discourse_redirect",
        "particle": "呢",
        "pinyin": "ne",
        "pragmaticTag": "topic_redirect",
        "stanceValue": 0.1,
        "isTarget": true
      },
      {
        "id": "slot-mp-p03-sleep-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p03-sleep-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p03-sleep-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p04-rain",
    "targetSlotId": "slot-mp-p04-rain-p04",
    "baseProposition": "下雨",
    "basePinyin": "xià yǔ",
    "baseGloss": "rain (to rain)",
    "contextPrompt": "You look out the window and notice it has started to rain.",
    "slots": [
      {
        "id": "slot-mp-p04-rain-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2,
        "isTarget": true
      },
      {
        "id": "slot-mp-p04-rain-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p04-rain-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p04-rain-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p04-eaten",
    "targetSlotId": "slot-mp-p04-eaten-p04",
    "baseProposition": "我吃饭",
    "basePinyin": "wǒ chīfàn",
    "baseGloss": "I eat",
    "contextPrompt": "Tell someone that you have already eaten.",
    "slots": [
      {
        "id": "slot-mp-p04-eaten-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2,
        "isTarget": true
      },
      {
        "id": "slot-mp-p04-eaten-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p04-eaten-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p04-eaten-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      }
    ]
  },
  {
    "id": "mp-p04-home",
    "targetSlotId": "slot-mp-p04-home-p04",
    "baseProposition": "他回家",
    "basePinyin": "tā huíjiā",
    "baseGloss": "he goes home",
    "contextPrompt": "Tell someone that he has gone home (a change from before).",
    "slots": [
      {
        "id": "slot-mp-p04-home-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2,
        "isTarget": true
      },
      {
        "id": "slot-mp-p04-home-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p04-home-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p04-home-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p04-cold",
    "targetSlotId": "slot-mp-p04-cold-p04",
    "baseProposition": "天气变冷",
    "basePinyin": "tiānqì biàn lěng",
    "baseGloss": "the weather gets cold",
    "contextPrompt": "Announce that the weather has turned cold.",
    "slots": [
      {
        "id": "slot-mp-p04-cold-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2,
        "isTarget": true
      },
      {
        "id": "slot-mp-p04-cold-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p04-cold-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      },
      {
        "id": "slot-mp-p04-cold-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      }
    ]
  },
  {
    "id": "mp-p05-good",
    "targetSlotId": "slot-mp-p05-good-p05",
    "baseProposition": "好",
    "basePinyin": "hǎo",
    "baseGloss": "good / okay",
    "contextPrompt": "Your friend suggests a plan you like; respond with warm enthusiasm.",
    "slots": [
      {
        "id": "slot-mp-p05-good-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5,
        "isTarget": true
      },
      {
        "id": "slot-mp-p05-good-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p05-good-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p05-good-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p05-really",
    "targetSlotId": "slot-mp-p05-really-p05",
    "baseProposition": "真的",
    "basePinyin": "zhēn de",
    "baseGloss": "really / true",
    "contextPrompt": "You hear surprising news and react: “Really?!”",
    "slots": [
      {
        "id": "slot-mp-p05-really-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5,
        "isTarget": true
      },
      {
        "id": "slot-mp-p05-really-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p05-really-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p05-really-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p05-dontknow",
    "targetSlotId": "slot-mp-p05-dontknow-p05",
    "baseProposition": "我不知道",
    "basePinyin": "wǒ bù zhīdào",
    "baseGloss": "I don’t know",
    "contextPrompt": "Reply defensively when someone assumes you know something: “I don’t know!”",
    "slots": [
      {
        "id": "slot-mp-p05-dontknow-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5,
        "isTarget": true
      },
      {
        "id": "slot-mp-p05-dontknow-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p05-dontknow-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      },
      {
        "id": "slot-mp-p05-dontknow-p10",
        "patternId": "P10_certainty_stamp",
        "dimension": "epistemic",
        "particle": "的",
        "pinyin": "de",
        "pragmaticTag": "certainty_vouch",
        "stanceValue": 0.7
      }
    ]
  },
  {
    "id": "mp-p05-pretty",
    "targetSlotId": "slot-mp-p05-pretty-p05",
    "baseProposition": "真漂亮",
    "basePinyin": "zhēn piàoliang",
    "baseGloss": "really beautiful",
    "contextPrompt": "React with genuine admiration when you see something beautiful.",
    "slots": [
      {
        "id": "slot-mp-p05-pretty-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5,
        "isTarget": true
      },
      {
        "id": "slot-mp-p05-pretty-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p05-pretty-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p05-pretty-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p05-seeyou",
    "targetSlotId": "slot-mp-p05-seeyou-p05",
    "baseProposition": "明天见",
    "basePinyin": "míngtiān jiàn",
    "baseGloss": "see you tomorrow",
    "contextPrompt": "Say goodbye with a warm reminder: “see you tomorrow, okay?”",
    "slots": [
      {
        "id": "slot-mp-p05-seeyou-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "哦",
        "pinyin": "o",
        "pragmaticTag": "gentle_reminder",
        "stanceValue": 0.4,
        "isTarget": true
      },
      {
        "id": "slot-mp-p05-seeyou-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p05-seeyou-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      },
      {
        "id": "slot-mp-p05-seeyou-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      }
    ]
  },
  {
    "id": "mp-p06-toldyou",
    "targetSlotId": "slot-mp-p06-toldyou-p06",
    "baseProposition": "我早就说过",
    "basePinyin": "wǒ zǎojiù shuōguo",
    "baseGloss": "I already said so",
    "contextPrompt": "Remind a friend who forgot your warning; slightly impatient, like “I told you already!”",
    "slots": [
      {
        "id": "slot-mp-p06-toldyou-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p06-toldyou-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p06-toldyou-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p06-toldyou-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      }
    ]
  },
  {
    "id": "mp-p06-commonsense",
    "targetSlotId": "slot-mp-p06-commonsense-p06",
    "baseProposition": "这是常识",
    "basePinyin": "zhè shì chángshí",
    "baseGloss": "this is common sense",
    "contextPrompt": "Someone asks something obvious; point out that it is common sense.",
    "slots": [
      {
        "id": "slot-mp-p06-commonsense-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p06-commonsense-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p06-commonsense-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p06-commonsense-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      }
    ]
  },
  {
    "id": "mp-p06-brother",
    "targetSlotId": "slot-mp-p06-brother-p06",
    "baseProposition": "他是我哥哥",
    "basePinyin": "tā shì wǒ gēge",
    "baseGloss": "he is my older brother",
    "contextPrompt": "A friend asks why you are so close; reply “he is my brother, obviously.”",
    "slots": [
      {
        "id": "slot-mp-p06-brother-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p06-brother-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p06-brother-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p06-brother-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      }
    ]
  },
  {
    "id": "mp-p06-sleep",
    "targetSlotId": "slot-mp-p06-sleep-p06",
    "baseProposition": "你应该早点睡",
    "basePinyin": "nǐ yīnggāi zǎodiǎn shuì",
    "baseGloss": "you should sleep earlier",
    "contextPrompt": "Give a parental nudge: “you should go to bed earlier, you know.”",
    "slots": [
      {
        "id": "slot-mp-p06-sleep-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p06-sleep-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p06-sleep-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p06-sleep-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p07-eat",
    "targetSlotId": "slot-mp-p07-eat-p07",
    "baseProposition": "吃饭",
    "basePinyin": "chīfàn",
    "baseGloss": "eat a meal",
    "contextPrompt": "Call the family to dinner; urgent and affectionate, like “time to eat!”",
    "slots": [
      {
        "id": "slot-mp-p07-eat-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p07-eat-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p07-eat-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p07-eat-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      }
    ]
  },
  {
    "id": "mp-p07-wake",
    "targetSlotId": "slot-mp-p07-wake-p07",
    "baseProposition": "起床",
    "basePinyin": "qǐchuáng",
    "baseGloss": "get out of bed",
    "contextPrompt": "Wake a child playfully but urgently: “get up!”",
    "slots": [
      {
        "id": "slot-mp-p07-wake-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p07-wake-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p07-wake-p11",
        "patternId": "P11_completive_check",
        "dimension": "aspect_state",
        "particle": "了吗",
        "pinyin": "le ma",
        "pragmaticTag": "completed_yet_check",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p07-wake-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p07-stop",
    "targetSlotId": "slot-mp-p07-stop-p07",
    "baseProposition": "别闹",
    "basePinyin": "bié nào",
    "baseGloss": "stop messing around",
    "contextPrompt": "Your friend keeps teasing you; say “stop it!” with mock exasperation.",
    "slots": [
      {
        "id": "slot-mp-p07-stop-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p07-stop-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p07-stop-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p07-stop-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p07-wait",
    "targetSlotId": "slot-mp-p07-wait-p07",
    "baseProposition": "等一下",
    "basePinyin": "děng yíxià",
    "baseGloss": "wait a moment",
    "contextPrompt": "Someone is rushing you; plead “wait a sec!” with playful urgency.",
    "slots": [
      {
        "id": "slot-mp-p07-wait-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p07-wait-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p07-wait-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p07-wait-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p08-nogo",
    "targetSlotId": "slot-mp-p08-nogo-p08",
    "baseProposition": "不去",
    "basePinyin": "bú qù",
    "baseGloss": "not go",
    "contextPrompt": "Plans fell through; you drop the idea with a shrug: “forget it, I’m not going.”",
    "slots": [
      {
        "id": "slot-mp-p08-nogo-p08",
        "patternId": "P08_casual_shrug",
        "dimension": "affect",
        "particle": "算了",
        "pinyin": "suàn le",
        "pragmaticTag": "resignation_shrug",
        "stanceValue": -0.6,
        "registerWarning": "May sound dismissive or passive-aggressive if used about someone else’s suggestion.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p08-nogo-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p08-nogo-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p08-nogo-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      }
    ]
  },
  {
    "id": "mp-p08-buythis",
    "targetSlotId": "slot-mp-p08-buythis-p08",
    "baseProposition": "买这个",
    "basePinyin": "mǎi zhège",
    "baseGloss": "buy this one",
    "contextPrompt": "After comparing options, you casually settle: “let’s just buy this one.”",
    "slots": [
      {
        "id": "slot-mp-p08-buythis-p08",
        "patternId": "P08_casual_shrug",
        "dimension": "affect",
        "particle": "算了",
        "pinyin": "suàn le",
        "pragmaticTag": "resignation_shrug",
        "stanceValue": -0.6,
        "registerWarning": "May sound dismissive or passive-aggressive if used about someone else’s suggestion.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p08-buythis-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p08-buythis-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p08-buythis-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      }
    ]
  },
  {
    "id": "mp-p08-leaveit",
    "targetSlotId": "slot-mp-p08-leaveit-p08",
    "baseProposition": "就这样",
    "basePinyin": "jiù zhèyàng",
    "baseGloss": "just like this",
    "contextPrompt": "An argument is dragging on; you want to drop it: “let’s just leave it at that.”",
    "slots": [
      {
        "id": "slot-mp-p08-leaveit-p08",
        "patternId": "P08_casual_shrug",
        "dimension": "affect",
        "particle": "算了",
        "pinyin": "suàn le",
        "pragmaticTag": "resignation_shrug",
        "stanceValue": -0.6,
        "registerWarning": "May sound dismissive or passive-aggressive if used about someone else’s suggestion.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p08-leaveit-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p08-leaveit-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p08-leaveit-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      }
    ]
  },
  {
    "id": "mp-p08-nobuy",
    "targetSlotId": "slot-mp-p08-nobuy-p08",
    "baseProposition": "不买",
    "basePinyin": "bù mǎi",
    "baseGloss": "not buy",
    "contextPrompt": "Haggling is taking too long; you give up on the purchase: “fine, forget buying it.”",
    "slots": [
      {
        "id": "slot-mp-p08-nobuy-p08",
        "patternId": "P08_casual_shrug",
        "dimension": "affect",
        "particle": "算了",
        "pinyin": "suàn le",
        "pragmaticTag": "resignation_shrug",
        "stanceValue": -0.6,
        "registerWarning": "May sound dismissive or passive-aggressive if used about someone else’s suggestion.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p08-nobuy-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p08-nobuy-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p08-nobuy-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      }
    ]
  },
  {
    "id": "mp-p08-bei",
    "targetSlotId": "slot-mp-p08-bei-p08",
    "baseProposition": "不喜欢就别吃",
    "basePinyin": "bù xǐhuan jiù bié chī",
    "baseGloss": "if you don’t like it, don’t eat it",
    "contextPrompt": "Your friend complains about the food; shrug: “if you don’t like it, just don’t eat it then.”",
    "slots": [
      {
        "id": "slot-mp-p08-bei-p08",
        "patternId": "P08_casual_shrug",
        "dimension": "affect",
        "particle": "呗",
        "pinyin": "bei",
        "pragmaticTag": "resigned_just_do_it",
        "stanceValue": -0.5,
        "registerWarning": "Very casual; can sound blunt or dismissive with strangers or elders.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p08-bei-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p08-bei-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      },
      {
        "id": "slot-mp-p08-bei-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      }
    ]
  },
  {
    "id": "mp-p09-joke",
    "targetSlotId": "slot-mp-p09-joke-p09",
    "baseProposition": "只是开玩笑",
    "basePinyin": "zhǐshì kāi wánxiào",
    "baseGloss": "just joking",
    "contextPrompt": "Reassure someone who got upset: “it is only a joke, nothing more.”",
    "slots": [
      {
        "id": "slot-mp-p09-joke-p09",
        "patternId": "P09_downplay",
        "dimension": "force",
        "particle": "而已",
        "pinyin": "ér yǐ",
        "pragmaticTag": "minimizer",
        "stanceValue": -0.7,
        "isTarget": true
      },
      {
        "id": "slot-mp-p09-joke-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p09-joke-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p09-joke-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p09-justsaying",
    "targetSlotId": "slot-mp-p09-justsaying-p09",
    "baseProposition": "我只是说说",
    "basePinyin": "wǒ zhǐshì shuōshuo",
    "baseGloss": "I am just saying",
    "contextPrompt": "Soften a strong comment: “I am just saying, that is all.”",
    "slots": [
      {
        "id": "slot-mp-p09-justsaying-p09",
        "patternId": "P09_downplay",
        "dimension": "force",
        "particle": "而已",
        "pinyin": "ér yǐ",
        "pragmaticTag": "minimizer",
        "stanceValue": -0.7,
        "isTarget": true
      },
      {
        "id": "slot-mp-p09-justsaying-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p09-justsaying-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p09-justsaying-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p09-minorinjury",
    "targetSlotId": "slot-mp-p09-minorinjury-p09",
    "baseProposition": "一点小伤",
    "basePinyin": "yìdiǎn xiǎo shāng",
    "baseGloss": "a minor injury",
    "contextPrompt": "Downplay a small injury so others do not worry: “it is just a little scratch.”",
    "slots": [
      {
        "id": "slot-mp-p09-minorinjury-p09",
        "patternId": "P09_downplay",
        "dimension": "force",
        "particle": "而已",
        "pinyin": "ér yǐ",
        "pragmaticTag": "minimizer",
        "stanceValue": -0.7,
        "isTarget": true
      },
      {
        "id": "slot-mp-p09-minorinjury-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p09-minorinjury-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p09-minorinjury-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p09-fivemin",
    "targetSlotId": "slot-mp-p09-fivemin-p09",
    "baseProposition": "多等五分钟",
    "basePinyin": "duō děng wǔ fēnzhōng",
    "baseGloss": "wait five more minutes",
    "contextPrompt": "Minimize the inconvenience of a short wait: “it is only five more minutes.”",
    "slots": [
      {
        "id": "slot-mp-p09-fivemin-p09",
        "patternId": "P09_downplay",
        "dimension": "force",
        "particle": "而已",
        "pinyin": "ér yǐ",
        "pragmaticTag": "minimizer",
        "stanceValue": -0.7,
        "isTarget": true
      },
      {
        "id": "slot-mp-p09-fivemin-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p09-fivemin-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p09-fivemin-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p09-justjoking",
    "targetSlotId": "slot-mp-p09-justjoking-p09",
    "baseProposition": "只是开玩笑",
    "basePinyin": "zhǐshì kāi wánxiào",
    "baseGloss": "just joking",
    "contextPrompt": "Reassure someone in a slightly formal tone: “it is only a joke, nothing more.”",
    "slots": [
      {
        "id": "slot-mp-p09-justjoking-p09",
        "patternId": "P09_downplay",
        "dimension": "force",
        "particle": "罢了",
        "pinyin": "bà le",
        "pragmaticTag": "minimizer_formal",
        "stanceValue": -0.7,
        "registerWarning": "Slightly formal or written; 而已 is more common in casual speech.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p09-justjoking-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p09-justjoking-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p09-justjoking-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p10-come",
    "targetSlotId": "slot-mp-p10-come-p10",
    "baseProposition": "他会来",
    "basePinyin": "tā huì lái",
    "baseGloss": "he will come",
    "contextPrompt": "Reassure someone who doubts: “he will come, I am sure.”",
    "slots": [
      {
        "id": "slot-mp-p10-come-p10",
        "patternId": "P10_certainty_stamp",
        "dimension": "epistemic",
        "particle": "的",
        "pinyin": "de",
        "pragmaticTag": "certainty_vouch",
        "stanceValue": 0.7,
        "isTarget": true
      },
      {
        "id": "slot-mp-p10-come-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p10-come-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p10-come-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p10-tomorrow",
    "targetSlotId": "slot-mp-p10-tomorrow-p10",
    "baseProposition": "我明天去",
    "basePinyin": "wǒ míngtiān qù",
    "baseGloss": "I go tomorrow",
    "contextPrompt": "Promise firmly: “I am going tomorrow, for sure.”",
    "slots": [
      {
        "id": "slot-mp-p10-tomorrow-p10",
        "patternId": "P10_certainty_stamp",
        "dimension": "epistemic",
        "particle": "的",
        "pinyin": "de",
        "pragmaticTag": "certainty_vouch",
        "stanceValue": 0.7,
        "isTarget": true
      },
      {
        "id": "slot-mp-p10-tomorrow-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p10-tomorrow-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p10-tomorrow-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p10-effective",
    "targetSlotId": "slot-mp-p10-effective-p10",
    "baseProposition": "这药有效",
    "basePinyin": "zhè yào yǒuxiào",
    "baseGloss": "this medicine is effective",
    "contextPrompt": "Vouch for a remedy: “this medicine works, trust me.”",
    "slots": [
      {
        "id": "slot-mp-p10-effective-p10",
        "patternId": "P10_certainty_stamp",
        "dimension": "epistemic",
        "particle": "的",
        "pinyin": "de",
        "pragmaticTag": "certainty_vouch",
        "stanceValue": 0.7,
        "isTarget": true
      },
      {
        "id": "slot-mp-p10-effective-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p10-effective-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p10-effective-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p10-forget",
    "targetSlotId": "slot-mp-p10-forget-p10",
    "baseProposition": "我不会忘",
    "basePinyin": "wǒ bú huì wàng",
    "baseGloss": "I will not forget",
    "contextPrompt": "Promise a friend: “I will not forget, I promise.”",
    "slots": [
      {
        "id": "slot-mp-p10-forget-p10",
        "patternId": "P10_certainty_stamp",
        "dimension": "epistemic",
        "particle": "的",
        "pinyin": "de",
        "pragmaticTag": "certainty_vouch",
        "stanceValue": 0.7,
        "isTarget": true
      },
      {
        "id": "slot-mp-p10-forget-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p10-forget-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p10-forget-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p11-eat",
    "targetSlotId": "slot-mp-p11-eat-p11",
    "baseProposition": "吃饭",
    "basePinyin": "chīfàn",
    "baseGloss": "eat a meal",
    "contextPrompt": "Ask a friend whether they have eaten yet.",
    "slots": [
      {
        "id": "slot-mp-p11-eat-p11",
        "patternId": "P11_completive_check",
        "dimension": "aspect_state",
        "particle": "了吗",
        "pinyin": "le ma",
        "pragmaticTag": "completed_yet_check",
        "stanceValue": 0,
        "isTarget": true
      },
      {
        "id": "slot-mp-p11-eat-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      },
      {
        "id": "slot-mp-p11-eat-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p11-eat-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      }
    ]
  },
  {
    "id": "mp-p11-homework",
    "targetSlotId": "slot-mp-p11-homework-p11",
    "baseProposition": "写作业",
    "basePinyin": "xiě zuòyè",
    "baseGloss": "do homework",
    "contextPrompt": "Ask whether the homework has been finished yet.",
    "slots": [
      {
        "id": "slot-mp-p11-homework-p11",
        "patternId": "P11_completive_check",
        "dimension": "aspect_state",
        "particle": "了吗",
        "pinyin": "le ma",
        "pragmaticTag": "completed_yet_check",
        "stanceValue": 0,
        "isTarget": true
      },
      {
        "id": "slot-mp-p11-homework-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      },
      {
        "id": "slot-mp-p11-homework-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      },
      {
        "id": "slot-mp-p11-homework-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      }
    ]
  },
  {
    "id": "mp-p11-buy",
    "targetSlotId": "slot-mp-p11-buy-p11",
    "baseProposition": "买",
    "basePinyin": "mǎi",
    "baseGloss": "buy",
    "contextPrompt": "Ask if they have bought it yet.",
    "slots": [
      {
        "id": "slot-mp-p11-buy-p11",
        "patternId": "P11_completive_check",
        "dimension": "aspect_state",
        "particle": "了吗",
        "pinyin": "le ma",
        "pragmaticTag": "completed_yet_check",
        "stanceValue": 0,
        "isTarget": true
      },
      {
        "id": "slot-mp-p11-buy-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      },
      {
        "id": "slot-mp-p11-buy-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p11-buy-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      }
    ]
  },
  {
    "id": "mp-p11-think",
    "targetSlotId": "slot-mp-p11-think-p11",
    "baseProposition": "想清楚",
    "basePinyin": "xiǎng qīngchu",
    "baseGloss": "think it through",
    "contextPrompt": "Ask whether they have thought it through yet.",
    "slots": [
      {
        "id": "slot-mp-p11-think-p11",
        "patternId": "P11_completive_check",
        "dimension": "aspect_state",
        "particle": "了吗",
        "pinyin": "le ma",
        "pragmaticTag": "completed_yet_check",
        "stanceValue": 0,
        "isTarget": true
      },
      {
        "id": "slot-mp-p11-think-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      },
      {
        "id": "slot-mp-p11-think-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p11-think-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p11-eat-casual",
    "targetSlotId": "slot-mp-p11-eat-casual-p11",
    "baseProposition": "吃饭",
    "basePinyin": "chīfàn",
    "baseGloss": "eat a meal",
    "contextPrompt": "Ask a friend casually whether they have eaten yet.",
    "slots": [
      {
        "id": "slot-mp-p11-eat-casual-p11",
        "patternId": "P11_completive_check",
        "dimension": "aspect_state",
        "particle": "了没",
        "pinyin": "le méi",
        "pragmaticTag": "completed_yet_casual",
        "stanceValue": 0,
        "registerWarning": "Very colloquial; 了吗 is safer in neutral or formal settings.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p11-eat-casual-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      },
      {
        "id": "slot-mp-p11-eat-casual-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p11-eat-casual-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      }
    ]
  },
  {
    "id": "mp-p12-wait",
    "targetSlotId": "slot-mp-p12-wait-p12",
    "baseProposition": "你等我一下",
    "basePinyin": "nǐ děng wǒ yíxià",
    "baseGloss": "wait for me a moment",
    "contextPrompt": "Ask a friend to wait for you in a friendly text-message tone: “wait for me a sec, okay?”",
    "slots": [
      {
        "id": "slot-mp-p12-wait-p12",
        "patternId": "P12_friendly_ha",
        "dimension": "affect",
        "particle": "哈",
        "pinyin": "ha",
        "pragmaticTag": "friendly_softener",
        "stanceValue": 0.3,
        "registerWarning": "Very casual (especially northern speech and online chat); avoid in formal writing or with distant superiors.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p12-wait-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p12-wait-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      },
      {
        "id": "slot-mp-p12-wait-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p12-ask",
    "targetSlotId": "slot-mp-p12-ask-p12",
    "baseProposition": "帮我问一下",
    "basePinyin": "bāng wǒ wèn yíxià",
    "baseGloss": "help me ask",
    "contextPrompt": "Ask a colleague to check something for you, lightly and casually: “help me ask, okay?”",
    "slots": [
      {
        "id": "slot-mp-p12-ask-p12",
        "patternId": "P12_friendly_ha",
        "dimension": "affect",
        "particle": "哈",
        "pinyin": "ha",
        "pragmaticTag": "friendly_softener",
        "stanceValue": 0.3,
        "registerWarning": "Very casual (especially northern speech and online chat); avoid in formal writing or with distant superiors.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p12-ask-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p12-ask-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      },
      {
        "id": "slot-mp-p12-ask-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p12-umbrella",
    "targetSlotId": "slot-mp-p12-umbrella-p12",
    "baseProposition": "记得带伞",
    "basePinyin": "jìde dài sǎn",
    "baseGloss": "remember to bring an umbrella",
    "contextPrompt": "Send a friendly reminder: “remember to bring an umbrella, okay?”",
    "slots": [
      {
        "id": "slot-mp-p12-umbrella-p12",
        "patternId": "P12_friendly_ha",
        "dimension": "affect",
        "particle": "哈",
        "pinyin": "ha",
        "pragmaticTag": "friendly_softener",
        "stanceValue": 0.3,
        "registerWarning": "Very casual (especially northern speech and online chat); avoid in formal writing or with distant superiors.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p12-umbrella-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p12-umbrella-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      },
      {
        "id": "slot-mp-p12-umbrella-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p12-arrive",
    "targetSlotId": "slot-mp-p12-arrive-p12",
    "baseProposition": "到了说一声",
    "basePinyin": "dào le shuō yì shēng",
    "baseGloss": "say a word when you arrive",
    "contextPrompt": "Casual friendly request: “let me know when you arrive, okay?”",
    "slots": [
      {
        "id": "slot-mp-p12-arrive-p12",
        "patternId": "P12_friendly_ha",
        "dimension": "affect",
        "particle": "哈",
        "pinyin": "ha",
        "pragmaticTag": "friendly_softener",
        "stanceValue": 0.3,
        "registerWarning": "Very casual (especially northern speech and online chat); avoid in formal writing or with distant superiors.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p12-arrive-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p12-arrive-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p12-arrive-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      }
    ]
  },
  {
    "id": "mp-p13-leaving",
    "targetSlotId": "slot-mp-p13-leaving-p13",
    "baseProposition": "我先走",
    "basePinyin": "wǒ xiān zǒu",
    "baseGloss": "I go first",
    "contextPrompt": "Announce cheerfully that you are heading off: “I am off!”",
    "slots": [
      {
        "id": "slot-mp-p13-leaving-p13",
        "patternId": "P13_lively_announcement",
        "dimension": "aspect_state",
        "particle": "喽",
        "pinyin": "lou",
        "pragmaticTag": "lively_announcement",
        "stanceValue": 0.4,
        "registerWarning": "Very casual and playful; 喽 / 咯 / 嘞 vary by region and can sound overly cute in formal settings.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p13-leaving-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      },
      {
        "id": "slot-mp-p13-leaving-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p13-leaving-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      }
    ]
  },
  {
    "id": "mp-p13-weekend",
    "targetSlotId": "slot-mp-p13-weekend-p13",
    "baseProposition": "周末",
    "basePinyin": "zhōumò",
    "baseGloss": "weekend",
    "contextPrompt": "Celebrate that the weekend is here: “It is the weekend!”",
    "slots": [
      {
        "id": "slot-mp-p13-weekend-p13",
        "patternId": "P13_lively_announcement",
        "dimension": "aspect_state",
        "particle": "喽",
        "pinyin": "lou",
        "pragmaticTag": "lively_announcement",
        "stanceValue": 0.4,
        "registerWarning": "Very casual and playful; 喽 / 咯 / 嘞 vary by region and can sound overly cute in formal settings.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p13-weekend-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      },
      {
        "id": "slot-mp-p13-weekend-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      },
      {
        "id": "slot-mp-p13-weekend-p01",
        "patternId": "P01_question_flip",
        "dimension": "force",
        "particle": "吗",
        "pinyin": "ma",
        "pragmaticTag": "polar_question",
        "stanceValue": 0
      }
    ]
  },
  {
    "id": "mp-p13-fine",
    "targetSlotId": "slot-mp-p13-fine-p13",
    "baseProposition": "好",
    "basePinyin": "hǎo",
    "baseGloss": "good / okay",
    "contextPrompt": "Agree to a plan in a casual, lively way: “Okay then!”",
    "slots": [
      {
        "id": "slot-mp-p13-fine-p13",
        "patternId": "P13_lively_announcement",
        "dimension": "aspect_state",
        "particle": "咯",
        "pinyin": "lo",
        "pragmaticTag": "casual_resigned_agreement",
        "stanceValue": 0.1,
        "registerWarning": "Very casual and playful; 喽 / 咯 / 嘞 vary by region and can sound overly cute in formal settings.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p13-fine-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p13-fine-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      },
      {
        "id": "slot-mp-p13-fine-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p13-alright",
    "targetSlotId": "slot-mp-p13-alright-p13",
    "baseProposition": "好",
    "basePinyin": "hǎo",
    "baseGloss": "good / okay",
    "contextPrompt": "Reply cheerfully when someone asks you to do something: “All right!”",
    "slots": [
      {
        "id": "slot-mp-p13-alright-p13",
        "patternId": "P13_lively_announcement",
        "dimension": "aspect_state",
        "particle": "嘞",
        "pinyin": "lei",
        "pragmaticTag": "lively_affirmation",
        "stanceValue": 0.5,
        "registerWarning": "Very casual and playful; 喽 / 咯 / 嘞 vary by region and can sound overly cute in formal settings.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p13-alright-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p13-alright-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p13-alright-p04",
        "patternId": "P04_status_switch",
        "dimension": "aspect_state",
        "particle": "了",
        "pinyin": "le",
        "pragmaticTag": "change_of_state",
        "stanceValue": 0.2
      }
    ]
  },
  {
    "id": "mp-p14-angry",
    "targetSlotId": "slot-mp-p14-angry-p14",
    "baseProposition": "别生气",
    "basePinyin": "bié shēngqì",
    "baseGloss": "do not be angry",
    "contextPrompt": "Coax a close friend who is sulking: “come on, do not be angry.”",
    "slots": [
      {
        "id": "slot-mp-p14-angry-p14",
        "patternId": "P14_coaxing_ma",
        "dimension": "affect",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "coaxing_plea",
        "stanceValue": -0.2,
        "registerWarning": "Can sound wheedling, childish, or overly familiar; best with close friends or family.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p14-angry-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p14-angry-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p14-angry-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      }
    ]
  },
  {
    "id": "mp-p14-fivemin",
    "targetSlotId": "slot-mp-p14-fivemin-p14",
    "baseProposition": "再给我五分钟",
    "basePinyin": "zài gěi wǒ wǔ fēnzhōng",
    "baseGloss": "give me five more minutes",
    "contextPrompt": "Plead playfully with a friend or family member: “just five more minutes!”",
    "slots": [
      {
        "id": "slot-mp-p14-fivemin-p14",
        "patternId": "P14_coaxing_ma",
        "dimension": "affect",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "coaxing_plea",
        "stanceValue": -0.2,
        "registerWarning": "Can sound wheedling, childish, or overly familiar; best with close friends or family.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p14-fivemin-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p14-fivemin-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      },
      {
        "id": "slot-mp-p14-fivemin-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p14-letme",
    "targetSlotId": "slot-mp-p14-letme-p14",
    "baseProposition": "让我去",
    "basePinyin": "ràng wǒ qù",
    "baseGloss": "let me go",
    "contextPrompt": "Coax a parent or friend to let you go: “let me go, come on.”",
    "slots": [
      {
        "id": "slot-mp-p14-letme-p14",
        "patternId": "P14_coaxing_ma",
        "dimension": "affect",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "coaxing_plea",
        "stanceValue": -0.2,
        "registerWarning": "Can sound wheedling, childish, or overly familiar; best with close friends or family.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p14-letme-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p14-letme-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      },
      {
        "id": "slot-mp-p14-letme-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p14-tellme",
    "targetSlotId": "slot-mp-p14-tellme-p14",
    "baseProposition": "告诉我",
    "basePinyin": "gàosu wǒ",
    "baseGloss": "tell me",
    "contextPrompt": "Coax someone to tell you a secret: “come on, tell me.”",
    "slots": [
      {
        "id": "slot-mp-p14-tellme-p14",
        "patternId": "P14_coaxing_ma",
        "dimension": "affect",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "coaxing_plea",
        "stanceValue": -0.2,
        "registerWarning": "Can sound wheedling, childish, or overly familiar; best with close friends or family.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p14-tellme-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p14-tellme-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      },
      {
        "id": "slot-mp-p14-tellme-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p15-lively",
    "targetSlotId": "slot-mp-p15-lively-p15",
    "baseProposition": "今天挺精神",
    "basePinyin": "jīntiān tǐng jīngshen",
    "baseGloss": "you look lively today",
    "contextPrompt": "Tease a friend affectionately: “you look lively today, huh!”",
    "slots": [
      {
        "id": "slot-mp-p15-lively-p15",
        "patternId": "P15_playful_yo",
        "dimension": "affect",
        "particle": "哟",
        "pinyin": "yo",
        "pragmaticTag": "playful_tease",
        "stanceValue": 0.4,
        "registerWarning": "Playful, flirtatious, or teasing; can sound affected if overused, and is regional/casual.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p15-lively-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p15-lively-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p15-lively-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  },
  {
    "id": "mp-p15-late",
    "targetSlotId": "slot-mp-p15-late-p15",
    "baseProposition": "你又迟到了",
    "basePinyin": "nǐ yòu chídào le",
    "baseGloss": "you are late again",
    "contextPrompt": "Tease a friend who is late again: “late again, huh!”",
    "slots": [
      {
        "id": "slot-mp-p15-late-p15",
        "patternId": "P15_playful_yo",
        "dimension": "affect",
        "particle": "哟",
        "pinyin": "yo",
        "pragmaticTag": "playful_tease",
        "stanceValue": 0.4,
        "registerWarning": "Playful, flirtatious, or teasing; can sound affected if overused, and is regional/casual.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p15-late-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p15-late-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      },
      {
        "id": "slot-mp-p15-late-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      }
    ]
  },
  {
    "id": "mp-p15-keys",
    "targetSlotId": "slot-mp-p15-keys-p15",
    "baseProposition": "别忘了带钥匙",
    "basePinyin": "bié wàng le dài yàoshi",
    "baseGloss": "do not forget to bring the keys",
    "contextPrompt": "Playfully remind a close friend: “do not forget the keys, okay?”",
    "slots": [
      {
        "id": "slot-mp-p15-keys-p15",
        "patternId": "P15_playful_yo",
        "dimension": "affect",
        "particle": "哟",
        "pinyin": "yo",
        "pragmaticTag": "playful_tease",
        "stanceValue": 0.4,
        "registerWarning": "Playful, flirtatious, or teasing; can sound affected if overused, and is regional/casual.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p15-keys-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p15-keys-p07",
        "patternId": "P07_status_emotion_fusion",
        "dimension": "aspect_state",
        "particle": "啦",
        "pinyin": "la",
        "pragmaticTag": "urgent_state_change",
        "stanceValue": 0.9,
        "registerWarning": "Can sound pushy, parental, or overly emotional in formal settings."
      },
      {
        "id": "slot-mp-p15-keys-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      }
    ]
  },
  {
    "id": "mp-p15-nice",
    "targetSlotId": "slot-mp-p15-nice-p15",
    "baseProposition": "不错",
    "basePinyin": "búcuò",
    "baseGloss": "not bad",
    "contextPrompt": "React with playful approval: “not bad, huh!”",
    "slots": [
      {
        "id": "slot-mp-p15-nice-p15",
        "patternId": "P15_playful_yo",
        "dimension": "affect",
        "particle": "哟",
        "pinyin": "yo",
        "pragmaticTag": "playful_tease",
        "stanceValue": 0.4,
        "registerWarning": "Playful, flirtatious, or teasing; can sound affected if overused, and is regional/casual.",
        "isTarget": true
      },
      {
        "id": "slot-mp-p15-nice-p05",
        "patternId": "P05_emotion_pump",
        "dimension": "affect",
        "particle": "啊",
        "pinyin": "a",
        "pragmaticTag": "affective_boost",
        "stanceValue": 0.5
      },
      {
        "id": "slot-mp-p15-nice-p02",
        "patternId": "P02_soft_suggestion_guess",
        "dimension": "force",
        "particle": "吧",
        "pinyin": "ba",
        "pragmaticTag": "soft_suggestion_or_guess",
        "stanceValue": -0.3
      },
      {
        "id": "slot-mp-p15-nice-p06",
        "patternId": "P06_obvious_reminder",
        "dimension": "epistemic",
        "particle": "嘛",
        "pinyin": "ma",
        "pragmaticTag": "obvious_reminder",
        "stanceValue": 0.8,
        "registerWarning": "Can sound impatient or parental if used with strangers or elders."
      }
    ]
  }
],
  };
})(typeof window !== 'undefined' ? window : globalThis);
