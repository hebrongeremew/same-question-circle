# Same Question Circle

Build a mobile-first web app called "Same Question," a calm daily reflection app for friends and family who live far apart. Recreate the flow of the attached prototype (the HTML file I'm uploading), and keep it simple and human-made, not slick or corporate.

CORE IDEA
One question a day, the same for everyone. You answer first (by text or voice), and then you can read your friends' answers and the public feed. Replies are private messages only. There are no likes, comments, shares, streaks, points, follower counts, or "X people answered" counters. No push reminders or guilt copy. Nothing is owed.

SCREENS (match the prototype)
1. Today (locked): the question card, Friends and Public tabs, and blurred placeholder answer cards. Note: "Answer today's question to see responses." Primary button: "Answer."
2. Answer: a Text / Voice toggle. Text is a plain textarea. Voice is tap to record (a soft animated waveform and timer), tap to stop, and tap to record again. A "Visible to" dropdown has "Friends" and "Friends and public." A Post button is disabled until there is content.
3. Feed (unlocked): Friends and Public tabs. Your own answer appears first. Each card shows the name, time, and the answer. Voice answers have a Play button with a waveform and a transcript underneath. Each card has a "Message privately" link.
4. Private reply: shows the original answer, a message box, an optional "Record voice," and Send. After sending, show "Sent. Taking you back," then return to the feed.
5. Past days: a list of previous days' questions. The most recent day's answers can still be viewed ("Answers disappear in 7h"), and older days show "Answers expired."
6. Vote day: some days the question is "Pick one: mornings or nights?" with two big choices. After picking, show a simple percent bar for each option (58% / 42%) and a "Picked ..." line on each friend's card.
7. Public feed: names are pseudonyms (for example quiet_heron, tidewalker), with a small abstract-shape avatar instead of a letter. Friends show a letter avatar.

DEMO CONTROLS (small, tucked away)
A tiny "Demo" menu at the top with: jump to screen (Locked, Answer, Feed, Reply, Past days), switch today's question between Reflective and Vote day, a "Presenter mode" toggle that hides these controls, and Reset. Use sample data like the prototype: friends Maya, Omar, Lina, Sam, Priya, Jonas, Hana, and ~9 pseudonymous public answers.

DAILY TRANQUIL BACKGROUND (new)
- Each day the app shows a different calm full-bleed nature photo behind the content: forests, still lakes, misty mountains, meadows, quiet shorelines. Use ~14 curated Unsplash photos (stable image URLs), and choose one by day-of-year so everyone sees the same image on the same day.
- Add a soft cream overlay or blur behind cards so text is always readable (WCAG AA). Cards sit on top like paper.
- Show a small caption at the bottom, "Today's view: Misty forest," plus a tiny "Photo by [name] on Unsplash" credit.
- The demo menu has a "Next day's view" button to preview how it changes.
- If an image fails to load, fall back to a soft sage-to-cream gradient.
- Respect prefers-reduced-motion: no parallax, just a slow fade on change.

LANGUAGE ACCESSIBILITY (new)
- A language picker at the top (a globe icon) with English, Español, Português, Français, አማርኛ (Amharic), العربية (Arabic), and 中文. Translate all UI strings and today's question. Use simple, warm, plain wording.
- Arabic switches the whole layout to right-to-left.
- Answers show a small "Translate" link under each one. Tapping it shows the translation beneath the original and marks it "Translated by machine." Mock this with sample translations for a few cards.
- People can answer in any language. Label each answer with its language.
- Text size control (Small, Medium, Large) in a settings sheet, with all text scaling.
- Voice answers always show a transcript. Add a "Hide transcripts" toggle in settings.
- Accessibility basics: high contrast, 16px minimum body text, 48px tap targets, visible focus states, semantic HTML, aria labels on icon buttons, and keyboard navigation.

LOOK AND FEEL: "human-made, not complex"
- Warm paper feel: cream cards with soft edges, slightly uneven borders, and gentle shadows. Keep the terracotta accent (#c4553a) from the prototype, with sage green and ink-brown (#2b1f1b) text.
- A handwritten display font (Caveat or Patrick Hand) for the question and headings, and a friendly readable serif or sans (Lora or Nunito) for answers and the UI.
- A hand-drawn squiggle under the question, and a hand-drawn circle around selected options. Keep decoration minimal.
- Simple, calm motion only: cards fade up gently, with no confetti, badges, or flashy effects.
- Do not add a feature, screen, or decoration that isn't described here.

TECH
React + TypeScript + Tailwind. Use local state only, with no backend, auth, or real translation API. All data is mocked. Make it responsive and centered at about 390px on desktop.

TEST
Click through every screen, both question types, the day switch, all languages including the Arabic RTL layout, all three text sizes, and the Demo menu and Presenter mode. Check that text stays readable over every background image. Fix any bug.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://same-question-circle.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/57a900c8-70b4-5150-bc98-8f1417ad5dfb).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
