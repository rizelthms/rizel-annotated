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
    en: 'Hi! I’m a very small bot that knows about Rizel. Ask me about Rizel’s work, skills, studies or how to get in touch.',
    nl: 'Hoi! Ik ben een heel klein botje dat alles over Rizel weet. Vraag me naar werk, skills, studie of contact.',
  },
  {
    match: /(experience|intern|trimm|gomeddo|ervaring|stage|worked|career)/i,
    en: 'Right now: software engineer at IACT. Before that, an internship at TRIMM (2025–2026) building a Mendix design system with runtime theming, and one at GoMeddo building examples on their JavaScript SDK.',
    nl: 'Nu: software engineer bij IACT. Daarvoor stage bij TRIMM (2025–2026) met een Mendix design system met runtime theming, en bij GoMeddo met voorbeelden op hun JavaScript SDK.',
  },
  {
    match: /(skill|stack|language|tech|react|flutter|java|vaardig|talen)/i,
    en: 'Day to day: JavaScript/TypeScript, React, HTML and CSS. Also Java, Flutter/Dart, SQL, C#, a bit of C++ on Arduino, Mendix and Docker.',
    nl: 'Dagelijks: JavaScript/TypeScript, React, HTML en CSS. Daarnaast Java, Flutter/Dart, SQL, C#, wat C++ op Arduino, Mendix en Docker.',
  },
  {
    match: /(project|built|build|codhas|chatbot|gebouwd|bouw)/i,
    en: 'Rizel’s favourite is probably CODHAS: the first digital case system for a human-rights organisation in Congo, offline-first, built in 8 weeks. Highlight it on the CV for the full story.',
    nl: 'Rizels favoriet is waarschijnlijk CODHAS: het eerste digitale casussysteem voor een mensenrechtenorganisatie in Congo, offline-first, gebouwd in 8 weken. Markeer het op het cv voor het hele verhaal.',
  },
  {
    match: /(study|studied|school|education|degree|saxion|studie|opleiding)/i,
    en: 'ICT – Software Engineering at Saxion University of Applied Sciences (2021–2026), with a minor in Digital Intelligence (grade 8).',
    nl: 'HBO-ICT Software Engineering aan Saxion (2021–2026), met een minor Digital Intelligence (cijfer 8).',
  },
  {
    match: /(where|location|live|based|netherlands|waar|woon)/i,
    en: 'In the Netherlands. Born and raised in the UAE, with Indian roots.',
    nl: 'In Nederland. Geboren en getogen in de VAE, met Indiase roots.',
  },
  {
    match: /(hire|available|job|open to|\bnow\b|current|iact|work at|werk|contact|email|reach|beschikbaar|bereik|mail)/i,
    en: 'Rizel works as a software engineer at IACT and isn’t looking for a new role, but is always up for an interesting conversation: rizel.a@icloud.com or linkedin.com/in/rizelt.',
    nl: 'Rizel werkt als software engineer bij IACT en zoekt geen nieuwe baan, maar is altijd in voor een goed gesprek: rizel.a@icloud.com of linkedin.com/in/rizelt.',
  },
  {
    match: /(colou?r|pink|kleur|roze)/i,
    en: 'Pink. You may have noticed the highlighter.',
    nl: 'Roze. Misschien had je de markeerstift al gezien.',
  },
]

const fallback: Record<Lang, string> = {
  en: 'I’m a small bot, so that one’s beyond me. Try asking about Rizel’s work, skills, projects or how to get in touch.',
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
