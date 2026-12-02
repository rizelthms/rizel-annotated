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
    kicker: 'Hi, I’m Rizel',
    title: 'Indian, grew up in the UAE, living in the Netherlands',
    lede: 'Three places. You’ll find a bit of each on this page.',
    body: [
      'I’m Indian. I was born and grew up in the UAE, and my first jobs were there: a salon reception desk, a fast-food counter and a supermarket. In 2021 I moved to the Netherlands to study at Saxion, and I’ve lived here since.',
      'Growing up between cultures taught me that people expect things to work in different ways. That helps a lot when you build things for other people.',
      'These days I work as a software engineer at IACT. Outside work you’ll usually find me at home, crocheting or reading.',
      'The flags on the envelope, the boarding pass and the hello that keeps changing language are all little nods to where I come from.',
    ],
    skills: [],
  },

  iact: {
    kicker: 'IACT · now',
    title: 'Where I work now',
    lede: 'Happy at IACT.',
    body: [
      'I work as a software engineer at IACT in the Netherlands. I’m not looking for a new job.',
      'I still like meeting people and hearing about what they’re building. The postcard at the bottom is the easiest way to reach me.',
    ],
    skills: [],
  },

  about: {
    kicker: 'About me',
    title: 'Reliable and detail-oriented',
    lede: 'Everyone says this. So I tried to show it instead.',
    body: [
      'You can open every story with just a keyboard: press Tab to reach a line, then Enter.',
      'If your device is set to reduce motion, the page calms down. It remembers which stories you’ve read. It still works as a normal CV without JavaScript, and if you print it you get a clean, plain CV.',
      'Small things, but small things are what this line is about.',
    ],
    skills: ['html', 'css', 'typescript'],
  },

  trimm: {
    kicker: 'TRIMM · Apr 2025 – Jan 2026',
    title: 'One app, many looks',
    lede: 'A new client could get their own colours without anyone rebuilding the app.',
    body: [
      'At TRIMM I built a design system for Mendix apps: a shared set of colours, fonts and parts, plus the guides other developers needed to use them on their own.',
      'The fun part was theming. Each client’s look is a small set of settings that the app swaps in while it runs, so one app can look different for each customer.',
      'This page works the same way. Try changing its colours below.',
    ],
    facts: [
      ['Role', 'Software Engineer Intern'],
      ['Built', 'A design system, custom Mendix components, live theming'],
      ['Also', 'Testing, fixing bugs, writing guides'],
    ],
    skills: ['mendix', 'css', 'javascript'],
    links: [{ label: 'TRIMM_DesignSystem on GitHub', href: gh('TRIMM_DesignSystem') }],
    demo: { id: 'theming', caption: 'Change the colours of this whole page' },
  },

  gomeddo: {
    kicker: 'GoMeddo · Feb – Jul 2024',
    title: 'Examples that help developers get started',
    lede: 'A working example teaches more than a page of docs.',
    body: [
      'GoMeddo makes booking software on Salesforce. I built example apps on top of their JavaScript toolkit, so other developers could copy one, run it and see how it works.',
      'I tested them a lot, wrote the guides that go with them, and checked with GoMeddo’s engineers whenever something didn’t behave the way it should.',
      'Two of them are still online: one for booking rooms, one for signing up to activities.',
    ],
    facts: [
      ['Role', 'Frontend Development Intern'],
      ['Made', 'Example apps, demo setups, guides'],
    ],
    skills: ['javascript', 'html', 'css', 'salesforce', 'rest'],
    links: [
      { label: 'Room booking example (live)', href: 'https://gomeddo-room-and-facilities-bookings.vercel.app' },
      { label: 'Activity sign-up example (live)', href: 'https://gomeddo-activity-scheduling-and-registration.vercel.app' },
    ],
    demo: { id: 'booking', caption: 'Try a small booking' },
  },

  retail: {
    kicker: '2018 – 2021',
    title: 'Before coding: the front desk',
    lede: 'I learned a lot about people from working behind a counter.',
    body: [
      'A salon reception desk, a fast-food counter and a supermarket. In all three, the customer is right in front of you, and you know straight away if something went wrong.',
      'A double booking at a salon can’t be undone, and the person it hurts is standing right there. That’s why I care so much about getting bookings and forms right.',
    ],
    facts: [
      ['Receptionist', 'Twirls & Curls Ladies Salon, 2018 – 2019'],
      ['Crew Member', 'Chicking, 2020'],
      ['Store Assistant', 'Al Madina Hypermarket, 2021'],
    ],
    skills: [],
    demo: { id: 'receipt', caption: 'What those jobs taught me' },
  },

  codhas: {
    kicker: 'CODHAS · 2025',
    title: 'From paper files to an app',
    lede: 'Their case files were on paper, and some of them are about people’s safety.',
    body: [
      'CODHAS is a human-rights group in Congo. They kept every case on paper. Our team built their first app for it, and we had a working version in eight weeks.',
      'Two things shaped it. The internet isn’t always there, so the app works offline and catches up later. And the cases are sensitive, so people only see what their role allows.',
      'I was a developer and also the team’s Scrum Master. The phone app is built with React Native, and the server runs on Azure.',
    ],
    facts: [
      ['Role', 'Software Engineer & Scrum Master'],
      ['Time', 'First version in 8 weeks'],
      ['Main parts', 'Safe case entry, works offline, access by role, reports'],
    ],
    skills: ['typescript', 'react', 'csharp', 'azure', 'rest', 'scrum'],
    links: [
      { label: 'codhas-react', href: gh('codhas-react') },
      { label: 'codhas-api', href: gh('codhas-api') },
    ],
    demo: { id: 'cases', caption: 'Go offline, switch roles and see what changes' },
  },

  one2many: {
    kicker: 'One2many · 2023',
    title: 'A chatbot that speaks more languages',
    lede: 'Same bot, more people who can talk to it.',
    body: [
      'One2many had a chatbot built in Flutter. I changed it so it could use AI models for other languages, not just one.',
      'I also wrote the plan, the designs and a short report comparing the AI models we could use.',
      'Below is a much smaller bot. It only knows about me, but it speaks English and Dutch.',
    ],
    facts: [['Built with', 'Flutter, Dart']],
    skills: ['flutter', 'dart', 'rest'],
    demo: { id: 'chatbot', caption: 'Ask it something' },
  },

  parantion: {
    kicker: 'Parantion · 2023',
    title: 'Feedback while you read',
    lede: 'Teachers and students working on the same document at the same time.',
    body: [
      'Medical schools use Scorion to give students feedback. I built a new part of it: a document viewer where a teacher and a student can read and comment at the same time.',
      'Changes show up for everyone straight away, and the viewer keeps a copy on your device so it still works if the connection drops.',
      'Try it below: select some text and leave a comment. A pretend teacher is already there.',
    ],
    facts: [['Built with', 'React, Quill, Socket.IO, MongoDB, IndexedDB']],
    skills: ['react', 'javascript', 'node'],
    demo: { id: 'review', caption: 'Select some text to comment' },
  },

  defuse: {
    kicker: 'School project',
    title: 'A bomb game on an Arduino',
    lede: 'An escape-room game with a real countdown, built in C++.',
    body: [
      'A real, physical game: against a countdown, you solve a Morse code puzzle, a radio puzzle, an odd-or-even puzzle and a row of lights, all running at once on one small board.',
      'The hard part was getting all the puzzles to run together on a board that can really only do one thing at a time. The Morse puzzle beeps high for dots and low for dashes, so you can hear the difference.',
      'Here’s the Morse puzzle. Watch the light (or listen), type the word and beat the clock.',
    ],
    facts: [['Built with', 'C++, Arduino']],
    skills: ['cpp'],
    links: [{ label: 'Bomb-Defusal-Game on GitHub', href: gh('Bomb-Defusal-Game') }],
    demo: { id: 'defuse', caption: 'The Morse puzzle' },
  },

  chat: {
    kicker: 'School project',
    title: 'A chat app with its own rules',
    lede: 'I wrote down how it should talk before I wrote any code.',
    body: [
      'A chat app in Java. Before coding, I wrote the list of messages the app and the server send each other: one to join, one to talk to everyone, one for private messages, and one to challenge someone to rock-paper-scissors.',
      'You can also send files to each other, which was the trickiest part to get right.',
    ],
    facts: [['Built with', 'Java']],
    skills: ['java'],
    links: [{ label: 'Client-Server-Chat on GitHub', href: gh('Client-Server-Chat') }],
    demo: { id: 'protocol', caption: 'Send the server a few messages' },
  },

  webapps: {
    kicker: 'Websites',
    title: 'A forum and an auction site',
    lede: 'Two websites where different people are allowed to do different things.',
    body: [
      'Rizel’s Fun Forum has admins, writers and readers. Admins approve posts before readers see them. It’s built with Java and Spring Boot.',
      'The auction site lets people sign up, put items up for sale and bid before time runs out, with an admin page on top. It’s built with Svelte and Node.js.',
    ],
    skills: ['java', 'javascript', 'node', 'rest', 'sql', 'html', 'css'],
    links: [
      { label: 'Web-Forum', href: gh('Web-Forum') },
      { label: 'Auction-Website', href: gh('Auction-Website') },
    ],
  },

  saxion: {
    kicker: 'Saxion · 2021 – 2026',
    title: 'Studying software engineering',
    lede: 'Five years, a lot of Java, and a minor in Digital Intelligence.',
    body: [
      'I studied ICT, Software Engineering, at Saxion University of Applied Sciences, with a minor in Digital Intelligence (I got an 8).',
      'Besides the client projects on this CV, I learned a lot of Java, how to clean up old code, how networks work and how teams ship software. Before Saxion I did an Extended Diploma in Computer & Information Sciences at UK College of Business and Computing and got a triple distinction.',
    ],
    skills: ['java', 'bash'],
    links: [{ label: 'My school projects on GitHub', href: 'https://github.com/rizelthms?tab=repositories' }],
  },
}
