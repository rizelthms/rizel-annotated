/** The stories in Dutch. Skills, links and demos come from stories.ts; only the words change. */
import type { Story } from './stories'

type Words = Pick<Story, 'kicker' | 'title' | 'lede' | 'body'> & {
  facts?: Story['facts']
  /** Link labels, in the same order as the English links. */
  links?: string[]
  demo?: string
}

export const storiesNl: Record<string, Words> = {
  roots: {
    kicker: 'Hoi, ik ben Rizel',
    title: 'Indiaas, opgegroeid in de VAE, wonend in Nederland',
    lede: 'Drie plekken. Op deze pagina vind je van elk een stukje.',
    body: [
      'Ik ben Indiaas. Ik ben geboren en opgegroeid in de VAE, en daar had ik ook mijn eerste banen: aan de balie van een salon, achter de toonbank van een fastfoodzaak en in een supermarkt. In 2021 verhuisde ik naar Nederland om te studeren aan Saxion, en sindsdien woon ik hier.',
      'Opgroeien tussen culturen leerde me dat mensen verwachten dat dingen op verschillende manieren werken. Daar heb je veel aan als je dingen bouwt voor anderen.',
      'Nu werk ik als software engineer bij IACT. Buiten werk zit ik meestal thuis te haken of te lezen.',
      'De vlaggen op de envelop, de instapkaart en de hallo die steeds van taal wisselt zijn kleine knipoogjes naar waar ik vandaan kom.',
    ],
  },

  iact: {
    kicker: 'IACT · nu',
    title: 'Waar ik nu werk',
    lede: 'Blij bij IACT.',
    body: [
      'Ik werk als software engineer bij IACT in Nederland. Ik zoek geen nieuwe baan.',
      'Ik vind het nog steeds leuk om mensen te ontmoeten en te horen waar ze aan bouwen. Via de ansichtkaart onderaan bereik je me het makkelijkst.',
    ],
  },

  about: {
    kicker: 'Over mij',
    title: 'Betrouwbaar en precies',
    lede: 'Dat zegt iedereen. Dus ik probeerde het te laten zien.',
    body: [
      'Je kunt elk verhaal openen met alleen een toetsenbord: druk op Tab om bij een regel te komen en dan op Enter.',
      'Staat je apparaat op minder beweging, dan wordt de pagina rustiger. Hij onthoudt welke verhalen je al hebt gelezen. Zonder JavaScript werkt hij nog gewoon als cv, en als je hem print krijg je een strak, simpel cv.',
      'Kleine dingen, maar daar gaat deze regel juist over.',
    ],
  },

  trimm: {
    kicker: 'TRIMM · apr 2025 – jan 2026',
    title: 'Eén app, veel looks',
    lede: 'Een nieuwe klant kreeg zijn eigen kleuren zonder dat iemand de app opnieuw hoefde te bouwen.',
    body: [
      'Bij TRIMM bouwde ik een design system voor Mendix-apps: een gedeelde set kleuren, lettertypes en onderdelen, plus de handleidingen die andere developers nodig hadden om het zelf te gebruiken.',
      'Het leukste was het thema. De look van elke klant is een klein setje instellingen dat de app inwisselt terwijl hij draait, zodat één app er voor elke klant anders uit kan zien.',
      'Deze pagina werkt net zo. Probeer hieronder de kleuren maar te veranderen.',
    ],
    facts: [
      ['Rol', 'Software Engineer (stage)'],
      ['Gebouwd', 'Een design system, eigen Mendix-componenten, live thema’s'],
      ['Ook', 'Testen, bugs oplossen, handleidingen schrijven'],
    ],
    links: ['TRIMM_DesignSystem op GitHub'],
    demo: 'Verander de kleuren van deze hele pagina',
  },

  gomeddo: {
    kicker: 'GoMeddo · feb – jul 2024',
    title: 'Voorbeelden die developers op weg helpen',
    lede: 'Een werkend voorbeeld leert je meer dan een pagina documentatie.',
    body: [
      'GoMeddo maakt boekingssoftware op Salesforce. Ik bouwde voorbeeldapps op hun JavaScript-toolkit, zodat andere developers er een konden kopiëren, starten en zien hoe het werkt.',
      'Ik testte ze veel, schreef de handleidingen erbij en overlegde met de engineers van GoMeddo als iets niet deed wat het moest doen.',
      'Twee ervan staan nog online: een voor het boeken van ruimtes, een voor het inschrijven op activiteiten.',
    ],
    facts: [
      ['Rol', 'Frontend Developer (stage)'],
      ['Gemaakt', 'Voorbeeldapps, demo’s, handleidingen'],
    ],
    links: ['Ruimtes boeken (live)', 'Inschrijven op activiteiten (live)'],
    demo: 'Probeer een kleine boeking',
  },

  retail: {
    kicker: '2018 – 2021',
    title: 'Voor het programmeren: de balie',
    lede: 'Achter een toonbank leerde ik veel over mensen.',
    body: [
      'Een salonbalie, een fastfoodtoonbank en een supermarkt. Bij alle drie staat de klant recht voor je, en je merkt meteen als er iets misgaat.',
      'Een dubbele boeking in een salon kun je niet terugdraaien, en degene die er last van heeft staat gewoon voor je. Daarom vind ik het zo belangrijk dat boekingen en formulieren kloppen.',
    ],
    facts: [
      ['Receptioniste', 'Twirls & Curls Ladies Salon, 2018 – 2019'],
      ['Crewmedewerker', 'Chicking, 2020'],
      ['Winkelmedewerker', 'Al Madina Hypermarket, 2021'],
    ],
    demo: 'Wat die banen me leerden',
  },

  codhas: {
    kicker: 'CODHAS · 2025',
    title: 'Van papieren dossiers naar een app',
    lede: 'Hun dossiers stonden op papier, en sommige gaan over de veiligheid van mensen.',
    body: [
      'CODHAS is een mensenrechtenorganisatie in Congo. Ze hielden elke zaak op papier bij. Ons team bouwde hun eerste app daarvoor, en na acht weken hadden we een werkende versie.',
      'Twee dingen bepaalden de app. Internet is er niet altijd, dus de app werkt offline en haalt later bij. En de zaken zijn gevoelig, dus mensen zien alleen wat hun rol toestaat.',
      'Ik was developer en ook de Scrum Master van het team. De telefoonapp is gebouwd met React Native, en de server draait op Azure.',
    ],
    facts: [
      ['Rol', 'Software Engineer & Scrum Master'],
      ['Tijd', 'Eerste versie in 8 weken'],
      ['Belangrijkste onderdelen', 'Veilige invoer, werkt offline, toegang per rol, rapportages'],
    ],
    demo: 'Ga offline, wissel van rol en kijk wat er verandert',
  },

  one2many: {
    kicker: 'One2many · 2023',
    title: 'Een chatbot die meer talen spreekt',
    lede: 'Dezelfde bot, meer mensen die ermee kunnen praten.',
    body: [
      'One2many had een chatbot gebouwd in Flutter. Ik paste hem aan zodat hij AI-modellen voor andere talen kon gebruiken, niet maar één.',
      'Ik schreef ook het plan, de ontwerpen en een kort rapport waarin ik de AI-modellen vergeleek die we konden gebruiken.',
      'Hieronder staat een veel kleinere bot. Hij weet alleen dingen over mij, maar hij spreekt Engels en Nederlands.',
    ],
    facts: [['Gebouwd met', 'Flutter, Dart']],
    demo: 'Vraag hem iets',
  },

  parantion: {
    kicker: 'Parantion · 2023',
    title: 'Feedback terwijl je leest',
    lede: 'Docenten en studenten tegelijk in hetzelfde document.',
    body: [
      'Medische opleidingen gebruiken Scorion om studenten feedback te geven. Ik bouwde er een nieuw onderdeel voor: een documentviewer waarin een docent en een student tegelijk kunnen lezen en reageren.',
      'Wijzigingen zie je meteen bij iedereen, en de viewer bewaart een kopie op je apparaat zodat hij blijft werken als de verbinding wegvalt.',
      'Probeer het hieronder: selecteer wat tekst en laat een opmerking achter. Er is al een nepdocent aanwezig.',
    ],
    facts: [['Gebouwd met', 'React, Quill, Socket.IO, MongoDB, IndexedDB']],
    demo: 'Selecteer tekst om te reageren',
  },

  defuse: {
    kicker: 'Schoolproject',
    title: 'Een bomspel op een Arduino',
    lede: 'Een escaperoomspel met een echte aftelklok, gebouwd in C++.',
    body: [
      'Een echt, fysiek spel: tegen de klok los je een morsepuzzel, een radiopuzzel, een even-of-oneven-puzzel en een rij lampjes op, allemaal tegelijk op één klein bordje.',
      'Het lastigste was om alle puzzels samen te laten draaien op een bordje dat eigenlijk maar één ding tegelijk kan. De morsepuzzel piept hoog voor punten en laag voor strepen, zodat je het verschil hoort.',
      'Hier is de morsepuzzel. Kijk naar het lampje (of luister), typ het woord en wees de klok te snel af.',
    ],
    facts: [['Gebouwd met', 'C++, Arduino']],
    links: ['Bomb-Defusal-Game op GitHub'],
    demo: 'De morsepuzzel',
  },

  chat: {
    kicker: 'Schoolproject',
    title: 'Een chatapp met eigen regels',
    lede: 'Ik schreef eerst op hoe hij moest praten, en pas daarna de code.',
    body: [
      'Een chatapp in Java. Voor ik ging programmeren schreef ik de lijst met berichten die de app en de server naar elkaar sturen: een om mee te doen, een om iedereen te bereiken, een voor privéberichten en een om iemand uit te dagen voor steen-papier-schaar.',
      'Je kunt elkaar ook bestanden sturen, en dat was het lastigste om goed te krijgen.',
    ],
    facts: [['Gebouwd met', 'Java']],
    links: ['Client-Server-Chat op GitHub'],
    demo: 'Stuur de server een paar berichten',
  },

  webapps: {
    kicker: 'Websites',
    title: 'Een forum en een veilingsite',
    lede: 'Twee websites waar verschillende mensen verschillende dingen mogen.',
    body: [
      'Rizel’s Fun Forum heeft beheerders, schrijvers en lezers. Beheerders keuren berichten goed voordat lezers ze zien. Het is gebouwd met Java en Spring Boot.',
      'Op de veilingsite kun je je aanmelden, spullen te koop zetten en bieden voordat de tijd om is, met een beheerpagina erbovenop. Hij is gebouwd met Svelte en Node.js.',
    ],
  },

  saxion: {
    kicker: 'Saxion · 2021 – 2026',
    title: 'Software engineering studeren',
    lede: 'Vijf jaar, heel veel Java en een minor Digital Intelligence.',
    body: [
      'Ik studeerde ICT, Software Engineering, aan Saxion Hogeschool, met een minor Digital Intelligence (ik haalde een 8).',
      'Naast de klantprojecten op dit cv leerde ik veel Java, hoe je oude code opruimt, hoe netwerken werken en hoe teams software opleveren. Voor Saxion deed ik een Extended Diploma in Computer & Information Sciences aan UK College of Business and Computing en haalde ik een triple distinction.',
    ],
    links: ['Mijn schoolprojecten op GitHub'],
  },
}
