import type { Key, Lang } from "./i18n";

export type Answer = {
  id: string;
  who: string;
  hours?: number; // hours ago; omitted = yesterday
  lang: Lang;
  text?: string;
  voice?: string; // duration "0:41"
  transcript?: string;
  pick: "a" | "b";
  tr?: Partial<Record<Lang, string>>; // mock machine translations
};

export const FRIENDS: Answer[] = [
  { id: "f1", who: "Maya", hours: 3, lang: "en", pick: "a",
    text: "I used to think being busy meant I was doing well. This year I cancelled half my plans and felt better.",
    tr: { es: "Antes pensaba que estar ocupada significaba que me iba bien. Este año cancelé la mitad de mis planes y me sentí mejor.",
      ar: "كنت أظن أن الانشغال يعني أنني بخير. هذا العام ألغيت نصف خططي وشعرت بتحسن.",
      zh: "我以前以为忙碌就代表过得好。今年我取消了一半的计划，感觉反而更好了。" } },
  { id: "f2", who: "Omar", hours: 5, lang: "ar", pick: "b",
    text: "غيّرت رأيي في الاتصال بأهلي كل يوم. مكالمات أقل، لكنني الآن أستمع حقًا.",
    tr: { en: "I changed my mind about calling home every day. Fewer calls, but I actually listen now.",
      es: "Cambié de opinión sobre llamar a casa todos los días. Menos llamadas, pero ahora sí escucho." } },
  { id: "f3", who: "Lina", hours: 5, lang: "es", pick: "b", voice: "0:41",
    transcript: "Pensaba que pedir ayuda era una debilidad. Este año le pedí ayuda a mi hermana con la mudanza y fue el mejor fin de semana que pasamos juntas en años.",
    tr: { en: "I thought asking for help was a weakness. This year I asked my sister to help me move and it was the best weekend we've spent together in years." } },
  { id: "f4", who: "Sam", hours: 6, lang: "en", pick: "a",
    text: "I swore I would never live in a city again. Eight months in, I would not leave." },
  { id: "f5", who: "Priya", hours: 8, lang: "en", pick: "b",
    text: "That I need to be good at something to enjoy it. I started painting badly and it is the best part of my week.",
    tr: { fr: "Qu'il faut être doué pour aimer quelque chose. J'ai commencé à peindre mal, et c'est le meilleur moment de ma semaine." } },
  { id: "f6", who: "Jonas", hours: 9, lang: "en", pick: "b",
    text: "I used to think texting back right away was polite. Now I think it is a little anxious." },
  { id: "f7", who: "Hana", hours: 11, lang: "am", pick: "a", voice: "0:19",
    transcript: "ብቻዬን መሆን ያስፈራኝ ነበር። አሁን ግን ጠዋት ብቻዬን ቡና መጠጣት እወዳለሁ።",
    tr: { en: "Being alone used to scare me. Now I love drinking coffee by myself in the morning." } },
];

export const PUBLIC: Answer[] = [
  { id: "p1", who: "quiet_heron", hours: 2, lang: "en", pick: "b",
    text: "Moving abroad. I was sure I would hate it. I still miss home but I like who I am here." },
  { id: "p2", who: "tidewalker", hours: 4, lang: "en", pick: "a", voice: "0:28",
    transcript: "Running. I always said I hated it. Now I go every morning before the city wakes up, and it's the only quiet I get." },
  { id: "p3", who: "nightbus", hours: 4, lang: "en", pick: "b",
    text: "I thought I needed a plan for everything. Turns out I mostly needed a nap." },
  { id: "p4", who: "saltmarsh", hours: 6, lang: "pt", pick: "a",
    text: "Dinheiro. Eu achava que economizar era dizer não para tudo. Na verdade era só planejar.",
    tr: { en: "Money. I thought saving meant saying no to everything. It mostly meant planning." } },
  { id: "p5", who: "lanternfish", hours: 7, lang: "fr", pick: "b",
    text: "Les voyages en groupe. Je les redoutais, et maintenant c'est presque tout ce dont je me souviens.",
    tr: { en: "Group trips. I used to dread them and now they are most of what I remember." } },
  { id: "p6", who: "paperkite", hours: 8, lang: "en", pick: "b", voice: "0:52",
    transcript: "My grandmother's cooking. I used to think it was too simple. Now I call her every Sunday to learn one more recipe." },
  { id: "p7", who: "coldbrew_", hours: 9, lang: "zh", pick: "a",
    text: "我父亲。我搬到远方后，我们说话的方式变了，说实话，变得更好了。",
    tr: { en: "My father. We talk differently now that I live far away, and honestly better." } },
  { id: "p8", who: "mossback", hours: 10, lang: "en", pick: "b",
    text: "I thought I hated writing by hand. I journal every night now." },
  { id: "p9", who: "ferryman", hours: 12, lang: "en", pick: "a",
    text: "That being early to everything is not a personality." },
];

export const PAST_FRIENDS: Answer[] = [
  { id: "y1", who: "Maya", lang: "en", pick: "a", text: "My neighbor left soup outside my door when I was sick and never mentioned it." },
  { id: "y2", who: "Omar", lang: "en", pick: "a", voice: "0:35",
    transcript: "My brother drove four hours just to fix my sink. He didn't even stay for dinner." },
  { id: "y5", who: "Sam", lang: "en", pick: "a", text: "My roommate fixed my bike without telling me and left the key on my desk." },
  { id: "y6", who: "Priya", lang: "en", pick: "a", text: "A coworker remembered I do not eat meat and ordered for me. Tiny thing, and I thought about it all week." },
  { id: "y7", who: "Jonas", lang: "en", pick: "a", text: "My mom mailed me a jar of her pickles. Customs opened it and they still arrived." },
];
export const PAST_PUBLIC: Answer[] = [
  { id: "y3", who: "quiet_heron", lang: "en", pick: "a", text: "A stranger on the train gave me their umbrella. I never saw them again." },
  { id: "y4", who: "nightbus", lang: "en", pick: "a", text: "My sister texted \"you ok?\" at exactly the right moment." },
  { id: "y8", who: "saltmarsh", lang: "en", pick: "a", text: "A barista spelled my name right the first time. I have an unusual name." },
  { id: "y9", who: "lanternfish", lang: "en", pick: "a", voice: "0:22",
    transcript: "Someone held the elevator for me when I was carrying too many groceries. Small, but it changed my whole mood." },
  { id: "y10", who: "coldbrew_", lang: "en", pick: "a", text: "My neighbor shoveled my steps before I woke up." },
];

export const PAST_DAYS: { q: Key; days: number }[] = [
  { q: "q_past1", days: 1 },
  { q: "q_past2", days: 2 },
  { q: "q_past3", days: 3 },
  { q: "q_past4", days: 4 },
];

export type Scene = "scene_forest" | "scene_mistyForest" | "scene_lake" | "scene_mountains" | "scene_meadow" | "scene_shore" | "scene_river";
export const VIEWS: { id: string; scene: Scene; by: string }[] = [
  { id: "1418065460487-3e41a6c84dc5", scene: "scene_mistyForest", by: "Jay Mantri" },
  { id: "1501785888041-af3ef285b470", scene: "scene_lake", by: "Pietro De Grandi" },
  { id: "1470071459604-3b5ec3a7fe05", scene: "scene_mountains", by: "Kalen Emsley" },
  { id: "1472214103451-9374bd1c798e", scene: "scene_meadow", by: "Federico Respini" },
  { id: "1507525428034-b723cf961d3e", scene: "scene_shore", by: "Sean Oulashin" },
  { id: "1441974231531-c6227db76b6e", scene: "scene_forest", by: "Lukasz Szmigiel" },
  { id: "1439066615861-d1af74d74000", scene: "scene_lake", by: "Aaron Burden" },
  { id: "1506905925346-21bda4d32df4", scene: "scene_mountains", by: "Benjamin Voros" },
  { id: "1500382017468-9049fed747ef", scene: "scene_meadow", by: "Mark Basarab" },
  { id: "1505142468610-359e7d316be0", scene: "scene_shore", by: "Dmitry Ermakov" },
  { id: "1448375240586-882707db888b", scene: "scene_forest", by: "Sebastian Unrau" },
  { id: "1433086966358-54859d0ed716", scene: "scene_river", by: "Robert Lukeman" },
  { id: "1464822759023-fed622ff2c3b", scene: "scene_mountains", by: "Kalen Emsley" },
  { id: "1475924156734-496f6cac6ec1", scene: "scene_lake", by: "Lukasz Szmigiel" },
];

export function dayOfYear(d: Date) {
  const start = Date.UTC(d.getFullYear(), 0, 0);
  const now = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.floor((now - start) / 86400000);
}
export const viewFor = (day: number) => VIEWS[((day % VIEWS.length) + VIEWS.length) % VIEWS.length]!;
