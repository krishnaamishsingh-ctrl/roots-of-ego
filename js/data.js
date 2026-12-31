/* Roots of Ego — World Data, 6 Devils, Hero Forms, Swords & English Voice Slots */
window.ROE_DATA = {
  world: {
    title: "ROOTS OF EGO",
    realmName: "The Abyssal Passage",
    summary: "Deep beneath the earth lies a dark vertical passage sealed by ancient roots. Every devil inside was born from human ego, fear, and ambition. Shatter all five gates to confront the Supreme Gravity King waiting at the bottom."
  },

  settings: {
    language: "en-US",
    useMp3VoiceFirst: true,
    fallbackTtsRate: 0.92,
    fallbackTtsPitch: 0.78,
    blackoutSilenceMs: 550
  },

  swords: [
    {
      id: 1,
      key: "breaker",
      name: "Breaker Blade",
      role: "Anti-Magic & Heavy Break",
      detail: "Reflects dark orbs, shatters devil armor, and breaks gravity chains.",
      unlockGate: 1,
      color: "#ff2e5b"
    },
    {
      id: 2,
      key: "force",
      name: "Force Charge Blade",
      role: "Long-Range & Stun",
      detail: "Hold Attack to unleash a crescent wave that hits aerial weak spots.",
      unlockGate: 1,
      color: "#fbbf24"
    },
    {
      id: 3,
      key: "rift",
      name: "Rift Twin Blade",
      role: "High-Speed Combo",
      detail: "Rapid dash-slashes built for stun windows and 100% devil phases.",
      unlockGate: 2,
      color: "#c084fc"
    }
  ],

  heroForms: [
    { id: 1, name: "Base Breaker", minGate: 1, desc: "Compact fighter with dark coat and awakening Shadow Tome." },
    { id: 2, name: "Shadow Muscle", minGate: 3, desc: "Broader frame, torn sleeves, heavy stance, dark smoke aura." },
    { id: 3, name: "Abyssal Vessel", minGate: 5, desc: "Shadow gauntlets, glowing mark lines, thick pitch-black flames." },
    { id: 4, name: "Winged Apex (100%)", minGate: 6, desc: "Full muscular surge with jagged black shadow wings against Vaelkor." }
  ],

  bosses: [
    {
      id: "vexar",
      gate: 1,
      name: "VEXAR",
      title: "Hollow Trickster",
      category: "Starter Devil",
      powerPhases: ["100% Ego"],
      maxHp: 2200,
      targetSeconds: 100,
      magicType: "Mockery Claws & Self-Stun Blunder",
      lore: "Loud, arrogant, and careless. Guards the first crack of the passage and laughs off every challenger.",
      voiceProfile: { style: "Fast smirking trickster", cue: "laugh_wind", pitch: 0.92, rate: 1.02 },
      audioFolder: "audio/vexar/",
      lines: {
        entry: { text: "Wait... they sent a kid to Gate One? This will take five seconds.", clip: "entry.mp3" },
        blunder: { text: "Hey! That slip did not count! Stop swinging!", clip: "blunder.mp3" },
        retry: { text: "Back again already? Come on, entertain me one more time!", clip: "retry.mp3" },
        blackoutWin: { text: "All that struggle just to kiss the dirt? My easiest victory. I win.", clip: "win.mp3", laugh: "laugh.mp3" },
        defeated: { text: "No way! You got lucky... Karnok will break your spine below!", clip: "defeated.mp3" }
      }
    },
    {
      id: "karnok",
      gate: 2,
      name: "KARNOK",
      title: "Cinder Warden",
      category: "Warlord Brute",
      powerPhases: ["Armored", "Molten"],
      maxHp: 3200,
      targetSeconds: 150,
      magicType: "Iron Chains & Ground Shockwaves",
      lore: "An armored jailer forging chains out of crushed shields. Tests heavy Breaker Blade timing.",
      voiceProfile: { style: "Heavy stone-deep slow growl", cue: "chain_anvil", pitch: 0.68, rate: 0.85 },
      audioFolder: "audio/karnok/",
      lines: {
        entry: { text: "No blade gets past my chains. Break yourself against this gate.", clip: "entry.mp3" },
        phase2: { text: "You cracked my shell... Now burn beneath the iron!", clip: "phase2.mp3" },
        retry: { text: "Still standing? The chains remember your weakness.", clip: "retry.mp3" },
        blackoutWin: { text: "Iron never bends. Know your weight. Victory is mine.", clip: "win.mp3", laugh: "laugh.mp3" },
        defeated: { text: "Impossible... The deeper rebels are waking now...", clip: "defeated.mp3" }
      }
    },
    {
      id: "morveth",
      gate: 3,
      name: "MORVETH",
      title: "Plague Whisper",
      category: "Rebel Devil",
      powerPhases: ["Hex", "Decay World"],
      maxHp: 4200,
      targetSeconds: 200,
      magicType: "Curse-Warding Magic",
      lore: "A rogue devil obeying no king. Spreads decaying curses that weaken flight aura and mend wounds.",
      voiceProfile: { style: "Cold eerie whisper with shadow double", cue: "distant_bell", pitch: 0.78, rate: 0.84 },
      audioFolder: "audio/morveth/",
      lines: {
        entry: { text: "Breathe deep... every step here rots your wings and seals your strength.", clip: "entry.mp3" },
        curseCast: { text: "Decay spreads. Kneel while your power fades away.", clip: "curse.mp3" },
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
      powerPhases: ["Stasis", "Rewind"],
      maxHp: 5200,
      targetSeconds: 250,
      magicType: "Time Magic",
      lore: "A rogue sovereign who steals seconds. Freezes the arena, blinks behind targets, and rewinds fatal wounds.",
      voiceProfile: { style: "Calm zero-emotion razor clarity", cue: "clock_freeze", pitch: 0.82, rate: 0.88 },
      audioFolder: "audio/kronath/",
      lines: {
        entry: { text: "Before you raise that sword, your second has already ended.", clip: "entry.mp3" },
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
      powerPhases: ["20% Power", "80% Power", "100% Possession"],
      maxHp: 6400,
      targetSeconds: 300,
      magicType: "Borrowed Gravity Magic",
      lore: "An arrogant mortal who forged a pact with Vaelkor. Unleashes 20%, 80%, and full 100% possession before breaking the final seal.",
      voiceProfile: { style: "Arrogant human layered with dark shadow voice", cue: "heartbeat_rise", pitch: 0.74, rate: 0.89 },
      audioFolder: "audio/dravos/",
      lines: {
        entry: { text: "Twenty percent is all I need to bury a stray like you.", clip: "entry.mp3" },
        power80: { text: "Not bad... Let us see you breathe under eighty percent!", clip: "power80.mp3" },
        power100: { text: "Enough games! Full possession... One hundred percent!", clip: "power100.mp3" },
        retry: { text: "Why do you keep crawling up? Stay in the dust where you belong.", clip: "retry.mp3" },
        blackoutWin: { text: "That is the gap between us. That was my perfect victory. I win.", clip: "win.mp3", laugh: "laugh.mp3" },
        defeated: { text: "No... the final seal is breaking... Forgive me, Lord Vaelkor...", clip: "defeated.mp3" }
      }
    },
    {
      id: "vaelkor",
      gate: 6,
      name: "VAELKOR",
      title: "Supreme Gravity Sovereign",
      category: "Final Devil King",
      powerPhases: ["Manifest", "True Gravity Domain"],
      maxHp: 8500,
      targetSeconds: 380,
      magicType: "Absolute Gravity Magic",
      lore: "The ruler sealed at the deepest core of The Abyssal Passage. After Dravos falls, Vaelkor descends in his true form.",
      voiceProfile: { style: "Calm god-tier deep bass with cave echo", cue: "silence_drop_boom", pitch: 0.62, rate: 0.82 },
      audioFolder: "audio/vaelkor/",
      lines: {
        entry: { text: "Kneel. You are standing before the end.", clip: "entry.mp3" },
        gravityCast: { text: "Gravity. Crush him into the roots.", clip: "gravity.mp3" },
        heroAwaken: { text: "Impossible... Even under my weight, he forces himself upright...?", clip: "awaken.mp3" },
        retry: { text: "How many times will you rise before you accept your fate?", clip: "retry.mp3" },
        blackoutWin: { text: "Did you really think a mortal could break gravity? Everything played out as I expected. I win.", clip: "win.mp3", laugh: "laugh.mp3" },
        defeated: { text: "Wait... this power... my roots are shattering... Impossible...", clip: "defeated.mp3" }
      }
    }
  ]
};
