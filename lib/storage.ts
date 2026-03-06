import AsyncStorage from "@react-native-async-storage/async-storage";

export interface LoveNote {
  id: string;
  content: string;
  author: "brajan" | "angel";
  createdAt: string;
  hearts: number;
}

export interface Memory {
  id: string;
  title: string;
  description: string;
  date: string;
  createdAt: string;
  emoji: string;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  category: "daily" | "weekly" | "special";
}

export interface QuestCompletion {
  questId: string;
  completedAt: string;
  category: "daily" | "weekly" | "special";
}

export interface CoupleData {
  startDate: string;
  totalXP: number;
  questCompletions: QuestCompletion[];
}

const KEYS = {
  NOTES: "couple_notes",
  MEMORIES: "couple_memories",
  COUPLE_DATA: "couple_data",
};

const DEFAULT_START_DATE = "2025-11-04";

export const DEFAULT_QUESTS: Quest[] = [
  {
    id: "d1",
    title: "Morning Message",
    description: "Send a good morning message to your partner",
    xpReward: 50,
    category: "daily",
  },
  {
    id: "d2",
    title: "Compliment Time",
    description: "Give your partner 3 genuine compliments today",
    xpReward: 75,
    category: "daily",
  },
  {
    id: "d3",
    title: "Memory Keeper",
    description: "Add a new memory to your jar today",
    xpReward: 100,
    category: "daily",
  },
  {
    id: "d4",
    title: "Love Check-In",
    description: "Ask your partner how their day really went",
    xpReward: 60,
    category: "daily",
  },
  {
    id: "d5",
    title: "Sweet Note",
    description: "Write a love note for your partner today",
    xpReward: 80,
    category: "daily",
  },
  {
    id: "w1",
    title: "Cook Together",
    description: "Cook a full meal together from scratch this week",
    xpReward: 200,
    category: "weekly",
  },
  {
    id: "w2",
    title: "Date Night",
    description: "Plan and go on a proper date night this week",
    xpReward: 300,
    category: "weekly",
  },
  {
    id: "w3",
    title: "Phone-Free Evening",
    description: "Spend one evening with no phones — just each other",
    xpReward: 250,
    category: "weekly",
  },
  {
    id: "w4",
    title: "Try Something New",
    description: "Do an activity together you've never done before",
    xpReward: 275,
    category: "weekly",
  },
  {
    id: "w5",
    title: "Stargazing Night",
    description: "Spend an evening outside watching the stars together",
    xpReward: 225,
    category: "weekly",
  },
  {
    id: "w6",
    title: "Love Letter",
    description: "Write each other a handwritten love letter",
    xpReward: 200,
    category: "weekly",
  },
  {
    id: "s1",
    title: "Travel Together",
    description: "Visit a new country or city you've never been to as a couple",
    xpReward: 1500,
    category: "special",
  },
  {
    id: "s2",
    title: "Time Capsule",
    description: "Write letters to each other to open in exactly one year",
    xpReward: 800,
    category: "special",
  },
  {
    id: "s3",
    title: "Matching Forever",
    description: "Get something matching — jewellery, tattoos, or a keepsake",
    xpReward: 1200,
    category: "special",
  },
  {
    id: "s4",
    title: "Sunrise Watchers",
    description: "Wake up early and watch the sunrise together",
    xpReward: 600,
    category: "special",
  },
  {
    id: "s5",
    title: "Learn to Dance",
    description: "Take a dance class or learn a dance routine together",
    xpReward: 700,
    category: "special",
  },
  {
    id: "s6",
    title: "Recreate Day One",
    description: "Recreate your very first date — same place, same energy",
    xpReward: 1000,
    category: "special",
  },
  {
    id: "s7",
    title: "Road Trip",
    description: "Take a spontaneous road trip with no plan — just go",
    xpReward: 900,
    category: "special",
  },
  {
    id: "s8",
    title: "The Love Story",
    description: "Write out your entire love story together and keep it forever",
    xpReward: 750,
    category: "special",
  },
  {
    id: "s9",
    title: "100-Song Playlist",
    description: "Build a shared playlist of 100 songs that mean something to you both",
    xpReward: 500,
    category: "special",
  },
  {
    id: "s10",
    title: "Cook a 3-Course Dinner",
    description: "Make a full restaurant-style 3-course dinner at home, just for two",
    xpReward: 650,
    category: "special",
  },
];

function getTodayKey(): string {
  return new Date().toISOString().split("T")[0];
}

function getWeekStartKey(): string {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d);
  monday.setDate(diff);
  return monday.toISOString().split("T")[0];
}

export function isQuestCompleted(
  questId: string,
  category: Quest["category"],
  completions: QuestCompletion[]
): boolean {
  const relevant = completions.filter((c) => c.questId === questId);
  if (relevant.length === 0) return false;

  if (category === "special") return true;

  if (category === "daily") {
    const today = getTodayKey();
    return relevant.some((c) => c.completedAt.startsWith(today));
  }

  if (category === "weekly") {
    const weekStart = new Date(getWeekStartKey());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);
    return relevant.some((c) => {
      const d = new Date(c.completedAt);
      return d >= weekStart && d < weekEnd;
    });
  }

  return false;
}

export function getTimeUntilReset(category: "daily" | "weekly"): string {
  const now = new Date();

  if (category === "daily") {
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    const ms = tomorrow.getTime() - now.getTime();
    const h = Math.floor(ms / (1000 * 60 * 60));
    const m = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return `${h}h ${m}m`;
  }

  const day = now.getDay();
  const daysUntilMonday = day === 0 ? 1 : 8 - day;
  const nextMonday = new Date(now);
  nextMonday.setDate(now.getDate() + daysUntilMonday);
  nextMonday.setHours(0, 0, 0, 0);
  const ms = nextMonday.getTime() - now.getTime();
  const d = Math.floor(ms / (1000 * 60 * 60 * 24));
  const h = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  return `${d}d ${h}h`;
}

export function countActiveCompletions(completions: QuestCompletion[]): number {
  const today = getTodayKey();
  const weekStart = new Date(getWeekStartKey());
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const dailyDone = new Set(
    completions
      .filter((c) => c.category === "daily" && c.completedAt.startsWith(today))
      .map((c) => c.questId)
  ).size;

  const weeklyDone = new Set(
    completions
      .filter((c) => {
        if (c.category !== "weekly") return false;
        const d = new Date(c.completedAt);
        return d >= weekStart && d < weekEnd;
      })
      .map((c) => c.questId)
  ).size;

  const specialDone = new Set(
    completions.filter((c) => c.category === "special").map((c) => c.questId)
  ).size;

  return dailyDone + weeklyDone + specialDone;
}

export async function getNotes(): Promise<LoveNote[]> {
  const raw = await AsyncStorage.getItem(KEYS.NOTES);
  return raw ? JSON.parse(raw) : [];
}

export async function saveNote(note: LoveNote): Promise<void> {
  const notes = await getNotes();
  notes.unshift(note);
  await AsyncStorage.setItem(KEYS.NOTES, JSON.stringify(notes));
}

export async function deleteNote(id: string): Promise<void> {
  const notes = await getNotes();
  await AsyncStorage.setItem(
    KEYS.NOTES,
    JSON.stringify(notes.filter((n) => n.id !== id))
  );
}

export async function heartNote(id: string): Promise<void> {
  const notes = await getNotes();
  const updated = notes.map((n) =>
    n.id === id ? { ...n, hearts: n.hearts + 1 } : n
  );
  await AsyncStorage.setItem(KEYS.NOTES, JSON.stringify(updated));
}

export async function getMemories(): Promise<Memory[]> {
  const raw = await AsyncStorage.getItem(KEYS.MEMORIES);
  return raw ? JSON.parse(raw) : [];
}

export async function saveMemory(memory: Memory): Promise<void> {
  const memories = await getMemories();
  memories.unshift(memory);
  await AsyncStorage.setItem(KEYS.MEMORIES, JSON.stringify(memories));
}

export async function deleteMemory(id: string): Promise<void> {
  const memories = await getMemories();
  await AsyncStorage.setItem(
    KEYS.MEMORIES,
    JSON.stringify(memories.filter((m) => m.id !== id))
  );
}

export async function getCoupleData(): Promise<CoupleData> {
  const raw = await AsyncStorage.getItem(KEYS.COUPLE_DATA);
  if (raw) {
    const parsed = JSON.parse(raw);
    if (!parsed.questCompletions) {
      parsed.questCompletions = [];
    }
    return parsed;
  }
  return {
    startDate: DEFAULT_START_DATE,
    totalXP: 0,
    questCompletions: [],
  };
}

export async function saveCoupleData(data: CoupleData): Promise<void> {
  await AsyncStorage.setItem(KEYS.COUPLE_DATA, JSON.stringify(data));
}

export async function completeQuest(
  questId: string,
  category: Quest["category"],
  xpReward: number
): Promise<void> {
  const data = await getCoupleData();
  const alreadyDone = isQuestCompleted(questId, category, data.questCompletions);
  if (!alreadyDone) {
    data.questCompletions.push({
      questId,
      completedAt: new Date().toISOString(),
      category,
    });
    data.totalXP += xpReward;
    await saveCoupleData(data);
  }
}

export function getLevelFromXP(xp: number): {
  level: number;
  currentXP: number;
  xpNeeded: number;
  title: string;
} {
  const levels = [
    { title: "New Sweethearts", xp: 0 },
    { title: "Holding Hands", xp: 200 },
    { title: "Stargazers", xp: 500 },
    { title: "Daydreamers", xp: 1000 },
    { title: "Soulmates", xp: 2000 },
    { title: "Forever Pair", xp: 4000 },
    { title: "Legendary Lovers", xp: 8000 },
  ];

  let level = 0;
  for (let i = levels.length - 1; i >= 0; i--) {
    if (xp >= levels[i].xp) {
      level = i;
      break;
    }
  }

  const currentLevelXP = levels[level].xp;
  const nextLevelXP =
    level < levels.length - 1 ? levels[level + 1].xp : currentLevelXP + 1000;
  const xpIntoLevel = xp - currentLevelXP;
  const xpNeeded = nextLevelXP - currentLevelXP;

  return {
    level: level + 1,
    currentXP: xpIntoLevel,
    xpNeeded,
    title: levels[level].title,
  };
}

export function getDaysTogether(startDate: string): number {
  const start = new Date(startDate);
  const now = new Date();
  const diff = now.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}
