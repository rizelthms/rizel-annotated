/** What the little bot knows, and how it picks an answer. No DOM in here. */

export type Lang = 'en' | 'nl'

interface Intent {
  match: RegExp
  en: string
  nl: string
}

// A tiny rule-based bot. It only knows what's on this CV, which is honest at least.
export const intents: Intent[] = [
  {
    match: /\b(hi|hello|hey|hoi|hallo|goedemiddag|goedemorgen)\b/i,
    en: 'Hi! I’m a tiny bot that knows about Rizel. Ask me about Rizel’s work, skills, studies or how to get in touch.',
    nl: 'Hoi! Ik ben een heel klein botje dat alles over Rizel weet. Vraag me naar werk, skills, studie of contact.',
  },
  {
    match: /(experience|intern|trimm|gomeddo|ervaring|stage|worked|career)/i,
    en: 'Right now Rizel is a software engineer at IACT. Before that: an internship at TRIMM (2025–2026), building a design system that lets one app look different for each client, and one at GoMeddo, building example apps for other developers.',
    nl: 'Nu is Rizel software engineer bij IACT. Daarvoor: stage bij TRIMM (2025–2026), een design system waarmee één app er per klant anders uitziet, en bij GoMeddo, voorbeeldapps voor andere developers.',
  },
  {
    match: /(skill|stack|language|tech|react|flutter|java|vaardig|talen)/i,
    en: 'Mostly JavaScript, TypeScript, React, HTML and CSS. Also Java, Flutter, SQL, C#, a bit of C++, Mendix and Docker. And Rizel learns fast, so a new tool is never a problem for long.',
    nl: 'Vooral JavaScript, TypeScript, React, HTML en CSS. Daarnaast Java, Flutter, SQL, C#, wat C++, Mendix en Docker. En Rizel leert snel, dus een nieuwe tool is nooit lang een probleem.',
  },
  {
    match: /(project|built|build|codhas|chatbot|gebouwd|bouw)/i,
    en: 'Quite a range! At work: a design system that lets one app look different for every client (TRIMM), and example apps that help other developers get started (GoMeddo). For clients: the first case app for a human-rights group in Congo that works without internet, a feedback tool for medical schools, and a chatbot that speaks more languages. And for fun: an Arduino escape-room game, a chat app and an auction site. Highlight any line on the CV for the full story.',
    nl: 'Van alles! Op het werk: een design system waarmee één app er per klant anders uitziet (TRIMM), en voorbeeldapps die andere developers op weg helpen (GoMeddo). Voor klanten: de eerste casus-app voor een mensenrechtengroep in Congo die zonder internet werkt, een feedbacktool voor medische opleidingen en een chatbot die meer talen spreekt. En voor de lol: een escape-room-spel op Arduino, een chatapp en een veilingsite. Markeer een regel op het cv voor het hele verhaal.',
  },
  {
    match: /(study|studied|school|education|degree|saxion|studie|opleiding)/i,
    en: 'Software Engineering at Saxion University of Applied Sciences (2021–2026), with a minor in Digital Intelligence. Rizel got an 8.',
    nl: 'HBO-ICT Software Engineering aan Saxion (2021–2026), met een minor Digital Intelligence (cijfer 8).',
  },
  {
    match: /(where|location|live|based|netherlands|waar|woon)/i,
    en: 'Rizel lives in the Netherlands, is Indian, and grew up in the UAE.',
    nl: 'Rizel woont in Nederland, is Indiaas en groeide op in de VAE.',
  },
  {
    match: /(hire|available|job|open to|\bnow\b|current|iact|work at|werk|contact|email|reach|beschikbaar|bereik|mail)/i,
    en: 'Rizel works at IACT and isn’t looking for a new role, but is always happy to talk: rizel.a@icloud.com or linkedin.com/in/rizelt.',
    nl: 'Rizel werkt bij IACT en zoekt geen nieuwe baan, maar praat altijd graag: rizel.a@icloud.com of linkedin.com/in/rizelt.',
  },
  {
    match: /(colou?r|pink|kleur|roze)/i,
    en: 'Pink. You might have guessed from the highlighter.',
    nl: 'Roze. Misschien had je de markeerstift al gezien.',
  },
]

const fallback: Record<Lang, string> = {
  en: 'Sorry, I don’t know that one. Try asking about Rizel’s work, skills, projects or how to get in touch.',
  nl: 'Daar ben ik te klein voor. Vraag me naar werk, skills, projecten of hoe je contact opneemt.',
}

export const suggestions: Record<Lang, string[]> = {
  en: ['What has Rizel built?', 'Skills?', 'Where is Rizel from?'],
  nl: ['Wat heeft Rizel gebouwd?', 'Welke skills?', 'Waar komt Rizel vandaan?'],
}

/** The first rule that matches wins; anything else gets the honest fallback. */
export function reply(question: string, lang: Lang): string {
  const hit = intents.find((i) => i.match.test(question))
  return hit ? hit[lang] : fallback[lang]
}
