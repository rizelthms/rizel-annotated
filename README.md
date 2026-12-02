# rizel — annotated

My portfolio: my CV, lying on a desk, with the stories written in the margins.

I'm a software engineer at IACT in the Netherlands. I'm Indian, and I was born and raised in the UAE, so the desk carries a little of all three places.

**Live:** https://rizelthms.github.io/rizel-annotated/

It arrives in a sealed envelope, with India, UAE and Dutch stamps and a wax seal with a cartoon me on it that blinks, and winks if you hover. Inside is my actual CV. Every line with a small pink number has a story behind it: drag the highlighter across it (or click it, or Tab to it and press Enter) and a note slides out beside it with the story and a small working demo of that piece of work.

| Line | Demo |
| --- | --- |
| TRIMM, design system | Re-theme the whole page at runtime with design tokens |
| GoMeddo, SDK examples | A booking flow with an SDK-style request and response |
| CODHAS, case management | Go offline, queue cases, switch roles and watch fields redact |
| One2many, chatbot | A small bilingual bot (EN / NL) that knows my CV |
| Parantion, Scorion viewer | Select text and leave feedback next to a simulated supervisor |
| Front-desk jobs | A receipt of what those jobs taught me |
| Arduino escape room | The morse module: read the blinks, type the word, beat the clock |
| Java chat server | Send commands to a toy server that speaks my protocol |

## The pencil case

The tray on the left (bottom on smaller screens) holds three tools. Keys `1`–`3` switch between them.

- **Highlighter**: reveals the stories.
- **Rubber stamp**: leave your verdict on my CV. LGTM is always appreciated. Every so often you get a pink CERTIFIED DIVA.
- **Pen**: doodle on it. It stays on your copy.

## Other things on the desk

- Everything in the hero, and the props peeking out from under the CV, can be picked up, dragged and thrown.
- **A pull-cord light** in the corner: tug it and the room goes dark, spreading out from the bulb (View Transitions API).
- **EN / NL**: the whole CV and every story also come in Dutch.
- Skills cross-reference the stories that use them.
- A clock shows the time in the Netherlands and back home in the UAE, with a guess at what I'm doing.
- The greeting cycles through hi, marhaba, namaste and hallo.
- Read every story and you get a gold highlighter. The postcard at the bottom adds a P.S. about your visit.
- The cursor is a little sparkle that leaves glitter behind it.
- Printing (`Ctrl/⌘ + P`) gives a plain single-column CV.
- `?` lists the keyboard shortcuts. Developers: open the console.

## Stack

Vanilla TypeScript and CSS, bundled with Vite. No framework. The CV is semantic HTML in `index.html` so it reads, indexes and prints without JavaScript. Each demo is its own chunk, loaded the first time its note opens.

```
src/
  main.ts            wiring
  highlighter.ts     drag / click / keyboard to ink a line
  note.ts            the margin note, leader line, lazy demos
  stories.ts         the story behind each CV line
  theme.ts           runtime theming (tokens + view transition)
  i18n.ts, nl.ts     English or Dutch; stories-nl.ts has the stories
  tools.ts, tray.ts  the pencil case
  stamp.ts, pen.ts   stamps and doodles
  desk.ts            draggable, throwable objects and the postcard
  intro.ts           the envelope (Web Animations API)
  avatar.ts          the cartoon me on the seal, the CV and the postcard stamp
  cursor.ts          the sparkly cursor
  clock.ts, greet.ts two time zones, four hellos
  demos/             one file per demo, with pure logic split out and tested
  styles/            tokens, sheet, note, demos, desk, tools, intro, print
```

## Run it

```sh
npm install
npm run dev      # local dev server
npm test         # unit tests (Vitest)
npm run build    # type-check and build to dist/
```

Pushes to `main` run the tests, build and deploy to GitHub Pages through `.github/workflows/deploy.yml`.
