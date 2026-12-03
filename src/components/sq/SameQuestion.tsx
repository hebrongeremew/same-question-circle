import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Globe, Mic, Pause, Play, Settings2, Square } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { LANGS, LANG_NAME, makeT, type Lang, type T } from "./i18n";
import {
  FRIENDS, PUBLIC, PAST_FRIENDS, PAST_PUBLIC, PAST_DAYS, dayOfYear, viewFor, type Answer,
} from "./data";

type Screen = "locked" | "answer" | "feed" | "reply" | "past" | "pastday";
type Size = "sm" | "md" | "lg";
const SIZE_PX: Record<Size, string> = { sm: "16px", md: "18px", lg: "21px" };

const fmt = (n: number) => `0:${n < 10 ? "0" : ""}${n}`;
function hash(s: string) {
  let x = 0;
  for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) % 9973;
  return x;
}

/* ---------- small hand-drawn bits ---------- */
function Squiggle() {
  return (
    <svg aria-hidden viewBox="0 0 200 12" className="mt-1 h-3 w-40 text-accent-terra" preserveAspectRatio="none">
      <path d="M2 7 C 20 1, 30 12, 50 6 S 80 1, 100 7 S 130 12, 150 6 S 185 2, 198 7"
        fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
function HandCircle() {
  return (
    <svg aria-hidden viewBox="0 0 120 50" preserveAspectRatio="none"
      className="pointer-events-none absolute -inset-1.5 h-[calc(100%+0.75rem)] w-[calc(100%+0.75rem)] text-accent-terra">
      <path d="M60 3 C 95 2, 117 10, 116 25 C 115 41, 88 48, 58 47 C 26 46, 4 40, 4 25 C 4 11, 30 3, 66 5"
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Avatar({ name, shape, own }: { name: string; shape: boolean; own?: boolean }) {
  if (shape) {
    const v = hash(name) % 3;
    return (
      <span aria-hidden className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink bg-paper">
        <span className={cn("block size-3.5",
          v === 0 && "rounded-full bg-sage", v === 1 && "rounded-[3px] bg-accent-terra/80 rotate-12",
          v === 2 && "rounded-[50%_0_50%_0] bg-ink/70", own && "bg-accent-terra")} />
      </span>
    );
  }
  return (
    <span aria-hidden className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink text-sm font-bold",
      own ? "bg-accent-terra text-primary-foreground" : "bg-paper text-ink")}>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

function Wave({ seed, progress = 0, live }: { seed: string; progress?: number; live?: boolean }) {
  let n = hash(seed);
  const bars = Array.from({ length: 28 }, () => {
    n = (n * 37 + 11) % 9973;
    return 6 + (n % 20);
  });
  return (
    <div aria-hidden className="flex h-8 min-w-0 flex-1 items-center gap-[3px]">
      {bars.map((h, i) => (
        <i key={i} className={cn("block w-[3px] rounded-full", live ? "bg-accent-terra sq-pulse" : i / bars.length < progress ? "bg-accent-terra" : "bg-ink/25")}
          style={live ? { animationDelay: `${(i % 7) * 0.11}s` } : { height: h }} />
      ))}
    </div>
  );
}

function VoicePlayer({ seed, dur, t }: { seed: string; dur: string; t: T }) {
  const [p, setP] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const iv = setInterval(() => setP((x) => { if (x >= 1) { setOn(false); return 0; } return x + 0.04; }), 120);
    return () => clearInterval(iv);
  }, [on]);
  return (
    <div className="mb-2 flex items-center gap-3">
      <button type="button" onClick={() => setOn(!on)} aria-label={on ? t("pause") : t("play")}
        className="inline-flex min-h-12 shrink-0 items-center gap-1.5 rounded-[14px_10px_14px_12px] border-[1.5px] border-ink bg-butter px-3 font-semibold">
        {on ? <Pause className="size-4" /> : <Play className="size-4" />}<span>{on ? t("pause") : t("play")}</span>
      </button>
      <Wave seed={seed} progress={p} />
      <span className="shrink-0 text-ink-soft tabular-nums">{dur}</span>
    </div>
  );
}

const paper = "rounded-[18px_22px_16px_24px/22px_16px_24px_18px] border-[1.5px] border-ink/80 bg-paper shadow-paper";

/* ---------- answer card ---------- */
function AnswerCard({ a, t, lang, isPublic, vote, hideTx, delay, onReply, pickLabel }: {
  a: Answer; t: T; lang: Lang; isPublic: boolean; vote: boolean; hideTx: boolean; delay: number;
  onReply?: () => void; pickLabel: (p: "a" | "b") => string;
}) {
  const [showTr, setShowTr] = useState(false);
  const translation = a.lang !== lang ? a.tr?.[lang] ?? (lang === "en" ? undefined : undefined) : undefined;
  const body = a.voice ? a.transcript : a.text;
  return (
    <article className={cn(paper, "sq-rise mb-3 p-4")} style={{ animationDelay: `${delay}s` }}>
      <header className="mb-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <span className="flex min-w-0 items-center gap-2">
          <Avatar name={a.who} shape={isPublic} />
          <b className="truncate font-bold text-ink">{a.who}</b>
        </span>
        <span className="text-ink-soft">{a.hours ? t("hoursAgo", { n: a.hours }) : t("yesterday")}</span>
      </header>
      {vote ? (
        <p className="mb-2">{t("picked", { x: pickLabel(a.pick) })}</p>
      ) : (
        <>
          {a.voice && <VoicePlayer seed={a.id} dur={a.voice} t={t} />}
          {(!a.voice || !hideTx) && (
            <p lang={a.lang} dir="auto" className={cn("mb-1", a.voice && "rounded-lg bg-butter/50 px-3 py-2")}>
              {a.voice && <span className="block text-sm font-semibold text-ink-soft">{t("transcript")}</span>}
              {body}
            </p>
          )}
          {showTr && translation && (
            <div className="mt-2 border-s-2 border-sage ps-3" lang={lang}>
              <p>{translation}</p>
              <p className="text-sm text-ink-soft">{t("translatedBy")}</p>
            </div>
          )}
        </>
      )}
      <div className="mt-1 flex flex-wrap items-center gap-x-4">
        <span className="text-sm text-ink-soft">{LANG_NAME[a.lang]}</span>
        {!vote && translation && (
          <button type="button" className="sq-link" onClick={() => setShowTr(!showTr)} aria-expanded={showTr}>
            {showTr ? t("hideTranslation") : t("translate")}
          </button>
        )}
        {onReply && <button type="button" className="sq-link" onClick={onReply}>{t("messagePrivately")}</button>}
      </div>
    </article>
  );
}

function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl bg-paper/95 px-3 py-2 shadow-paper", className)}>{children}</div>;
}

/* ---------- main ---------- */
export function SameQuestion() {
  const [lang, setLang] = useState<Lang>("en");
  const [size, setSize] = useState<Size>("sm");
  const [hideTx, setHideTx] = useState(false);
  const [presenter, setPresenter] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dayType, setDayType] = useState<"reflect" | "vote">("reflect");
  const [screen, setScreen] = useState<Screen>("locked");
  const [hist, setHist] = useState<Screen[]>([]);
  const [tab, setTab] = useState<"friends" | "public">("friends");
  const [mode, setMode] = useState<"text" | "voice">("text");
  const [text, setText] = useState("");
  const [recording, setRecording] = useState(false);
  const [recSecs, setRecSecs] = useState(0);
  const [recorded, setRecorded] = useState<string | null>(null);
  const [vis, setVis] = useState<"friends" | "public">("friends");
  const [posted, setPosted] = useState(false);
  const [voted, setVoted] = useState<"a" | "b" | null>(null);
  const [replyTo, setReplyTo] = useState<Answer>(FRIENDS[0]!);
  const [replyText, setReplyText] = useState("");
  const [replyRec, setReplyRec] = useState(false);
  const [replyVoice, setReplyVoice] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [day, setDay] = useState<number | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);

  const t = useMemo(() => makeT(lang), [lang]);
  const isVote = dayType === "vote";
  const rtl = lang === "ar";

  useEffect(() => { setDay(dayOfYear(new Date())); }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
  }, [lang, rtl]);
  useEffect(() => { document.documentElement.style.fontSize = SIZE_PX[size]; }, [size]);
  useEffect(() => { setImgFailed(false); }, [day]);
  useEffect(() => { mainRef.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }, [screen]);

  // recording timers (answer + reply)
  useEffect(() => {
    if (!recording && !replyRec) return;
    const iv = setInterval(() => setRecSecs((s) => Math.min(s + 1, 59)), 1000);
    return () => clearInterval(iv);
  }, [recording, replyRec]);

  // after sending a reply, go back
  useEffect(() => {
    if (!sent) return;
    const to = setTimeout(() => { setSent(false); back(); }, 1600);
    return () => clearTimeout(to);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sent]);

  const view = day === null ? null : viewFor(day);
  const q = isVote ? t("q_vote") : t("q_reflect");
  const pickLabel = (p: "a" | "b") => (p === "a" ? t("opt_a") : t("opt_b"));

  function nav(s: Screen) { setHist((h) => [...h, screen]); setScreen(s); }
  function back() {
    setHist((h) => {
      const prev = h[h.length - 1];
      setScreen(prev ?? (posted ? "feed" : "locked"));
      return h.slice(0, -1);
    });
  }
  function jump(s: Screen) {
    setHist([]);
    setDemoOpen(false);
    if (s === "locked") { setPosted(false); setVoted(null); }
    if (s === "feed" && !posted) {
      setPosted(true);
      if (isVote) setVoted("a"); else if (!text.trim() && !recorded) setText("Honestly? Breakfast. I skipped it for years and now it's my favourite quiet part of the day.");
    }
    if (s === "reply") { setSent(false); setReplyText(""); setReplyVoice(null); }
    setScreen(s);
  }
  function resetAnswer() { setPosted(false); setVoted(null); setText(""); setRecorded(null); setRecording(false); setMode("text"); }
  function switchDay(d: "reflect" | "vote") { setDayType(d); resetAnswer(); setHist([]); setScreen("locked"); setDemoOpen(false); }
  function resetAll() {
    resetAnswer(); setDayType("reflect"); setScreen("locked"); setHist([]); setTab("friends"); setVis("friends");
    setLang("en"); setSize("sm"); setHideTx(false); setPresenter(false); setDemoOpen(false);
    setDay(dayOfYear(new Date()));
  }
  function post() { setPosted(true); setTab("friends"); setHist([]); setScreen("feed"); }
  function vote(p: "a" | "b") { setVoted(p); post(); }
  function toggleRec() {
    if (!recording) { setRecSecs(0); setRecording(true); setRecorded(null); }
    else { setRecording(false); setRecorded(fmt(Math.max(recSecs, 1))); }
  }
  function toggleReplyRec() {
    if (!replyRec) { setRecSecs(0); setReplyRec(true); setReplyVoice(null); }
    else { setReplyRec(false); setReplyVoice(fmt(Math.max(recSecs, 1))); }
  }
  function openReply(a: Answer) { setReplyTo(a); setReplyText(""); setReplyVoice(null); setSent(false); nav("reply"); }

  const canPost = mode === "text" ? text.trim().length > 0 : recorded !== null;
  const onPast = screen === "past" || screen === "pastday";

  /* ---------- pieces ---------- */
  const QuestionCard = ({ big, label = t("todaysQuestion"), qText = q }: { big?: boolean; label?: string; qText?: string }) => (
    <section aria-labelledby="q-title" className={cn(paper, "sq-rise mb-4 bg-butter p-5")}>
      <p className="mb-1 text-sm font-bold uppercase tracking-wide text-accent-ink">{label}</p>
      <h1 id="q-title" className={cn("font-display leading-tight text-ink", big ? "text-[2.1rem]" : "text-[1.8rem]")}>{qText}</h1>
      <Squiggle />
    </section>
  );

  const TopNav = () => (
    <nav aria-label={t("today") + " / " + t("past")} className="mb-4 flex gap-2">
      {([["today", !onPast, () => { setHist([]); setScreen(posted ? "feed" : "locked"); }], ["past", onPast, () => { setHist([]); setScreen("past"); }]] as const).map(([k, on, fn]) => (
        <button key={k} type="button" onClick={fn} aria-current={on ? "page" : undefined}
          className={cn("relative min-h-12 rounded-2xl bg-paper/95 px-4 font-semibold shadow-paper", on ? "text-ink" : "text-ink-soft")}>
          {t(k)}{on && <HandCircle />}
        </button>
      ))}
    </nav>
  );

  const Tabs = () => (
    <div role="tablist" aria-label={t("friends") + " / " + t("public")} className="mb-4 flex gap-3">
      {(["friends", "public"] as const).map((k) => (
        <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)}
          className={cn("relative min-h-12 rounded-full border-[1.5px] border-ink px-5 font-semibold",
            tab === k ? "bg-ink text-paper" : "bg-paper text-ink")}>
          {t(k)}{tab === k && <HandCircle />}
        </button>
      ))}
    </div>
  );

  const BackBtn = () => (
    <button type="button" onClick={back} aria-label={t("back")}
      className="mb-3 inline-flex min-h-12 min-w-12 items-center justify-center rounded-full bg-paper/95 shadow-paper">
      {rtl ? <ArrowRight className="size-5" /> : <ArrowLeft className="size-5" />}
    </button>
  );

  const PrimaryBtn = ({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) => (
    <button type="button" onClick={onClick} disabled={disabled}
      className="mt-4 block min-h-12 w-full rounded-[14px_18px_12px_16px] border-[1.5px] border-ink bg-accent-terra px-4 py-3 text-lg font-bold text-primary-foreground shadow-paper transition-opacity disabled:cursor-not-allowed disabled:border-ink/30 disabled:bg-disabled disabled:text-ink-soft disabled:shadow-none">
      {children}
    </button>
  );

  const VoteBars = () => (
    <div className="mb-4">
      {(["a", "b"] as const).map((p, i) => {
        const pct = p === "a" ? 58 : 42;
        return (
          <div key={p} className={cn(paper, "sq-rise relative mb-2 overflow-hidden p-4")} style={{ animationDelay: `${i * 0.1}s` }}>
            <div aria-hidden className={cn("absolute inset-y-0 start-0", p === "a" ? "bg-butter" : "bg-sky")} style={{ width: `${pct}%` }} />
            <div className="relative flex justify-between gap-2 font-semibold">
              <span>{pickLabel(p)}{voted === p && ` (${t("yourPick")})`}</span><span>{pct}%</span>
            </div>
          </div>
        );
      })}
    </div>
  );

  const OwnCard = () => {
    const showPublic = tab === "public" && (vis === "public" || isVote);
    if (!posted || (tab === "public" && !showPublic)) return null;
    const pub = tab === "public";
    return (
      <article className={cn(paper, "sq-rise mb-3 border-accent-terra p-4")}>
        <header className="mb-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
          <span className="flex min-w-0 items-center gap-2">
            <Avatar name={pub ? "paperboat" : t("you")} shape={pub} own /><b className="truncate">{pub ? t("youPublic") : t("you")}</b>
          </span>
          <span className="text-ink-soft">{t("justNow")}</span>
        </header>
        {isVote ? <p>{t("picked", { x: pickLabel(voted ?? "a") })}</p>
          : mode === "voice" && recorded ? (
            <>
              <VoicePlayer seed="own" dur={recorded} t={t} />
              {!hideTx && <p className="rounded-lg bg-butter/50 px-3 py-2"><span className="block text-sm font-semibold text-ink-soft">{t("transcript")}</span>
                Honestly? Breakfast. I skipped it for years and now it's my favourite quiet part of the day.</p>}
            </>
          ) : <p dir="auto" className="whitespace-pre-wrap">{text}</p>}
      </article>
    );
  };

  /* ---------- screens ---------- */
  let content: ReactNode = null;
  if (screen === "locked") {
    content = (
      <>
        <TopNav />
        <QuestionCard />
        <Tabs />
        <div aria-hidden className="select-none">
          {[[90, 75, 40], [85, 60], [80, 55, 30]].map((ws, i) => (
            <div key={i} className={cn(paper, "mb-3 p-4")}>
              <div className="mb-3 flex items-center gap-2"><span className="size-8 rounded-full bg-ink/10" /><span className="h-3 w-20 rounded bg-ink/10" /></div>
              <div className="blur-[3px]">{ws.map((w, j) => <span key={j} className="mb-2 block h-2.5 rounded bg-ink/15" style={{ width: `${w}%` }} />)}</div>
            </div>
          ))}
        </div>
        <Pill><p>{t("lockedNote")}</p></Pill>
        <PrimaryBtn onClick={() => nav("answer")}>{t("answer")}</PrimaryBtn>
      </>
    );
  } else if (screen === "answer") {
    content = (
      <>
        <BackBtn />
        <QuestionCard big />
        {isVote ? (
          <div className="grid gap-3">
            {(["a", "b"] as const).map((p) => (
              <button key={p} type="button" onClick={() => vote(p)} aria-pressed={voted === p}
                className={cn(paper, "relative min-h-24 p-5 text-start font-display text-[2rem]", p === "a" ? "bg-butter" : "bg-sky")}>
                {pickLabel(p)}{voted === p && <HandCircle />}
              </button>
            ))}
          </div>
        ) : (
          <>
            <div role="radiogroup" aria-label={t("text") + " / " + t("voice")} className="mb-4 grid grid-cols-2 gap-3">
              {(["text", "voice"] as const).map((m) => (
                <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => { setMode(m); if (recording) toggleRec(); }}
                  className={cn("relative min-h-12 rounded-2xl border-[1.5px] border-ink font-semibold", mode === m ? "bg-butter" : "bg-paper")}>
                  {t(m)}{mode === m && <HandCircle />}
                </button>
              ))}
            </div>
            {mode === "text" ? (
              <>
                <label htmlFor="ans" className="sr-only">{q}</label>
                <textarea id="ans" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("typeHere")} dir="auto"
                  className={cn(paper, "block h-44 w-full resize-none p-4 placeholder:text-ink-soft")} />
              </>
            ) : (
              <button type="button" onClick={toggleRec} aria-pressed={recording}
                aria-label={recording ? t("tapStop") : recorded ? t("recordAgain") : t("tapRecord")}
                className={cn(paper, "flex h-44 w-full flex-col items-center justify-center gap-2 px-4", recording ? "bg-sky" : "bg-butter")}>
                {recording ? (
                  <>
                    <Wave seed="live" live />
                    <span className="text-2xl font-bold tabular-nums" aria-live="polite">{fmt(recSecs)}</span>
                    <span className="inline-flex items-center gap-1.5 text-ink-soft"><Square className="size-4" />{t("tapStop")}</span>
                  </>
                ) : recorded ? (
                  <>
                    <span className="text-xl font-bold">{t("recorded")} · {recorded}</span>
                    <span className="inline-flex items-center gap-1.5 text-ink-soft"><Mic className="size-4" />{t("recordAgain")}</span>
                  </>
                ) : (
                  <>
                    <Mic className="size-9 text-accent-terra" />
                    <span className="text-lg font-semibold">{t("tapRecord")}</span>
                  </>
                )}
              </button>
            )}
            <Pill className="mt-4 flex flex-wrap items-center gap-2">
              <label htmlFor="vis" className="font-semibold">{t("visibleTo")}</label>
              <select id="vis" value={vis} onChange={(e) => setVis(e.target.value as "friends" | "public")}
                className="min-h-12 rounded-xl border-[1.5px] border-ink bg-paper px-3">
                <option value="friends">{t("visFriends")}</option>
                <option value="public">{t("visPublic")}</option>
              </select>
            </Pill>
            <PrimaryBtn onClick={post} disabled={!canPost || recording}>{t("post")}</PrimaryBtn>
          </>
        )}
      </>
    );
  } else if (screen === "feed") {
    const list = tab === "friends" ? FRIENDS : PUBLIC;
    content = (
      <>
        <TopNav />
        <QuestionCard />
        {isVote && <VoteBars />}
        <Tabs />
        <div key={tab + dayType}>
          <OwnCard />
          {list.map((a, i) => (
            <AnswerCard key={a.id} a={a} t={t} lang={lang} isPublic={tab === "public"} vote={isVote} hideTx={hideTx}
              delay={0.05 + i * 0.06} pickLabel={pickLabel} onReply={() => openReply(a)} />
          ))}
        </div>
      </>
    );
  } else if (screen === "reply") {
    content = (
      <>
        <BackBtn />
        <h1 className="mb-3 font-display text-[2rem] leading-tight"><span className="rounded-xl bg-paper/95 px-2">{t("messageTo", { name: replyTo.who })}</span></h1>
        <AnswerCard a={replyTo} t={t} lang={lang} isPublic={replyTo.id.startsWith("p") || ["y3", "y4", "y8", "y9", "y10"].includes(replyTo.id)}
          vote={isVote && replyTo.hours !== undefined} hideTx={hideTx} delay={0} pickLabel={pickLabel} />
        {sent ? (
          <Pill className="sq-rise mt-2 p-4 text-center text-lg font-semibold"><p role="status">{t("sent")}</p></Pill>
        ) : (
          <>
            <label htmlFor="msg" className="sr-only">{t("messagePh")}</label>
            <textarea id="msg" value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder={t("messagePh")} dir="auto"
              className={cn(paper, "block h-32 w-full resize-none p-4 placeholder:text-ink-soft")} />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" onClick={toggleReplyRec} aria-pressed={replyRec}
                className="inline-flex min-h-12 items-center gap-2 rounded-2xl border-[1.5px] border-ink bg-paper px-4 font-semibold">
                {replyRec ? <Square className="size-4" /> : <Mic className="size-4" />}
                {replyRec ? `${t("stopVoice")} · ${fmt(recSecs)}` : t("recordVoice")}
              </button>
              {replyVoice && <Pill><span>{t("voiceAttached", { t: replyVoice })}</span></Pill>}
            </div>
            <Pill className="mt-3"><p className="text-ink-soft">{t("onlyThey", { name: replyTo.who })}</p></Pill>
            <PrimaryBtn onClick={() => setSent(true)} disabled={(!replyText.trim() && !replyVoice) || replyRec}>{t("send")}</PrimaryBtn>
          </>
        )}
      </>
    );
  } else if (screen === "past") {
    content = (
      <>
        <TopNav />
        <ul className="grid gap-3">
          {PAST_DAYS.map((d, i) => {
            const live = i === 0;
            return (
              <li key={d.q} className={cn(paper, "sq-rise p-4", !live && "bg-paper/90")} style={{ animationDelay: `${i * 0.06}s` }}>
                <p className="text-sm text-ink-soft">{d.days === 1 ? t("yesterday") : t("dayAgo", { n: d.days })}</p>
                <p className={cn("my-1 font-display text-[1.6rem] leading-tight", !live && "text-ink-soft")}>{t(d.q)}</p>
                {live ? (
                  <button type="button" className="sq-link" onClick={() => { setTab("friends"); nav("pastday"); }}>{t("disappearIn")}</button>
                ) : <p className="text-ink-soft">{t("expired")}</p>}
              </li>
            );
          })}
        </ul>
      </>
    );
  } else if (screen === "pastday") {
    const list = tab === "friends" ? PAST_FRIENDS : PAST_PUBLIC;
    content = (
      <>
        <BackBtn />
        <QuestionCard label={t("yesterday")} qText={t("q_past1")} />
        <Pill className="mb-3 inline-block"><p>{t("disappearIn")}</p></Pill>
        <Tabs />
        <div key={tab}>
          {list.map((a, i) => (
            <AnswerCard key={a.id} a={a} t={t} lang={lang} isPublic={tab === "public"} vote={false} hideTx={hideTx}
              delay={i * 0.06} pickLabel={pickLabel} onReply={() => openReply(a)} />
          ))}
        </div>
      </>
    );
  }

  const screens: [Screen, string][] = [["locked", t("locked")], ["answer", t("answer")], ["feed", t("feed")], ["reply", t("reply")], ["past", t("past")]];

  return (
    <div dir={rtl ? "rtl" : "ltr"} lang={lang} className="relative min-h-screen text-ink">
      {/* daily background */}
      <div aria-hidden className="fixed inset-0 -z-10 bg-calm-gradient">
        {view && !imgFailed && (
          <img key={view.id} src={`https://images.unsplash.com/photo-${view.id}?auto=format&fit=crop&w=1600&q=70`} alt=""
            onError={() => setImgFailed(true)} className="sq-fade size-full object-cover" />
        )}
        <div className="absolute inset-0 bg-paper/35" />
      </div>

      <div className="mx-auto flex min-h-screen w-full max-w-[390px] flex-col px-4 pb-6 pt-3">
        <header className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl bg-paper/95 px-3 py-1.5 shadow-paper">
          <p className="flex min-w-0 items-center gap-2 font-display text-[1.7rem] leading-none">
            <span aria-hidden className="size-3 shrink-0 rounded-full bg-accent-terra" /><span className="min-w-0 text-[1.125rem] leading-tight">Same Question</span>
          </p>
          <div className="flex items-center gap-1">
            <label className="relative flex min-h-12 items-center rounded-xl px-1 focus-within:outline-3 focus-within:outline-ink">
              <Globe aria-hidden className="pointer-events-none absolute start-2.5 size-5" />
              <span className="sr-only">{t("language")}</span>
              <span aria-hidden className="ps-8 pe-1 text-sm font-bold uppercase">{lang}</span>
              <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}
                className="absolute inset-0 min-h-12 w-full cursor-pointer appearance-none opacity-0">
                {LANGS.map((l) => <option key={l.code} value={l.code} lang={l.code}>{l.label}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => setSettingsOpen(true)} aria-label={t("settings")}
              className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl">
              <Settings2 className="size-5" />
            </button>
            {!presenter && (
              <Popover open={demoOpen} onOpenChange={setDemoOpen}>
                <PopoverTrigger asChild>
                  <button type="button" className="min-h-12 rounded-xl px-2 text-sm font-semibold text-ink-soft underline decoration-dotted">{t("demo")}</button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-72 rounded-2xl border-ink/40 bg-paper text-ink" dir={rtl ? "rtl" : "ltr"}>
                  <p className="mb-1 text-sm font-bold">{t("jumpTo")}</p>
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {screens.map(([s, l]) => <button key={s} type="button" className="sq-chip" onClick={() => jump(s)}>{l}</button>)}
                  </div>
                  <p className="mb-1 text-sm font-bold">{t("questionType")}</p>
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    <button type="button" className="sq-chip" aria-pressed={!isVote} onClick={() => switchDay("reflect")}>{t("reflective")}</button>
                    <button type="button" className="sq-chip" aria-pressed={isVote} onClick={() => switchDay("vote")}>{t("voteDay")}</button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button type="button" className="sq-chip" onClick={() => setDay((d) => (d ?? 0) + 1)}>{t("nextView")}</button>
                    <button type="button" className="sq-chip" onClick={() => { setPresenter(true); setDemoOpen(false); }}>{t("presenter")}</button>
                    <button type="button" className="sq-chip" onClick={resetAll}>{t("reset")}</button>
                  </div>
                </PopoverContent>
              </Popover>
            )}
          </div>
        </header>

        <main ref={mainRef} tabIndex={-1} key={screen} className="sq-fade-quick flex-1 focus:outline-hidden">
          {content}
        </main>

        {view && (
          <footer className="mt-6 self-center rounded-2xl bg-paper/95 px-3 py-1.5 text-center shadow-paper">
            <p className="text-sm">{t("todaysView", { x: t(view.scene) })}</p>
            <p className="text-xs text-ink-soft">{t("photoBy", { n: view.by })}</p>
          </footer>
        )}
      </div>

      <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
        <SheetContent side="bottom" className="mx-auto max-w-[390px] rounded-t-3xl bg-paper text-ink" dir={rtl ? "rtl" : "ltr"}>
          <SheetHeader>
            <SheetTitle className="font-display text-[1.8rem] text-ink">{t("settings")}</SheetTitle>
            <SheetDescription className="sr-only">{t("textSize")}</SheetDescription>
          </SheetHeader>
          <div className="grid gap-5 px-4 pb-6">
            <fieldset>
              <legend className="mb-2 font-semibold">{t("textSize")}</legend>
              <div className="grid grid-cols-3 gap-2">
                {(["sm", "md", "lg"] as const).map((s) => (
                  <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)}
                    className={cn("relative min-h-12 rounded-2xl border-[1.5px] border-ink font-semibold", size === s ? "bg-butter" : "bg-paper")}>
                    {t(s === "sm" ? "small" : s === "md" ? "medium" : "large")}{size === s && <HandCircle />}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="flex min-h-12 items-center justify-between gap-3">
              <label htmlFor="hide-tx" className="font-semibold">{t("hideTranscripts")}</label>
              <Switch id="hide-tx" checked={hideTx} onCheckedChange={setHideTx} />
            </div>
            {presenter && (
              <button type="button" className="sq-chip min-h-12" onClick={() => { setPresenter(false); setSettingsOpen(false); }}>{t("exitPresenter")}</button>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
