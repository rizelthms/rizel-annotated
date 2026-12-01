/**
 * The stories behind each highlighted CV line. The CV itself lives in
 * index.html so it reads, indexes and prints without JavaScript; this file
 * holds only what the highlighter reveals.
 */

export type SkillId =
  | 'java'
  | 'javascript'
  | 'typescript'
  | 'html'
  | 'css'
  | 'sql'
  | 'dart'
  | 'csharp'
  | 'cpp'
  | 'bash'
  | 'react'
  | 'flutter'
  | 'node'
  | 'mendix'
  | 'salesforce'
  | 'rest'
  | 'postgres'
  | 'docker'
  | 'aws'
  | 'azure'
  | 'figma'
  | 'scrum'

export type DemoId = 'theming' | 'booking' | 'cases' | 'chatbot' | 'review' | 'receipt' | 'defuse' | 'protocol'

export interface Story {
  kicker: string
  title: string
  /** One line in my handwriting, the bit I'd say out loud. */
  lede: string
  body: string[]
  facts?: [label: string, value: string][]
  skills: SkillId[]
  links?: { label: string; href: string }[]
  demo?: { id: DemoId; caption: string }
}

const gh = (repo: string) => `https://github.com/rizelthms/${repo}`

export const stories: Record<string, Story> = {
  roots: {
    kicker: 'Roots',
    title: 'Indian, raised in the UAE, at home in the Netherlands',
    lede: 'Three places, and you can find a bit of each on this desk.',
    body: [
      'I’m Indian, and I was born and raised in the UAE. My first jobs were there too, at a salon reception desk, a fast-food counter and a hypermarket. In 2021 I moved to the Netherlands for my studies at Saxion, and it has been home since.',
      'Growing up between cultures teaches you to notice how differently people expect things to work. That turns out to be a very useful habit for building software for other people.',
      'If a few things on this desk feel like they come from somewhere else, the karak, the gold, the eight-pointed stars, the hello that keeps changing language, that’s on purpose.',
    ],
    skills: [],
  },

  iact: {
    kicker: 'IACT · now',
    title: 'Where I am now',
    lede: 'Happily building things at IACT.',
    body: [
      'These days I’m a software engineer at IACT in the Netherlands, and I’m not looking to move.',
      'The interesting details are better told in person than on a CV, so this note stays short. If you’re curious, the postcard at the bottom of the desk is the way to reach me.',
    ],
    skills: [],
  },

  about: {
    kicker: 'About me',
    title: 'Reliable and detail-oriented. Prove it.',
    lede: 'Everyone writes this line. So I built the evidence into the page.',
    body: [
      'Some of the details on this page you probably didn’t notice. That’s the point of details.',
      'Every story opens from the keyboard (Tab to a line, press Enter). The page respects reduced-motion settings, remembers which stories you’ve read, and still works as a normal CV with JavaScript off. Print it and you get a clean, single-column CV with no highlighter in sight.',
      'The note you’re reading is drawn to the line it belongs to, and the theme you’ll find under TRIMM re-skins every pixel without a reload.',
    ],
    skills: ['html', 'css', 'typescript'],
  },

  trimm: {
    kicker: 'TRIMM · Apr 2025 – Jan 2026',
    title: 'One design system, many brands',
    lede: 'Same app, different client, different look. No rebuild.',
    body: [
      'At TRIMM I built a reusable design system for Mendix: design tokens, custom components, and the documentation other developers needed to use them without asking me.',
      'The interesting part was client-specific runtime theming. Instead of compiling a stylesheet per customer, the theme is a set of tokens swapped in while the app runs, so one deployment can wear many brands.',
      'This page runs on the same idea. Every colour, font and corner on it reads from a token. Go ahead and re-brand me.',
    ],
    facts: [
      ['Role', 'Software Engineer Intern'],
      ['Built', 'Design tokens, custom Mendix components, runtime theming'],
      ['Also', 'Testing, debugging, usage docs'],
    ],
    skills: ['mendix', 'css', 'javascript'],
    links: [{ label: 'TRIMM_DesignSystem on GitHub', href: gh('TRIMM_DesignSystem') }],
    demo: { id: 'theming', caption: 'Live: these tokens drive the whole page' },
  },

  gomeddo: {
    kicker: 'GoMeddo · Feb – Jul 2024',
    title: 'Examples that make an SDK click',
    lede: 'Docs tell you what an SDK does. A working example shows you.',
    body: [
      'GoMeddo is a booking platform built on Salesforce. My job was the developer’s first five minutes: frontend example implementations on top of the GoMeddo JavaScript SDK that people could clone, run and learn from.',
      'That meant testing integrations until they were boring, writing the documentation alongside them, and checking with the SDK engineers whenever an example and the expected behaviour disagreed.',
      'Two of those examples are still live: room and facilities booking, and activity scheduling and registration.',
    ],
    facts: [
      ['Role', 'Frontend Development Intern'],
      ['Shipped', 'Reference implementations, reproducible demo setups, docs'],
    ],
    skills: ['javascript', 'html', 'css', 'salesforce', 'rest'],
    links: [
      { label: 'Room & facilities booking (live)', href: 'https://gomeddo-room-and-facilities-bookings.vercel.app' },
      { label: 'Activity scheduling (live)', href: 'https://gomeddo-activity-scheduling-and-registration.vercel.app' },
    ],
    demo: { id: 'booking', caption: 'A toy booking flow, SDK-call style' },
  },

  retail: {
    kicker: '2018 – 2021',
    title: 'Before the code: the front desk',
    lede: 'Most of what I know about users, I learned across a counter.',
    body: [
      'A salon reception desk, a fast-food counter and a hypermarket floor. Three jobs where the “user” is standing right in front of you and the feedback loop is immediate.',
      'A front desk is a scheduling system with no undo button, and the person it fails is standing right there. That is a big part of why booking flows, case intake and anything else people depend on get my full attention.',
    ],
    facts: [
      ['Receptionist', 'Twirls & Curls Ladies Salon, 2018 – 2019'],
      ['Crew Member', 'Chicking, 2020'],
      ['Store Assistant', 'Al Madina Hypermarket, 2021'],
    ],
    skills: [],
    demo: { id: 'receipt', caption: 'Itemised' },
  },

  codhas: {
    kicker: 'CODHAS · 2025',
    title: 'From paper files to a case system',
    lede: 'Their case files were on paper. Some of them are about people’s safety.',
    body: [
      'CODHAS is a human-rights and peacebuilding organisation in Congo. Every case they handled lived on paper. Our team built their first digital case management system and delivered the MVP in eight weeks.',
      'Two constraints shaped everything. Connectivity in the field isn’t a given, so the app works offline and syncs later. And case data is sensitive, so what you can see depends on who you are.',
      'I worked as a software engineer and as the team’s Scrum Master. The mobile app is React Native with Expo and TypeScript; the API is .NET 8 on Azure Functions.',
    ],
    facts: [
      ['Role', 'Software Engineer & Scrum Master'],
      ['Timeline', 'MVP in 8 weeks'],
      ['Core', 'Secure entry, offline use, role-based access, reporting'],
    ],
    skills: ['typescript', 'react', 'csharp', 'azure', 'rest', 'scrum'],
    links: [
      { label: 'codhas-react', href: gh('codhas-react') },
      { label: 'codhas-api', href: gh('codhas-api') },
    ],
    demo: { id: 'cases', caption: 'Go offline. Switch roles. Watch what changes.' },
  },

  one2many: {
    kicker: 'One2many · 2023',
    title: 'Teaching a chatbot new languages',
    lede: 'Same bot, more people who can talk to it.',
    body: [
      'One2many had an existing chatbot written in Flutter. I refactored it so it could run on AI models for other languages, instead of being tied to one.',
      'Around the code I wrote the plan of approach, a technical and a functional design, and a research report on the model options.',
      'Below is a much smaller bot. It only knows about me, but it speaks two languages.',
    ],
    facts: [['Stack', 'Flutter, Dart']],
    skills: ['flutter', 'dart', 'rest'],
    demo: { id: 'chatbot', caption: 'Ask it something. Switch the language model.' },
  },

  parantion: {
    kicker: 'Parantion · 2023',
    title: 'Feedback, in real time',
    lede: 'A document viewer where the feedback shows up while you read.',
    body: [
      'Scorion is used by medical schools to give students feedback on practical assignments. I built a new feature for it: a collaborative document viewer, where supervisors and students work in the same text at the same time.',
      'Edits travel as Quill Deltas over Socket.IO, documents are stored in MongoDB, and IndexedDB keeps a local copy so the viewer survives a flaky connection.',
      'Try it below. Select some text and leave me feedback. A simulated supervisor is already in there.',
    ],
    facts: [['Stack', 'React, Quill / Quill Delta, Socket.IO, MongoDB, IndexedDB']],
    skills: ['react', 'javascript', 'node'],
    demo: { id: 'review', caption: 'Select text to comment' },
  },

  defuse: {
    kicker: 'System programming',
    title: 'A bomb on an Arduino',
    lede: 'An escape room where the clock is real and the puzzles are in C++.',
    body: [
      'A physical bomb-defusal game: a countdown, a morse code module, a radio-frequency puzzle, an odd-or-even challenge and a bank of LEDs, all running at once on one microcontroller.',
      'The fun part was making the modules run side by side on a board that doesn’t really do concurrency. Each module is a time-sliced thread (via ArduinoThread), and the morse module plays dots and dashes at different pitches, high for dots and low for dashes, so ears can tell them apart.',
      'Here’s that morse module, pitches included. Read the blinks (or listen), type the word, beat the clock.',
    ],
    facts: [['Stack', 'C++, Arduino, ArduinoThread']],
    skills: ['cpp'],
    links: [{ label: 'Bomb-Defusal-Game on GitHub', href: gh('Bomb-Defusal-Game') }],
    demo: { id: 'defuse', caption: 'Morse module · 30 seconds' },
  },

  chat: {
    kicker: 'Internet technology',
    title: 'A chat server with its own protocol',
    lede: 'I wrote the protocol before I wrote the code.',
    body: [
      'A client–server chat application in Java on plain sockets. Before any code, I specified a text protocol: ENTER to join, BROADCAST_REQ to talk to everyone, PM_REQ for private messages, and RPS_REQ to challenge someone to rock-paper-scissors.',
      'It also handles file transfer between users, which is where a protocol stops being a list of commands and starts being a state machine.',
    ],
    facts: [['Stack', 'Java, TCP sockets, custom protocol']],
    skills: ['java'],
    links: [{ label: 'Client-Server-Chat on GitHub', href: gh('Client-Server-Chat') }],
    demo: { id: 'protocol', caption: 'Send a few commands to the server' },
  },

  webapps: {
    kicker: 'Web apps',
    title: 'A forum and an auction house',
    lede: 'Two classics, because roles and permissions are where web apps get real.',
    body: [
      'Rizel’s Fun Forum has three kinds of users (admins, post creators and readers) and a moderation flow where posts are approved before readers see them. It runs on Spring Boot with an embedded H2 database behind a REST API.',
      'The auction site lets users register, list items and bid against a clock, with an admin panel on top. The client is Svelte with Tailwind CSS, the server Node.js with Express.',
    ],
    skills: ['java', 'javascript', 'node', 'rest', 'sql', 'html', 'css'],
    links: [
      { label: 'Web-Forum', href: gh('Web-Forum') },
      { label: 'Auction-Website', href: gh('Auction-Website') },
    ],
  },

  saxion: {
    kicker: 'Saxion · 2021 – 2026',
    title: 'Software Engineering, the long way round',
    lede: 'Five years, a lot of Java, and a minor in Digital Intelligence.',
    body: [
      'ICT with a Software Engineering major at Saxion University of Applied Sciences, finished with a minor in Digital Intelligence (grade 8).',
      'Alongside the client projects on this CV the degree meant object-oriented programming, complex data structures, refactoring legacy code, networking and DevOps practice, most of it in Java. Before Saxion I finished an Extended Diploma in Computer & Information Sciences at UK College of Business and Computing, with a triple distinction.',
    ],
    skills: ['java', 'bash'],
    links: [{ label: 'Uni projects on GitHub', href: 'https://github.com/rizelthms?tab=repositories' }],
  },
}
