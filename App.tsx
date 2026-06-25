import { useState, useEffect, useRef } from "react";
import {
  Menu, X, Star, Zap, Shield, Target, Trophy, Swords, Gem, Map,
  ArrowRight, Clock, Tag, BookOpen, CheckCircle, Crosshair, FlameKindling,
  Sparkles, Bomb, ChevronDown,
} from "lucide-react";

// ─── PALETTE ──────────────────────────────────────────────────────────────────
// One coherent palette: deep navy bg, gold primary, violet accent, cyan highlight
const C = {
  bg:      "#07091a",
  surface: "#0e1228",
  raised:  "#141830",
  gold:    "#f5c518",
  violet:  "#7c5cfc",
  cyan:    "#22d3ee",
  red:     "#ff4d4d",
  green:   "#34d399",
  border:  "rgba(255,255,255,0.08)",
  dim:     "#4a5280",
  text:    "#e8ecff",
  muted:   "#8892b8",
};

// ─── DATA ─────────────────────────────────────────────────────────────────────

const NAV_LINKS = [
  { label: "Guides",     section: "guides"     },
  { label: "Brawlers",   section: "brawlers"   },
  { label: "Game Modes", section: "gamemodes"  },
  { label: "Tier List",  section: "tierlist"   },
  { label: "Tips",       section: "tips"       },
];

// ── Brawler classes ──
const BRAWLER_CLASSES = [
  {
    name: "Tanks", icon: Shield, color: C.red,
    desc: "High-HP bruisers that absorb punishment at close range, create space for teammates, and push objectives.",
    count: 14,
    brawlers: ["Bull","El Primo","Rosa","Darryl","Jacky","Frank","Bibi","Ash","Hank","Sam","Draco","Clancy","Meeple","Berry"],
  },
  {
    name: "Sharpshooters", icon: Target, color: C.cyan,
    desc: "Long-range precision dealers who control open lanes and punish enemies who overextend.",
    count: 18,
    brawlers: ["Colt","Brock","Piper","Belle","Nani","Rico","8-Bit","Maisie","Mandy","Chuck","Angelo","Bonnie","Eve","Gray","Larry & Lawrie","Meg","Spike","Bea"],
  },
  {
    name: "Assassins", icon: Crosshair, color: C.gold,
    desc: "High-burst divers who eliminate key targets and vanish. Require precise timing and map knowledge.",
    count: 16,
    brawlers: ["Leon","Crow","Mortis","Fang","Edgar","Stu","Buzz","Mico","Kenji","Kit","Lily","Shade","Ollie","Juju","Melodie","Amber"],
  },
  {
    name: "Supports", icon: Star, color: C.green,
    desc: "Healers and enablers that keep teammates alive. Their sustained healing output often decides close games.",
    count: 15,
    brawlers: ["Poco","Sandy","Byron","Ruffs","Lou","Pam","Max","Gale","Janet","Doug","Colette","Squeak","Charlie","Willow","Gene"],
  },
  {
    name: "Throwers", icon: Bomb, color: "#fb923c",
    desc: "Wall-ignoring area-denial specialists who lob projectiles over cover and lock down entire lanes.",
    count: 9,
    brawlers: ["Barley","Dynamike","Tick","Sprout","Grom","Lola","Griff","Chester","Ash"],
  },
  {
    name: "Controllers", icon: FlameKindling, color: C.violet,
    desc: "Crowd-control and zone-denial brawlers who dictate map pace through persistent area effects.",
    count: 14,
    brawlers: ["Emz","Tara","Mr. P","Surge","Penny","Bo","Nita","Cordelius","Shelly","Jessie","Piper","Ruffs","Colette","Amber"],
  },
  {
    name: "Fighters", icon: Sparkles, color: "#f472b6",
    desc: "Versatile mid-range brawlers with balanced stats who flex between roles. The backbone of most team comps.",
    count: 17,
    brawlers: ["Shelly","Nita","Colt","Jessie","Brock","Bo","Dynamike","Tick","8-Bit","Emz","Colette","Surge","Max","Lou","Ruffs","Griff","Gale"],
  },
];

// ── Game modes ──
const GAME_MODES = [
  {
    name: "Gem Grab", icon: Gem, color: C.violet, difficulty: "Beginner",
    desc: "Hold 10 gems for a countdown to win. Classic 3v3 teamplay.",
    fullDesc: "Gems spawn from a mine in the center of the map — collect 10 and hold them until a 15-second countdown finishes. Protecting your gem carrier while eliminating theirs is the main strategic axis. The mode rewards coordination, positioning, and knowing when to aggress vs. stall.",
    tips: ["Mine gems in the center lane","Don't overextend when holding 10+","Kill gem carriers first","Supers on the mine deny enemy collection","Drop gems on death — teammates can recover them"],
  },
  {
    name: "Showdown", icon: Map, color: "#fb923c", difficulty: "Intermediate",
    desc: "Battle royale for 1 or 2 players. Grab power cubes to grow stronger.",
    fullDesc: "10 players (or 5 duos) drop onto a shrinking map. Power Cubes from boxes and defeated enemies boost your HP and damage. The balance between aggression (farming cubes) and survival defines who wins. Solo rewards individual mechanics; Duo rewards knowing when to sacrifice yourself.",
    tips: ["Grab 5–6 cubes then disengage","Play the edges of the shrinking zone","Team up early, betray late","High-cube enemies deal disproportionate damage — avoid them","Bush camping is legitimate early-game"],
  },
  {
    name: "Brawl Ball", icon: Trophy, color: C.cyan, difficulty: "Intermediate",
    desc: "Soccer-inspired 3v3 — score 2 goals before the enemy.",
    fullDesc: "Teams compete to kick a ball into the enemy goal. The ball-carrier can't attack, creating escort-and-defend dynamics. Supers charge faster in this mode. Defense matters as much as offense — a single clutch block can swing an entire game.",
    tips: ["Supers charge fast — use them on defense too","Control the ball carrier's movement","Protect your goal with tanks","A Super through the goal counts as a score","Passing by shooting the ball is faster than carrying"],
  },
  {
    name: "Heist", icon: Swords, color: "#f472b6", difficulty: "Advanced",
    desc: "Attack or defend the safe. First to crack the enemy safe wins.",
    fullDesc: "Both teams alternate between attacking and defending a safe. Attack means pushing through defenses with coordinated burst damage. Defense means creating chokepoints to outlast the timer. Throwers on attack and Tanks on defense are near-mandatory at high levels.",
    tips: ["Throwers dominate on attack","Tanks guard the safe on defense","Time your pushes together for burst damage","Protect your safe behind wall clusters","Coordinated supers can one-shot the safe door"],
  },
  {
    name: "Knockout", icon: Zap, color: C.green, difficulty: "Advanced",
    desc: "Elimination 3v3, no respawns. First to 3 round wins takes the match.",
    fullDesc: "You only get one life per round — die and you watch. First team to win three rounds wins. Knockout punishes recklessness harder than any other mode and rewards patient, deliberate play. Strong team compositions with no clear weaknesses are far more valuable here than single-carry comps.",
    tips: ["Patience beats aggression — take only safe fights","Never overcommit while ahead on lives","Peel for wounded teammates to win rounds","Throwers and supports are disproportionately strong","Save your Super for a round-defining moment"],
  },
  {
    name: "Hot Zone", icon: FlameKindling, color: C.red, difficulty: "Intermediate",
    desc: "Capture and hold circular zones. Longest combined hold time wins.",
    fullDesc: "Teams stand inside circular capture zones to accumulate progress. Hold all zones simultaneously and you fill the bar in seconds. Brawlers with wide area attacks, persistent zone control, or high durability dominate. The mode rewards sustained presence over burst damage, making support compositions unusually strong.",
    tips: ["Healing supers inside zones give massive advantage","Prioritize mobile brawlers on multi-zone maps","Never overchase — zones win, kills don't","AoE attacks cheaply deny zone entry","Coordinate to cap all zones simultaneously for fast fills"],
  },
];

// ── Meta tier list ──
// stars: 1 (weak) → 5 (dominant)
// modes: GG=Gem Grab, SD=Showdown, BB=Brawl Ball, HE=Heist, KO=Knockout, HZ=Hot Zone
interface BrawlerMeta {
  name: string;
  class: string;
  overall: number; // 1-5
  modes: { GG: number; SD: number; BB: number; HE: number; KO: number; HZ: number };
  note: string;
}

const META_BRAWLERS: BrawlerMeta[] = [
  { name: "Sandy",        class: "Support",      overall: 5, modes: { GG:5, SD:2, BB:4, HE:2, KO:5, HZ:5 }, note: "Best support in the game post-healing buff. Near-mandatory in Knockout & Gem Grab." },
  { name: "Maisie",       class: "Sharpshooter", overall: 5, modes: { GG:5, SD:4, BB:3, HE:3, KO:5, HZ:4 }, note: "Charged super can one-tap most brawlers. Cycle speed is absurd after Hypercharge." },
  { name: "Fang",         class: "Assassin",     overall: 5, modes: { GG:4, SD:3, BB:5, HE:4, KO:4, HZ:4 }, note: "Brawl Ball king — his super chains through the entire enemy team on a good play." },
  { name: "Leon",         class: "Assassin",     overall: 4, modes: { GG:3, SD:5, BB:3, HE:2, KO:4, HZ:3 }, note: "Showdown carry. Invisiheal Star Power makes him self-sufficient at all stages." },
  { name: "Poco",         class: "Support",      overall: 4, modes: { GG:5, SD:1, BB:4, HE:2, KO:5, HZ:4 }, note: "Heal output is unmatched in sustained fights. Worthless in solo Showdown." },
  { name: "Brock",        class: "Sharpshooter", overall: 4, modes: { GG:3, SD:4, BB:2, HE:5, KO:3, HZ:3 }, note: "Heist attack god. Rocket Rain super deals enormous safe damage when landed." },
  { name: "Barley",       class: "Thrower",      overall: 4, modes: { GG:4, SD:2, BB:3, HE:5, KO:4, HZ:4 }, note: "Wall-ignoring AoE. Dominant in Heist attack and tight corridor maps." },
  { name: "Piper",        class: "Sharpshooter", overall: 4, modes: { GG:2, SD:5, BB:1, HE:3, KO:4, HZ:3 }, note: "Map-dependent. On open-lane maps she is nearly uncounterable at full range." },
  { name: "Crow",         class: "Assassin",     overall: 4, modes: { GG:4, SD:4, BB:3, HE:2, KO:5, HZ:3 }, note: "Extra Toxic Star Power reduces enemy damage by 25%. Poison cycle is relentless." },
  { name: "Surge",        class: "Controller",   overall: 4, modes: { GG:4, SD:3, BB:4, HE:3, KO:4, HZ:4 }, note: "Evolves mid-game. At max level he covers the entire map with his super." },
  { name: "Gene",         class: "Controller",   overall: 4, modes: { GG:5, SD:1, BB:3, HE:2, KO:3, HZ:4 }, note: "Gem Grab cornerstone. Magic Hand pulls gem carriers into unfavorable positions." },
  { name: "Tara",         class: "Controller",   overall: 4, modes: { GG:4, SD:3, BB:4, HE:3, KO:4, HZ:4 }, note: "Triple Tarot Super is a team-wipe. Counters Leon by pulling him out of stealth." },
  { name: "Sprout",       class: "Thrower",      overall: 4, modes: { GG:5, SD:1, BB:3, HE:4, KO:3, HZ:4 }, note: "Wall placement super controls entire lanes. Creates safe pockets for gem carriers." },
  { name: "Max",          class: "Support",      overall: 4, modes: { GG:4, SD:1, BB:5, HE:3, KO:4, HZ:4 }, note: "Speed boost super makes Brawl Ball pushes nearly unstoppable with the right pick." },
  { name: "Mortis",       class: "Assassin",     overall: 3, modes: { GG:3, SD:4, BB:4, HE:2, KO:3, HZ:3 }, note: "High skill ceiling. Punishes throwers hard but struggles into spread-shot brawlers." },
  { name: "Frank",        class: "Tank",         overall: 3, modes: { GG:3, SD:2, BB:3, HE:4, KO:3, HZ:4 }, note: "Heist defense and Hot Zone anchor. Super stun radius is enormous when it lands." },
  { name: "Bull",         class: "Tank",         overall: 3, modes: { GG:2, SD:3, BB:3, HE:5, KO:2, HZ:3 }, note: "Heist attack specialist. His Hypercharge + Bulldozer combo cracks safes in seconds." },
  { name: "Bo",           class: "Controller",   overall: 3, modes: { GG:4, SD:3, BB:2, HE:3, KO:3, HZ:4 }, note: "Invisible mines control corridors. Best on maps with predictable enemy movement." },
  { name: "Belle",        class: "Sharpshooter", overall: 3, modes: { GG:3, SD:3, BB:2, HE:3, KO:3, HZ:3 }, note: "Chain shot punishes grouped enemies hard. Situationally strong, never dominant." },
  { name: "Emz",          class: "Controller",   overall: 3, modes: { GG:4, SD:2, BB:3, HE:2, KO:3, HZ:5 }, note: "Hot Zone specialist. Her spray damage stacks inside small zones for massive DPS." },
  { name: "Shelly",       class: "Fighter",      overall: 3, modes: { GG:3, SD:3, BB:3, HE:3, KO:3, HZ:3 }, note: "Reliable starter brawler. Super is one of the best zone-clearing abilities in the game." },
  { name: "Dynamike",     class: "Thrower",      overall: 3, modes: { GG:3, SD:2, BB:2, HE:4, KO:3, HZ:3 }, note: "Heist attack staple. Double dynamite on the safe deals massive burst damage." },
  { name: "El Primo",     class: "Tank",         overall: 2, modes: { GG:2, SD:3, BB:4, HE:3, KO:2, HZ:3 }, note: "Fun in Brawl Ball but outclassed by other tanks. Jump super is hard to punish." },
  { name: "Nita",         class: "Fighter",      overall: 2, modes: { GG:3, SD:2, BB:2, HE:2, KO:2, HZ:3 }, note: "Bear super provides free pressure but Nita herself lacks the damage to close fights." },
  { name: "Tick",         class: "Thrower",      overall: 2, modes: { GG:2, SD:1, BB:2, HE:3, KO:2, HZ:3 }, note: "Head auto-aims which is funny, but HP is paper-thin and easy to one-shot." },
  { name: "Colt",         class: "Fighter",      overall: 2, modes: { GG:2, SD:3, BB:2, HE:4, KO:2, HZ:2 }, note: "Heist wall-destroyer but very punishable at close range. Inconsistent damage." },
  { name: "8-Bit",        class: "Fighter",      overall: 2, modes: { GG:2, SD:2, BB:2, HE:3, KO:2, HZ:2 }, note: "Turret is too easy to destroy. Slow movement speed is a constant liability." },
  { name: "Bea",          class: "Sharpshooter", overall: 2, modes: { GG:2, SD:2, BB:1, HE:2, KO:2, HZ:2 }, note: "Reload mechanic is too punishing in Season 29's faster-paced matches." },
  { name: "Edgar",        class: "Assassin",     overall: 2, modes: { GG:2, SD:3, BB:2, HE:2, KO:2, HZ:2 }, note: "Countered by almost everything at high trophy ranges. Falls off quickly once known." },
  { name: "Jessie",       class: "Controller",   overall: 2, modes: { GG:3, SD:1, BB:2, HE:2, KO:2, HZ:2 }, note: "Turret positioning requires too much setup. Punished hard by throwers and tanks." },
  { name: "Rico",         class: "Sharpshooter", overall: 1, modes: { GG:2, SD:2, BB:1, HE:2, KO:2, HZ:2 }, note: "Wall-bounce gimmick is readable at high level. Open maps punish him hard." },
  { name: "Bo (Classic)", class: "Controller",   overall: 1, modes: { GG:2, SD:1, BB:1, HE:2, KO:1, HZ:2 }, note: "Mines are predictable after the first few. Lacks damage output compared to other controllers." },
];

const MODE_KEYS = ["GG","SD","BB","HE","KO","HZ"] as const;
type ModeKey = typeof MODE_KEYS[number];
const MODE_LABELS: Record<ModeKey, string> = { GG:"Gem Grab", SD:"Showdown", BB:"Brawl Ball", HE:"Heist", KO:"Knockout", HZ:"Hot Zone" };
const MODE_COLORS: Record<ModeKey, string> = { GG: C.violet, SD:"#fb923c", BB: C.cyan, HE:"#f472b6", KO: C.green, HZ: C.red };

// ── Articles ──
interface Article {
  id: number; tag: string; title: string; excerpt: string;
  readTime: string; image?: string; color: string;
  body: string[]; keyPoints: string[]; date?: string;
}

const FEATURED_ARTICLES: Article[] = [
  {
    id: 1, tag: "Tier List", readTime: "8 min read",
    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&h=340&fit=crop&auto=format",
    color: C.gold,
    title: "Complete Brawler Tier List — Season 29",
    excerpt: "Every brawler ranked from S-tier meta monsters to C-tier collectors, with full reasoning after the latest balance patch.",
    keyPoints: ["Sandy is S-tier after healing range buff","Maisie can one-tap most mid-HP brawlers","Leon remains A-tier for Showdown carry plays","Piper is map-dependent — only on open lanes","Most balanced meta in over a year"],
    body: [
      "Season 29 brought significant nerfs to top-performing hyper-aggressive brawlers and buffs to several underused supports. After extensive testing, here's our complete breakdown.",
      "**S-Tier — Dominant Picks:** Maisie, Sandy, and Gus sit at the top. Sandy's healing range buff made it nearly mandatory in any 3v3. Maisie's charged super can one-tap most mid-HP brawlers through walls. Gus' shield ghost completely changes engagement math.",
      "**A-Tier — Solid and Consistent:** Leon, Belle, Crow, and Gene remain strong but require more skillful play. Leon's invisibility still enables solo carry plays in Showdown and Knockout. Belle's chain bounce punishes grouped enemies harder than almost anything.",
      "**B-Tier — Situationally Good:** Piper on open-lane maps dominates. Bull is an absolute menace in Heist attack if the enemy team lacks range. Janet in the air is borderline unkillable for 4 seconds.",
      "**C-Tier — Collector Shelf:** Bo, 8-Bit, and Bea sit here because other brawlers do what they do better. 8-Bit's turret hitbox is too easy to destroy. Bea's reload mechanic is too punishing in faster-paced matches.",
      "The meta is more balanced than it has been in over a year. Even B-tier picks can carry games in the right hands on the right map — don't treat this list as gospel.",
    ],
  },
  {
    id: 2, tag: "Strategy", readTime: "6 min read",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&h=340&fit=crop&auto=format",
    color: C.violet,
    title: "How to Climb Out of Low Trophy Range Fast",
    excerpt: "Stuck below 500 trophies on a brawler? Brawler selection, map reading, and the mental game that separates climbers from grinders.",
    keyPoints: ["Play 10 games per brawler before switching","Always check the map before picking","Positioning errors cause most low-trophy deaths","Chase objectives, not kills","Push one brawler deep before spreading trophies"],
    body: [
      "Players stuck between 200 and 500 trophies almost always share the same mistake: they think they need a better brawler. They don't. They need a better approach.",
      "**Stop switching brawlers mid-session.** Pick one brawler and play 10 games before touching anything else. Muscle memory compounds. You cannot build accurate read of enemy behavior when constantly context-switching.",
      "**Map selection is free ELO.** Every brawler has maps where they're 40% better than average. Open lanes? Pick ranged. Wall-heavy? Throwers thrive. Not checking the map is like entering chess without studying the opening.",
      "**The most underrated skill at low trophy: positioning.** The vast majority of deaths below 500 come from being out of position. Hug cover. Trade distance for safety. If you're taking damage, back up until you're not.",
      "**Mental game:** Stop chasing kills when you're winning on objectives. Gem Grab wins are decided by gem control, not kill counts. Brawl Ball wins by scoring, not by eliminating the enemy team.",
    ],
  },
  {
    id: 3, tag: "Beginner", readTime: "10 min read",
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&h=340&fit=crop&auto=format",
    color: C.cyan,
    title: "First 10 Hours in Brawl Stars — New Player Survival Guide",
    excerpt: "What to unlock first, which modes to practice in, trophy road milestones, and habits that make you a far better player by week two.",
    keyPoints: ["Start with Shelly — she teaches core fundamentals","Unlock Brawl Ball early — best mode for learning","Power up one brawler to P9 before spreading coins","Hold your Super for the right moment","Join a club within your first 10 hours"],
    body: [
      "Your first 10 hours set habits that will either accelerate or hinder long-term growth. Most new players make the same three mistakes: spreading resources thin, ignoring modes, and not understanding the Super.",
      "**Hour 1–2: Start with Shelly.** She's your starter for a reason. Shelly's shotgun teaches close-range positioning, ammo management, and the basics of super charging.",
      "**Hours 3–5: Unlock Brawl Ball.** This mode teaches more than any other — supers, positioning, and team coordination all matter here. Unlock it as fast as possible.",
      "**Hours 5–7: Power your main brawler first.** Every coin should go to one brawler until they're Power Level 9. Spreading upgrades across many brawlers gives you a lot of mediocre brawlers and none of the advantages of high Power Level.",
      "**Hours 7–9: Learn the Super timing window.** In most brawlers, using it the moment it charges is wrong. The best players hold until it creates a favorable exchange — a kill at critical health, an escape route, a team push.",
      "**Hours 9–10: Join a club.** Club events reward club coins. Club coins buy the best progression items. Even a low-activity club is better than none.",
    ],
  },
];

const ALL_ARTICLES: Article[] = [
  {
    id: 4, tag: "Meta", date: "Jun 12, 2026", readTime: "5 min", color: C.violet,
    title: "Star Power Tier List: Which Upgrades Are Actually Worth It?",
    excerpt: "Not all Star Powers are created equal. Some completely change how a brawler plays — others are near-useless.",
    keyPoints: ["Leon's Invisiheal is S-tier — passive healing while invisible","Crow's Extra Toxic reduces enemy damage by 25%","Mortis' Creepy Harvest underperforms in fast games","Always preview Star Power before spending Star Points"],
    body: [
      "Star Powers split the community more than almost any other topic. The controversy is whether a Star Power fundamentally alters a playstyle or just provides a minor numerical bonus.",
      "**S-Tier Star Powers** are game-changers. Leon's Invisiheal regenerates health while invisible. Crow's Extra Toxic applies a 25% damage debuff to poisoned enemies. Sandy's Rogue Winds damages enemies caught in the sandstorm.",
      "**A-Tier Star Powers** are strong but don't redefine the brawler. Gene's Magic Puffs heals nearby allies during the Super pull. Brock's Incendiary is fantastic on open maps, underwhelming on wall-heavy arenas.",
      "**C-Tier Star Powers** look impressive on paper but underdeliver. Mortis' Creepy Harvest heals per soul collected, but Mortis games are too fast and frantic to harvest consistently.",
      "Always look up a brawler's Star Power options before spending Star Points. The wrong Star Power is a wasted unlock that takes weeks to recover from in resources.",
    ],
  },
  {
    id: 5, tag: "Game Mode", date: "Jun 10, 2026", readTime: "7 min", color: "#fb923c",
    title: "Ranked Mode Explained: Divisions, Elo, and Rewards",
    excerpt: "Brawl Stars' ranked system is more nuanced than the trophy road. Everything you need to know about divisions, promotion matches, and what to prioritize.",
    keyPoints: ["Ranked uses a hidden MMR that adjusts faster than visible rank","Promotion matches require 2 wins — losing resets to previous division","Last pick in draft has counter-pick advantage","End-of-season rewards scale dramatically above Diamond III"],
    body: [
      "The Ranked mode operates on a fundamentally different system than trophy road pushing. Understanding how MMR, divisions, and draft picks interact will help you progress more intelligently.",
      "**Division Structure:** Ranked starts at Bronze I and scales through Silver, Gold, Diamond, Mythic, Legendary, and Masters. Each division has three tiers. Moving between divisions requires a promotion match — a best-of-three that can set you back significantly if lost.",
      "**The Hidden MMR:** Your visible rank is a lagging indicator. Brawl Stars maintains a hidden MMR that updates after every game. Even while visually stuck in Gold II, your MMR might be climbing or falling faster than the progress bar shows.",
      "**Draft Phase Strategy:** Watch what the enemy picks first — they're signaling their game plan. Last-pick position is a counter-pick advantage: save your hardest counter for the final selection slot.",
      "**Rewards Worth Playing For:** Diamond III is where rewards start scaling meaningfully. Mythic+ gives exclusive cosmetics and currency that can't be obtained elsewhere.",
    ],
  },
  {
    id: 6, tag: "Brawler", date: "Jun 8, 2026", readTime: "9 min", color: C.gold,
    title: "Leon Mastery Guide — The Invisible Assassin",
    excerpt: "Leon is one of the highest skill-ceiling brawlers in the game. Master his invisibility windows, attack spacing, and counter-play patterns.",
    keyPoints: ["Attack from 3–4 tiles max — blades spread at range","Save Super for disengaging above 600 trophies","Invisiheal Star Power is mandatory","Hard counters: Tara, Bo mines, area-damage brawlers"],
    body: [
      "Leon is deceptively simple to pick up but requires dozens of hours to master. The difference between a good and a great Leon is entirely about timing, distance management, and reading enemy patterns.",
      "**Attack Distance:** His spinning blades spread as they travel. At point-blank range, all four blades hit one target for massive damage. At medium range, only 1–2 blades connect. Close the gap before committing.",
      "**Super Timing — The Big Shift:** Below 400 trophies, use the Super to engage. Above 600 trophies, start using it to disengage. Better players hear the invisibility sound and immediately create distance.",
      "**Star Power — Invisiheal is Mandatory:** Invisiheal regenerates 500 HP per second while invisible. Smoke Trails sounds good but Leon is already among the faster brawlers — the speed bonus rarely converts into additional kills.",
      "**Hard Counters:** Tara's super pulls enemies out of invisibility. Bo's mines are invisible and detonate when Leon runs through them. Any brawler with large area-damage can chip down Leon even without seeing him.",
    ],
  },
  {
    id: 7, tag: "Tips", date: "Jun 5, 2026", readTime: "4 min", color: C.green,
    title: "12 Habits That Every High-Trophy Player Shares",
    excerpt: "After analyzing replays from Legendary-ranked players, we identified 12 consistent behaviors that separate top players from average ones.",
    keyPoints: ["They reload consciously — never fire third ammo wastefully","They check teammate HP before committing","They play around choke points, not just brawler range","They reset after tilt — never queue more than 2 losses in a row"],
    body: [
      "There's a pattern in how top-ranked players approach the game that has nothing to do with reaction speed or mechanical talent. It's habit — repeatable decisions that compound over hundreds of games.",
      "**Habit 1 — They watch ammo.** They never use their last ammo on a retreating enemy. They reload at walls and behind cover. Three cubes at 100% is always the goal before engaging.",
      "**Habit 2 — They check teammate health.** Before pushing, they glance at ally HP bars. A push with a 20% HP ally next to you is a 2v3, not a 3v3.",
      "**Habit 3 — Chokepoint awareness.** Every map has 2–3 natural chokepoints where fights cluster. Top players position to control these points, not just to maximize their own damage range.",
      "**Habit 4 — Objective prioritization.** In Gem Grab, they pass gems when at high count. In Brawl Ball, they pass rather than dribble into 3 defenders. They always ask 'what wins the game?' not 'what gets the kill?'",
      "**Habit 5 — They reset after tilt.** After 2 consecutive losses, they take a 10-minute break. Tilt queuing below your skill level is the single most common cause of major trophy drops.",
    ],
  },
  {
    id: 8, tag: "Strategy", date: "Jun 3, 2026", readTime: "6 min", color: C.violet,
    title: "How to Draft the Perfect 3v3 Composition",
    excerpt: "Team composition in 3v3 modes is often the deciding factor before a single shot is fired.",
    keyPoints: ["Every comp needs a damage dealer, controller, and survivability anchor","Avoid three brawlers with the same engagement range","Double support comps are underrated at higher trophies","Always have one brawler that can pressure or destroy walls"],
    body: [
      "The best individual brawler in the game loses to a well-drafted team composition. Understanding what makes a composition function gives you an advantage before the loading screen ends.",
      "**The Three Roles Every Comp Needs:** A pure damage dealer, a controller to dictate pace and map control, and a survivability anchor (tank or healer) to absorb mistakes and buy time for your win condition.",
      "**Engagement Range Diversity:** The most common composition mistake is drafting three brawlers with the same optimal range. Mix ranges so the enemy can't counter your entire composition with one map adaptation.",
      "**Double Support Comps:** Sandy + Poco + damage dealer is a legitimate meta composition. Sustained healing from two support supers can outlast most dive compositions.",
      "**Wall Control:** At least one brawler should be able to create or destroy walls. This is especially critical in Gem Grab where map control decides gem availability.",
    ],
  },
  {
    id: 9, tag: "Meta", date: "May 25, 2026", readTime: "6 min", color: C.violet,
    title: "Hypercharge Tier List: Best First Hypercharges to Unlock",
    excerpt: "Hypercharges are the most powerful upgrades in the game. The order you unlock them matters enormously.",
    keyPoints: ["Bull's Hypercharge gives 25% speed boost + damage in Heist","Leon's Hypercharge extends invisibility by 2 full seconds","Never buy Hypercharge for a brawler below 700 trophies","Maisie's Hypercharge creates near-instant Super cycle"],
    body: [
      "Hypercharges were introduced as a late-game progression system, and the order you unlock them has long-term consequences. Unlike Star Powers, Hypercharges require substantial investment — pick wrong and you've wasted months of resources.",
      "**What Hypercharges Do:** Every Hypercharge boosts the brawler's Super with additional effects and typically adds a temporary stat modifier while the Super is active.",
      "**S-Tier First Picks:** Maisie's Hypercharge is the consensus best-in-slot — it massively reduces Super charge time. Leon's Hypercharge extends invisibility by 2 full seconds, which changes every engagement calculation.",
      "**Heist-Specific Priority:** Bull's Hypercharge gives a 25% damage buff AND movement speed increase. In Heist attack, this translates directly into safe cracking damage that almost no defense can withstand.",
      "**What to Avoid First:** Never buy a Hypercharge for a brawler you're not actively pushing. The Hypercharge only pays off if you're using that brawler hundreds of times.",
    ],
  },
];

const TAG_COLORS: Record<string, string> = {
  "Tier List": C.gold,
  "Strategy":  C.violet,
  "Beginner":  C.cyan,
  "Meta":      C.violet,
  "Game Mode": "#fb923c",
  "Brawler":   C.gold,
  "Tips":      C.green,
};

const TIPS = [
  { num: "01", title: "Watch the mini-map", body: "Most damage taken in Bronze/Silver is avoidable. Check the edges of your screen every 3 seconds to spot flanking enemies." },
  { num: "02", title: "Charge Super before engaging", body: "Walk into any fight at full Super charge. A super ready at fight start is worth roughly 20% extra damage output." },
  { num: "03", title: "Respect ammo management", body: "Don't waste your last bullet on a wall. Three ammo cubes at 100% beats two at 33% every time." },
  { num: "04", title: "Pick maps, not just brawlers", body: "Piper on an open map dominates. Piper in a close-range tunnel loses every duel. Map reading is the fastest free improvement." },
  { num: "05", title: "Push one brawler deep first", body: "A brawler at 750 trophies gives better rewards than four at 200. Depth beats breadth in early-game progression." },
  { num: "06", title: "Reset after 2 losses in a row", body: "Tilt queuing below your skill level is the single most common cause of major trophy drops. Take a 10-minute break." },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function StarRating({ value, max = 5, color = C.gold }: { value: number; max?: number; color?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star key={i} size={13} fill={i < value ? color : "transparent"} style={{ color: i < value ? color : C.dim }} strokeWidth={1.5} />
      ))}
    </span>
  );
}

function TagBadge({ tag }: { tag: string }) {
  const color = TAG_COLORS[tag] ?? C.muted;
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide" style={{ background: color + "22", color, border: `1px solid ${color}44` }}>
      <Tag size={10} />{tag}
    </span>
  );
}

function DiffBadge({ level }: { level: string }) {
  const map: Record<string, string> = { Beginner: C.green, Intermediate: C.gold, Advanced: C.red };
  const color = map[level] ?? C.muted;
  return <span className="text-xs font-bold uppercase tracking-widest px-2 py-0.5 rounded" style={{ color, background: color + "1a" }}>{level}</span>;
}

// ─── ARTICLE MODAL ────────────────────────────────────────────────────────────

function ArticleModal({ article, onClose }: { article: Article; onClose: () => void }) {
  const color = article.color;
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", k); };
  }, [onClose]);

  const render = (text: string) =>
    text.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
      p.startsWith("**") && p.endsWith("**")
        ? <strong key={i} style={{ color, fontWeight: 800 }}>{p.slice(2, -2)}</strong>
        : <span key={i}>{p}</span>
    );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.88)", backdropFilter: "blur(10px)" }} onClick={onClose}>
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl" style={{ background: C.surface, border: `1px solid ${color}44`, boxShadow: `0 0 60px ${color}22` }} onClick={e => e.stopPropagation()}>
        {article.image && (
          <div className="relative h-48 overflow-hidden rounded-t-3xl" style={{ background: C.raised }}>
            <img src={article.image} alt={article.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(14,18,40,0.96) 0%, transparent 55%)" }} />
          </div>
        )}
        <div className="p-6 md:p-8">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <TagBadge tag={article.tag} />
                <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}><Clock size={11} /> {article.readTime}</span>
              </div>
              <h2 className="text-2xl font-black leading-snug" style={{ fontFamily: "Russo One, sans-serif", color: C.text }}>{article.title}</h2>
            </div>
            <button onClick={onClose} className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10 flex-shrink-0" style={{ color: C.dim }}><X size={18} /></button>
          </div>
          <div className="rounded-2xl p-4 mb-6" style={{ background: color + "10", border: `1px solid ${color}33` }}>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color, fontFamily: "Nunito, sans-serif" }}>Key Takeaways</p>
            <ul className="space-y-2">
              {article.keyPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2 text-sm" style={{ color: C.muted, fontFamily: "Nunito, sans-serif" }}>
                  <CheckCircle size={14} className="flex-shrink-0 mt-0.5" style={{ color }} />{pt}
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-4">
            {article.body.map((para, i) => (
              <p key={i} className="text-sm leading-relaxed" style={{ color: C.muted, fontFamily: "Nunito, sans-serif" }}>{render(para)}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── NAV ──────────────────────────────────────────────────────────────────────

function Nav({ onNav }: { onNav: (s: string) => void }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 transition-all" style={{ background: scrolled ? "rgba(7,9,26,0.97)" : "rgba(7,9,26,0.7)", backdropFilter: "blur(14px)", borderBottom: `1px solid ${scrolled ? "rgba(255,255,255,0.07)" : "transparent"}` }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: C.gold, boxShadow: `0 0 14px ${C.gold}66` }}>
            <Swords size={17} color={C.bg} strokeWidth={2.5} />
          </div>
          <span style={{ fontFamily: "Russo One, sans-serif", fontSize: 19, color: C.text, letterSpacing: "-0.01em" }}>
            BRAWL<span style={{ color: C.gold }}>WIKI</span>
          </span>
        </button>
        <div className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map(l => (
            <button key={l.label} onClick={() => onNav(l.section)} className="text-sm font-bold transition-colors hover:text-white" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>
              {l.label}
            </button>
          ))}
          <button className="px-4 py-2 rounded-xl text-sm font-extrabold transition-all hover:brightness-110 active:scale-95" style={{ background: C.gold, color: C.bg, fontFamily: "Nunito, sans-serif", boxShadow: `0 0 18px ${C.gold}44` }}>
            Join Discord
          </button>
        </div>
        <button className="md:hidden" style={{ color: C.text }} onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t px-4 py-4 flex flex-col gap-3" style={{ background: C.bg, borderColor: "rgba(255,255,255,0.07)" }}>
          {NAV_LINKS.map(l => (
            <button key={l.label} onClick={() => { onNav(l.section); setOpen(false); }} className="text-left text-sm font-bold py-2" style={{ color: C.text, fontFamily: "Nunito, sans-serif" }}>
              {l.label}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}

// ─── HERO ─────────────────────────────────────────────────────────────────────

function Hero({ onNav, onOpenArticle }: { onNav: (s: string) => void; onOpenArticle: (a: Article) => void }) {
  return (
    <section className="relative pt-24 pb-20 px-4 sm:px-6 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/3 w-[500px] h-[500px] rounded-full opacity-20 blur-[100px]" style={{ background: C.violet }} />
        <div className="absolute top-10 right-1/4 w-72 h-72 rounded-full opacity-18 blur-[80px]" style={{ background: C.gold }} />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full opacity-12 blur-[80px]" style={{ background: C.cyan }} />
      </div>
      <div className="relative max-w-7xl mx-auto">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-6" style={{ color: C.gold, background: C.gold + "12", border: `1px solid ${C.gold}33` }}>
            <Zap size={12} /> Season 29 · Updated Jun 2026
          </div>
          <h1 className="text-5xl sm:text-7xl font-black leading-none tracking-tight mb-6" style={{ fontFamily: "Russo One, sans-serif", color: C.text }}>
            THE ULTIMATE<br />
            <span style={{ color: C.gold, textShadow: `0 0 40px ${C.gold}55` }}>BRAWL STARS</span><br />
            KNOWLEDGE BASE
          </h1>
          <p className="text-lg sm:text-xl leading-relaxed max-w-xl mb-8" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>
            In-depth guides, tier lists, strategy breakdowns, and brawler deep-dives — everything you need to dominate ranked and climb the ladder.
          </p>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => onNav("guides")} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-extrabold text-sm transition-all hover:brightness-110 active:scale-95" style={{ background: C.gold, color: C.bg, fontFamily: "Nunito, sans-serif", boxShadow: `0 0 28px ${C.gold}44` }}>
              Browse Guides <ArrowRight size={16} />
            </button>
            <button onClick={() => onOpenArticle(FEATURED_ARTICLES[0])} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-extrabold text-sm transition-all hover:text-white" style={{ border: `1px solid ${C.border}`, color: C.muted, fontFamily: "Nunito, sans-serif" }}>
              Brawler Tier List
            </button>
            <button onClick={() => onNav("tierlist")} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-extrabold text-sm transition-all hover:text-white" style={{ border: `1px solid ${C.violet}55`, color: C.violet, fontFamily: "Nunito, sans-serif" }}>
              Meta Picks
            </button>
          </div>
        </div>
        <div className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Brawlers Covered", value: "103", color: C.gold },
            { label: "Game Modes",       value: "15",   color: C.cyan },
            { label: "Articles",         value: "200+", color: C.violet },
            { label: "Tips & Tricks",    value: "500+", color: C.green },
          ].map(s => (
            <div key={s.label} className="rounded-2xl border p-4" style={{ background: C.surface, border: C.border }}>
              <div className="text-3xl font-black mb-1" style={{ fontFamily: "Russo One, sans-serif", color: s.color, textShadow: `0 0 18px ${s.color}55` }}>{s.value}</div>
              <div className="text-xs font-bold uppercase tracking-wide" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── FEATURED GUIDES ──────────────────────────────────────────────────────────

function FeaturedArticles({ sectionRef, onOpen }: { sectionRef: React.RefObject<HTMLElement>; onOpen: (a: Article) => void }) {
  return (
    <section ref={sectionRef} id="guides" className="py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: C.gold, fontFamily: "Nunito, sans-serif" }}>Featured</p>
        <h2 className="text-3xl font-black mb-10" style={{ fontFamily: "Russo One, sans-serif", color: C.text }}>Top Guides This Season</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {FEATURED_ARTICLES.map(a => (
            <article key={a.id} onClick={() => onOpen(a)}
              className="group rounded-2xl overflow-hidden cursor-pointer transition-all hover:-translate-y-1.5"
              style={{ background: C.surface, border: C.border }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = a.color + "55"; e.currentTarget.style.boxShadow = `0 8px 30px ${a.color}18`; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.boxShadow = "none"; }}>
              <div className="relative overflow-hidden" style={{ height: 190, background: C.raised }}>
                <img src={a.image} alt={a.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(7,9,26,0.88) 0%, transparent 55%)" }} />
                <div className="absolute bottom-3 left-3"><TagBadge tag={a.tag} /></div>
                <div className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: a.color }}>
                  <BookOpen size={14} color={C.bg} />
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-black text-base leading-snug mb-2" style={{ fontFamily: "Russo One, sans-serif", color: C.text }}>{a.title}</h3>
                <p className="text-sm leading-relaxed mb-4" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>{a.excerpt}</p>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}><Clock size={12} /> {a.readTime}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold" style={{ color: a.color, fontFamily: "Nunito, sans-serif" }}>Read guide <ArrowRight size={12} /></span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── BRAWLER CLASSES ──────────────────────────────────────────────────────────

function BrawlerClasses({ sectionRef }: { sectionRef: React.RefObject<HTMLElement> }) {
  const [active, setActive] = useState(0);
  const cls = BRAWLER_CLASSES[active];
  const Icon = cls.icon;
  return (
    <section ref={sectionRef} id="brawlers" className="py-16 px-4 sm:px-6" style={{ background: "#080b1e" }}>
      <div className="max-w-7xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: C.violet, fontFamily: "Nunito, sans-serif" }}>Brawler Classes</p>
        <h2 className="text-3xl font-black mb-2" style={{ fontFamily: "Russo One, sans-serif", color: C.text }}>Know Your Role</h2>
        <p className="text-sm mb-10" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>103 brawlers across 7 classes — click a class to see every brawler in it.</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mb-8">
          {BRAWLER_CLASSES.map((c, i) => {
            const BtnIcon = c.icon;
            const on = active === i;
            return (
              <button key={c.name} onClick={() => setActive(i)}
                className="flex flex-col items-center gap-1.5 px-2 py-3 rounded-2xl transition-all hover:-translate-y-0.5"
                style={{ border: `1px solid ${on ? c.color : "rgba(255,255,255,0.07)"}`, background: on ? c.color + "16" : C.surface, boxShadow: on ? `0 0 18px ${c.color}28` : "none" }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: on ? c.color + "28" : "rgba(255,255,255,0.05)" }}>
                  <BtnIcon size={18} style={{ color: on ? c.color : C.dim }} />
                </div>
                <span className="text-xs font-bold text-center leading-tight" style={{ color: on ? c.color : C.dim, fontFamily: "Nunito, sans-serif" }}>{c.name}</span>
                <span className="text-xs font-black" style={{ color: on ? c.color + "aa" : C.raised, fontFamily: "Orbitron, monospace", fontSize: 9 }}>{c.count}</span>
              </button>
            );
          })}
        </div>
        <div className="rounded-3xl p-6 md:p-8 transition-all" style={{ border: `1px solid ${cls.color}44`, background: `linear-gradient(135deg, ${cls.color}08 0%, ${C.surface} 60%)`, boxShadow: `0 0 40px ${cls.color}14` }}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: cls.color + "22", boxShadow: `0 0 18px ${cls.color}33` }}>
              <Icon size={28} style={{ color: cls.color }} />
            </div>
            <div>
              <h3 className="text-2xl font-black" style={{ fontFamily: "Russo One, sans-serif", color: cls.color }}>{cls.name}</h3>
              <span className="text-xs font-bold" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>{cls.count} brawlers in this class</span>
            </div>
          </div>
          <p className="text-sm leading-relaxed mb-6" style={{ color: C.muted, fontFamily: "Nunito, sans-serif", maxWidth: 680 }}>{cls.desc}</p>
          <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>All {cls.name}</p>
          <div className="flex flex-wrap gap-2">
            {cls.brawlers.filter(Boolean).map(name => (
              <span key={name} className="px-3 py-1.5 rounded-xl text-sm font-bold cursor-default hover:brightness-125 transition-all" style={{ background: cls.color + "16", color: cls.color, border: `1px solid ${cls.color}30`, fontFamily: "Nunito, sans-serif" }}>
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── GAME MODES ───────────────────────────────────────────────────────────────

function GameModes({ sectionRef }: { sectionRef: React.RefObject<HTMLElement> }) {
  const [active, setActive] = useState(0);
  const mode = GAME_MODES[active];
  const ModeIcon = mode.icon;
  return (
    <section ref={sectionRef} id="gamemodes" className="py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: C.cyan, fontFamily: "Nunito, sans-serif" }}>Game Modes</p>
        <h2 className="text-3xl font-black mb-10" style={{ fontFamily: "Russo One, sans-serif", color: C.text }}>Master Every Arena</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
          {GAME_MODES.map((m, i) => {
            const MIcon = m.icon;
            const on = active === i;
            return (
              <button key={m.name} onClick={() => setActive(i)}
                className="rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5"
                style={{ border: `1px solid ${on ? m.color : "rgba(255,255,255,0.07)"}`, background: on ? m.color + "14" : C.surface, boxShadow: on ? `0 0 18px ${m.color}28` : "none" }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-2" style={{ background: m.color + "22" }}>
                  <MIcon size={18} style={{ color: m.color }} />
                </div>
                <div className="font-black text-xs mb-1.5" style={{ fontFamily: "Russo One, sans-serif", color: on ? m.color : C.text }}>{m.name}</div>
                <DiffBadge level={m.difficulty} />
              </button>
            );
          })}
        </div>
        <div className="rounded-3xl p-6 md:p-8 transition-all" style={{ border: `1px solid ${mode.color}44`, background: `linear-gradient(135deg, ${mode.color}0a 0%, ${C.surface} 60%)`, boxShadow: `0 0 40px ${mode.color}14` }}>
          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: mode.color + "22", boxShadow: `0 0 16px ${mode.color}33` }}>
                  <ModeIcon size={22} style={{ color: mode.color }} />
                </div>
                <div>
                  <h3 className="text-2xl font-black" style={{ fontFamily: "Russo One, sans-serif", color: mode.color }}>{mode.name}</h3>
                  <DiffBadge level={mode.difficulty} />
                </div>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: C.muted, fontFamily: "Nunito, sans-serif" }}>{mode.fullDesc}</p>
            </div>
            <div className="flex-shrink-0 md:w-60">
              <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>Pro Tips</p>
              <ul className="space-y-2">
                {mode.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm" style={{ color: C.muted, fontFamily: "Nunito, sans-serif" }}>
                    <span className="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-black mt-0.5" style={{ background: mode.color + "22", color: mode.color }}>{i + 1}</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── META TIER LIST ───────────────────────────────────────────────────────────

function TierList({ sectionRef }: { sectionRef: React.RefObject<HTMLElement> }) {
  const [activeMode, setActiveMode] = useState<ModeKey | "overall">("overall");
  const [filter, setFilter] = useState<number | null>(null);

  const sorted = [...META_BRAWLERS].sort((a, b) => {
    const va = activeMode === "overall" ? a.overall : a.modes[activeMode as ModeKey];
    const vb = activeMode === "overall" ? b.overall : b.modes[activeMode as ModeKey];
    return vb - va;
  });

  const displayed = filter ? sorted.filter(b => {
    const v = activeMode === "overall" ? b.overall : b.modes[activeMode as ModeKey];
    return v === filter;
  }) : sorted;

  const starColor = (v: number) => v >= 5 ? C.gold : v >= 4 ? C.green : v >= 3 ? C.cyan : v >= 2 ? C.muted : C.dim;

  return (
    <section ref={sectionRef} id="tierlist" className="py-16 px-4 sm:px-6" style={{ background: "#080b1e" }}>
      <div className="max-w-7xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: C.gold, fontFamily: "Nunito, sans-serif" }}>Meta Picks</p>
        <h2 className="text-3xl font-black mb-2" style={{ fontFamily: "Russo One, sans-serif", color: C.text }}>Brawler Tier List by Mode</h2>
        <p className="text-sm mb-8" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>
          Star ratings from <StarRating value={1} /> weak to <StarRating value={5} /> dominant. Select a mode to reorder.
        </p>

        {/* Mode filter */}
        <div className="flex flex-wrap gap-2 mb-4">
          <button onClick={() => setActiveMode("overall")}
            className="px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wide transition-all"
            style={{ background: activeMode === "overall" ? C.gold : C.surface, color: activeMode === "overall" ? C.bg : C.muted, border: `1px solid ${activeMode === "overall" ? C.gold : "rgba(255,255,255,0.07)"}`, fontFamily: "Nunito, sans-serif" }}>
            Overall
          </button>
          {MODE_KEYS.map(mk => (
            <button key={mk} onClick={() => setActiveMode(mk)}
              className="px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wide transition-all"
              style={{ background: activeMode === mk ? MODE_COLORS[mk] : C.surface, color: activeMode === mk ? "#fff" : C.muted, border: `1px solid ${activeMode === mk ? MODE_COLORS[mk] : "rgba(255,255,255,0.07)"}`, fontFamily: "Nunito, sans-serif" }}>
              {MODE_LABELS[mk]}
            </button>
          ))}
        </div>

        {/* Star filter */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <span className="text-xs font-bold uppercase tracking-widest" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>Filter:</span>
          {[5, 4, 3, 2, 1].map(n => (
            <button key={n} onClick={() => setFilter(filter === n ? null : n)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
              style={{ background: filter === n ? starColor(n) + "22" : C.surface, color: filter === n ? starColor(n) : C.dim, border: `1px solid ${filter === n ? starColor(n) + "66" : "rgba(255,255,255,0.07)"}`, fontFamily: "Nunito, sans-serif" }}>
              <StarRating value={n} max={n} color={starColor(n)} /> {n === 5 ? "Dominant" : n === 4 ? "Strong" : n === 3 ? "Solid" : n === 2 ? "Niche" : "Weak"}
            </button>
          ))}
          {filter && <button onClick={() => setFilter(null)} className="text-xs font-bold px-2 py-1 rounded-lg" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>Clear</button>}
        </div>

        {/* Table */}
        <div className="rounded-2xl overflow-hidden" style={{ border: C.border }}>
          {/* Header */}
          <div className="grid items-center px-4 py-3 text-xs font-bold uppercase tracking-widest" style={{ background: C.raised, color: C.dim, fontFamily: "Nunito, sans-serif", gridTemplateColumns: "1fr 100px 80px 80px 80px 80px 80px 80px" }}>
            <span>Brawler</span>
            <span className="text-center">Class</span>
            {(activeMode === "overall" ? ["Overall", ...MODE_KEYS] : [activeMode]).map((m) => (
              <span key={m} className="text-center" style={{ color: m === activeMode || (activeMode === "overall" && m === "Overall") ? C.gold : C.dim }}>
                {m === "Overall" ? "Overall" : MODE_LABELS[m as ModeKey].split(" ")[0]}
              </span>
            ))}
          </div>
          {/* Rows */}
          <div>
            {displayed.map((b, idx) => {
              const ov = b.overall;
              const sc = starColor(ov);
              return (
                <div key={b.name}
                  className="grid items-center px-4 py-3 border-t transition-colors hover:bg-white/[0.02] group"
                  style={{ borderColor: "rgba(255,255,255,0.05)", gridTemplateColumns: "1fr 100px 80px 80px 80px 80px 80px 80px", background: idx % 2 === 0 ? C.surface : C.bg }}>
                  {/* Name + note */}
                  <div>
                    <div className="font-black text-sm mb-0.5" style={{ fontFamily: "Russo One, sans-serif", color: C.text }}>{b.name}</div>
                    <div className="text-xs leading-tight hidden group-hover:block" style={{ color: C.dim, fontFamily: "Nunito, sans-serif", maxWidth: 320 }}>{b.note}</div>
                    <div className="text-xs leading-tight group-hover:hidden" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>{b.note.slice(0, 55)}…</div>
                  </div>
                  {/* Class */}
                  <div className="text-center">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-lg" style={{ color: sc, background: sc + "18", fontFamily: "Nunito, sans-serif" }}>{b.class}</span>
                  </div>
                  {/* Scores */}
                  {activeMode === "overall" ? (
                    <>
                      <div className="flex justify-center"><StarRating value={b.overall} color={starColor(b.overall)} /></div>
                      {MODE_KEYS.map(mk => (
                        <div key={mk} className="flex justify-center"><StarRating value={b.modes[mk]} color={starColor(b.modes[mk])} /></div>
                      ))}
                    </>
                  ) : (
                    <>
                      <div className="flex justify-center"><StarRating value={b.overall} color={starColor(b.overall)} /></div>
                      <div className="flex justify-center"><StarRating value={b.modes[activeMode as ModeKey]} color={starColor(b.modes[activeMode as ModeKey])} /></div>
                      <div className="col-span-4" />
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <p className="text-xs mt-4" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>Hover a row to read the full note. Ratings reflect Season 29 meta — updated after each balance patch.</p>
      </div>
    </section>
  );
}

// ─── TIPS ─────────────────────────────────────────────────────────────────────

function TipsSection({ sectionRef }: { sectionRef: React.RefObject<HTMLElement> }) {
  return (
    <section ref={sectionRef} id="tips" className="py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: C.green, fontFamily: "Nunito, sans-serif" }}>Universal Tips</p>
        <h2 className="text-3xl font-black mb-10" style={{ fontFamily: "Russo One, sans-serif", color: C.text }}>Habits That Win Games</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {TIPS.map(tip => (
            <div key={tip.num} className="rounded-2xl border p-6 hover:border-white/15 transition-all hover:-translate-y-0.5" style={{ background: C.surface, border: C.border }}>
              <div className="text-5xl font-black mb-3 leading-none" style={{ fontFamily: "Orbitron, monospace", color: C.gold + "1a" }}>{tip.num}</div>
              <h3 className="font-black text-base mb-2" style={{ fontFamily: "Russo One, sans-serif", color: C.text }}>{tip.title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>{tip.body}</p>
            </div>
          ))}
        </div>

        {/* All articles grid */}
        <p className="text-xs font-bold uppercase tracking-widest mt-16 mb-2" style={{ color: C.cyan, fontFamily: "Nunito, sans-serif" }}>All Articles</p>
        <h2 className="text-3xl font-black mb-8" style={{ fontFamily: "Russo One, sans-serif", color: C.text }}>Latest Guides & Analysis</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {ALL_ARTICLES.map(a => (
            <AllArticleRow key={a.id} article={a} />
          ))}
        </div>
      </div>
    </section>
  );
}

function AllArticleRow({ article: a }: { article: Article }) {
  const [open, setOpen] = useState(false);
  const color = TAG_COLORS[a.tag] ?? C.muted;
  const render = (text: string) =>
    text.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
      p.startsWith("**") && p.endsWith("**")
        ? <strong key={i} style={{ color, fontWeight: 800 }}>{p.slice(2, -2)}</strong>
        : <span key={i}>{p}</span>
    );

  return (
    <div className="rounded-2xl border overflow-hidden transition-all" style={{ background: C.surface, border: open ? `1px solid ${color}44` : C.border }}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-start gap-4 p-5 text-left transition-colors hover:bg-white/[0.02]">
        <div className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center mt-0.5" style={{ background: color + "18" }}>
          <BookOpen size={16} style={{ color }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <TagBadge tag={a.tag} />
            <span className="text-xs" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>{a.date}</span>
          </div>
          <h3 className="font-black text-sm leading-snug" style={{ fontFamily: "Russo One, sans-serif", color: C.text }}>{a.title}</h3>
        </div>
        <ChevronDown size={18} className="flex-shrink-0 mt-1 transition-transform" style={{ color: C.dim, transform: open ? "rotate(180deg)" : "rotate(0deg)" }} />
      </button>
      {open && (
        <div className="px-5 pb-5 border-t" style={{ borderColor: `${color}22` }}>
          <div className="rounded-xl p-4 mb-4 mt-4" style={{ background: color + "0e", border: `1px solid ${color}22` }}>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color, fontFamily: "Nunito, sans-serif" }}>Key Takeaways</p>
            <ul className="space-y-1.5">
              {a.keyPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2 text-xs" style={{ color: C.muted, fontFamily: "Nunito, sans-serif" }}>
                  <CheckCircle size={12} className="flex-shrink-0 mt-0.5" style={{ color }} />{pt}
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-3">
            {a.body.map((para, i) => (
              <p key={i} className="text-sm leading-relaxed" style={{ color: C.muted, fontFamily: "Nunito, sans-serif" }}>{render(para)}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────

function Footer({ onNav }: { onNav: (s: string) => void }) {
  return (
    <footer className="border-t py-12 px-4 sm:px-6" style={{ background: C.bg, borderColor: C.border }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid sm:grid-cols-3 gap-8 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: C.gold }}>
                <Swords size={14} color={C.bg} strokeWidth={2.5} />
              </div>
              <span style={{ fontFamily: "Russo One, sans-serif", fontSize: 17, color: C.text }}>BRAWL<span style={{ color: C.gold }}>WIKI</span></span>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>Fan-made. Not affiliated with Supercell. All Brawl Stars content belongs to Supercell Oy.</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: C.muted, fontFamily: "Nunito, sans-serif" }}>Sections</p>
            <ul className="space-y-2">
              {NAV_LINKS.map(l => (
                <li key={l.label}><button onClick={() => onNav(l.section)} className="text-sm hover:text-white transition-colors text-left" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>{l.label}</button></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: C.muted, fontFamily: "Nunito, sans-serif" }}>Top Picks This Season</p>
            <ul className="space-y-2">
              {META_BRAWLERS.filter(b => b.overall === 5).map(b => (
                <li key={b.name} className="flex items-center gap-2">
                  <StarRating value={5} color={C.gold} />
                  <span className="text-sm" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>{b.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t pt-6 flex flex-col sm:flex-row items-center justify-between gap-3" style={{ borderColor: C.border }}>
          <p className="text-xs" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>© 2026 BrawlWiki. Fan-made resource.</p>
          <p className="text-xs" style={{ color: C.dim, fontFamily: "Nunito, sans-serif" }}>Brawl Stars™ is a trademark of Supercell Oy.</p>
        </div>
      </div>
    </footer>
  );
}

// ─── ROOT ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [openArticle, setOpenArticle] = useState<Article | null>(null);

  const guidesRef    = useRef<HTMLElement>(null!);
  const brawlersRef  = useRef<HTMLElement>(null!);
  const gameModesRef = useRef<HTMLElement>(null!);
  const tierlistRef  = useRef<HTMLElement>(null!);
  const tipsRef      = useRef<HTMLElement>(null!);

  const map: Record<string, React.RefObject<HTMLElement>> = {
    guides: guidesRef, brawlers: brawlersRef, gamemodes: gameModesRef,
    tierlist: tierlistRef, tips: tipsRef,
  };

  const scrollTo = (section: string) => {
    const ref = map[section];
    if (ref?.current) window.scrollTo({ top: ref.current.getBoundingClientRect().top + window.scrollY - 72, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen" style={{ background: C.bg, color: C.text, fontFamily: "Nunito, sans-serif" }}>
      <Nav onNav={scrollTo} />
      <main>
        <Hero onNav={scrollTo} onOpenArticle={setOpenArticle} />
        <FeaturedArticles sectionRef={guidesRef} onOpen={setOpenArticle} />
        <BrawlerClasses sectionRef={brawlersRef} />
        <GameModes sectionRef={gameModesRef} />
        <TierList sectionRef={tierlistRef} />
        <TipsSection sectionRef={tipsRef} />
      </main>
      <Footer onNav={scrollTo} />
      {openArticle && <ArticleModal article={openArticle} onClose={() => setOpenArticle(null)} />}
    </div>
  );
}
