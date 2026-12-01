# rizel — annotated

My portfolio, built as my CV with the stories written in the margins.

**Live:** https://rizelthms.github.io/rizel-annotated/

The page is my actual CV lying on a desk. Every line with a small pink number has a story behind it. Drag the highlighter across a line (or click it, or Tab to it and press Enter) and a margin note opens with the story and a small working demo of that piece of work:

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

Other details:

- **Digitize** swaps the paper theme for a dark one, swept in by a scanner bar (View Transitions API).
- Everything on the desk can be picked up and moved. The props beside the CV open their stories.
- Skills cross-reference the stories that use them.
- Printing (`Ctrl/⌘ + P`) gives a plain single-column CV.
- Progress and theme are remembered in `localStorage`. Open the console for a couple of helpers.

## Stack

Vanilla TypeScript and CSS, bundled with Vite. No framework. The CV is semantic HTML in `index.html` so it reads, indexes and prints without JavaScript; each demo is its own chunk, loaded the first time its note opens.

```
src/
  main.ts          wiring: highlighter, notes, skills, desk, theme
  highlighter.ts   drag / click / keyboard to ink a line
  note.ts          the margin note, leader line, lazy demos
  stories.ts       the story behind each CV line
  theme.ts         runtime theming (tokens + view transition)
  desk.ts          draggable scraps, props, postcard
  demos/           one file per demo
  styles/          tokens, sheet, note, demos, desk, print
```

## Run it

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check and build to dist/
```

Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.
