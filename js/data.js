/* Roots of Ego V3 — World Data, 6 Devils, Hero Forms, Swords & MP3 Voice Slots */
window.ROE_DATA = {
  world: {
    title: "ROOTS OF EGO",
    realmName: "The Abyssal Passage",
    summary: "Deep beneath the earth lies a dark vertical passage sealed by ancient roots. Every devil inside was born from human ego, fear, and ambition. Shatter the five outer gates to confront Vaelkor, the Supreme Gravity King waiting at the bottom."
  },

  settings: {
    language: "en-US",
    useMp3VoiceFirst: false,
    enableRobotTts: false,
    blackoutSilenceMs: 800
  },

  swords: [
    {
      id: 1,
      key: "breaker",
      name: "Breaker Blade",
      role: "Anti-Magic & Heavy Break",
      detail: "Reflects dark magic, shatters devil armor, and cuts through heavy chains.",
      unlockGate: 1,
      color: "#ff2e5b"
    },
    {
      id: 2,
      key: "force",
      name: "Force Charge Blade",
      role: "Long-Range & Stun",
      detail: "Hold Attack to fire a crescent wave that hits aerial weak spots and interrupts casts.",
      unlockGate: 1,
      color: "#fbbf24"
    },
    {
      id: 3,
      key: "rift",
      name: "Rift Twin Blade",
      role: "High-Speed Combo",
      detail: "Rapid twin-slashes unlocked at Gate 3 for stun windows and fast bosses.",
      unlockGate: 3,
      color: "#c084fc"
    }
  ],

  heroForms: [
    { id: 1, name: "Base Breaker", minGate: 1, desc: "Compact fighter with dark coat and awakening Shadow Tome." },
    { id: 2, name: "Shadow Muscle", minGate: 3, desc: "Broader muscular frame, torn sleeves, dark smoke aura." },
    { id: 3, name: "Abyssal Vessel", minGate: 5, desc: "Shadow gauntlets, glowing mark lines, thick black flames." },
    { id: 4, name: "Winged Apex (100%)", minGate: 6, desc: "Full muscular surge with jagged black shadow wings against Vaelkor." }
  ],

  bosses: [
    {
      id: "vexar",
      gate: 1,
      name: "VEXAR",
      title: "Hollow Trickster",
      category: "Starter Devil",
      powerPhases: ["Agile Rogue"],
      maxHp: 3400,
      targetSeconds: 120,
      magicType: "Throwing Daggers, Shadow Decoys & Blunder Stun",
      lore: "Loud, agile, and careless. Guards the outer stone courtyard and laughs off challengers before slipping up.",
      voiceProfile: { style: "Fast smirking trickster", cue: "laugh_wind", wordPaceMs: 165 },
      audioFolder: "audio/vexar/",
      lines: {
        entry: { text: "Wait... they sent a kid to Gate One? Try not to blink.", clip: "entry.mp3" },
        blunder: { text: "Hey! That slip did not count! Put that blade down!", clip: "blunder.mp3" },
        retry: { text: "Crawling back already? Good... I was getting bored.", clip: "retry.mp3" },
        blackoutWin: { text: "All that noise just to kiss the stone? My easiest victory. I win.", clip: "win.mp3", laugh: "laugh.mp3" },
        defeated: { text: "No way! You got lucky... Karnok will crush your bones below!", clip: "defeated.mp3" }
      }
    },
    {
      id: "karnok",
      gate: 2,
      name: "KARNOK",
      title: "Cinder Warden",
      category: "Warlord Brute",
      powerPhases: ["Iron Armor", "Molten Furnace"],
      maxHp: 4800,
      targetSeconds: 165,
      magicType: "Chain Hook Pull, Great Axe & Molten Spikes",
      lore: "A towering armored jailer forging iron chains and furnace spikes. Tests heavy Breaker Blade timing.",
      voiceProfile: { style: "Heavy stone-deep slow growl", cue: "chain_anvil", wordPaceMs: 255 },
      audioFolder: "audio/karnok/",
      lines: {
        entry: { text: "No blade crosses my iron gate. Break yourself against these chains.", clip: "entry.mp3" },
        phase2: { text: "You cracked my shell... Now burn beneath the furnace!", clip: "phase2.mp3" },
        retry: { text: "Still standing? The iron remembers your weakness.", clip: "retry.mp3" },
        blackoutWin: { text: "Iron never bends. Know your weight. I win.", clip: "win.mp3", laugh: "laugh.mp3" },
        defeated: { text: "Impossible... The deeper rebels are waking now...", clip: "defeated.mp3" }
      }
    },
    {
      id: "morveth",
      gate: 3,
      name: "MORVETH",
      title: "Plague Whisper",
      category: "Rebel Devil",
      powerPhases: ["Curse Hex", "Decay World"],
      maxHp: 6200,
      targetSeconds: 210,
      magicType: "Curse-Warding Magic & Decay Pools",
      lore: "A rogue plague sorcerer obeying no king. Weakens aura, steals healing from decay pools, and seals movement.",
      voiceProfile: { style: "Cold eerie whisper with shadow echo", cue: "distant_bell", wordPaceMs: 265 },
      audioFolder: "audio/morveth/",
      lines: {
        entry: { text: "Breathe deep... every step here rots your aura and dulls your blade.", clip: "entry.mp3" },
        curseCast: { text: "Decay spreads. Kneel while your strength fades away.", clip: "curse.mp3" },
        retry: { text: "A stubborn soul returns... wearing the exact same curse.", clip: "retry.mp3" },
        blackoutWin: { text: "Silent. Helpless. Crumbled to ash. A flawless victory.", clip: "win.mp3", laugh: "laugh.mp3" },
        defeated: { text: "My hex shattered...? Go then... let Kronath erase your time.", clip: "defeated.mp3" }
      }
    },
    {
      id: "kronath",
      gate: 4,
      name: "KRONATH",
      title: "Shattered Hour",
      category: "Rebel Devil",
      powerPhases: ["Time Zero", "Clock Rewind"],
      maxHp: 7400,
      targetSeconds: 250,
      magicType: "Time Magic, Freeze Cuts & Wound Rewind",
      lore: "A cold rogue duelist who owns the clock. Freezes the arena, marks delayed cuts, and rewinds fatal wounds.",
      voiceProfile: { style: "Calm zero-emotion razor clarity", cue: "clock_freeze", wordPaceMs: 235 },
      audioFolder: "audio/kronath/",
      lines: {
        entry: { text: "Before you raise that sword, your second has already ended.", clip: "entry.mp3" },
        timeStop: { text: "Time... zero. Hold still while I end this.", clip: "timestop.mp3" },
        rewind: { text: "Wounds mean nothing when I own the clock. Rewind.", clip: "rewind.mp3" },
        retry: { text: "I have already seen this outcome ten thousand times.", clip: "retry.mp3" },
        blackoutWin: { text: "Not a scratch left behind. Everything went as calculated. I win.", clip: "win.mp3", laugh: "laugh.mp3" },
        defeated: { text: "The hourglass cracked... Vaelkor's host waits below.", clip: "defeated.mp3" }
      }
    },
    {
      id: "dravos",
      gate: 5,
      name: "DRAVOS",
      title: "Gravity Vessel",
      category: "Possessed Human Host",
      powerPhases: ["20% Human Host", "80% Half-Wing", "100% Possession"],
      maxHp: 9000,
      targetSeconds: 300,
      magicType: "Borrowed Gravity Magic",
      lore: "An arrogant mortal wearing Vaelkor's contract. Walks as a man at 20%, sprouts a wing at 80%, and erupts at 100%.",
      voiceProfile: { style: "Arrogant human turning dark and layered", cue: "heartbeat_rise", wordPaceMs: 215 },
      audioFolder: "audio/dravos/",
      lines: {
        entry: { text: "Twenty percent is all a human needs to bury a stray like you.", clip: "entry.mp3" },
        power80: { text: "Impressive... Let us see you breathe under eighty percent.", clip: "power80.mp3" },
        power100: { text: "Enough restraint. Full vessel... One hundred percent!", clip: "power100.mp3" },
        retry: { text: "Why do you keep crawling up? Stay in the dust where you belong.", clip: "retry.mp3" },
        blackoutWin: { text: "That is the gap between us. My perfect victory. I win.", clip: "win.mp3", laugh: "laugh.mp3" },
        defeated: { text: "No... the final seal is breaking... Lord Vaelkor...", clip: "defeated.mp3" }
      }
    },
    {
      id: "vaelkor",
      gate: 6,
      name: "VAELKOR",
      title: "Supreme Gravity Sovereign",
      category: "Final Devil King",
      powerPhases: ["Manifest", "True Gravity Domain"],
      maxHp: 12500,
      targetSeconds: 390,
      magicType: "Absolute Gravity, Black Vortex & Obsidian Spikes",
      lore: "The colossal king sealed at the deepest core. After Dravos falls, Vaelkor descends beneath the cracked eclipse.",
      voiceProfile: { style: "Calm god-tier deep bass with cave echo", cue: "silence_drop_boom", wordPaceMs: 315 },
      audioFolder: "audio/vaelkor/",
      lines: {
        entry: { text: "Kneel. You are standing before the end.", clip: "entry.mp3" },
        gravityCast: { text: "Gravity. Crush him into the roots.", clip: "gravity.mp3" },
        heroAwaken: { text: "Impossible... Even under my weight, he forces himself upright...?", clip: "awaken.mp3" },
        retry: { text: "How many times will you rise before you accept your fate?", clip: "retry.mp3" },
        blackoutWin: { text: "Did you really think a mortal could break gravity? I win.", clip: "win.mp3", laugh: "laugh.mp3" },
        defeated: { text: "Wait... this power... my roots are shattering... Impossible...", clip: "defeated.mp3" }
      }
    }
  ]
};
