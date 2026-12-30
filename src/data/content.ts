export const divisions = [
  {
    id: 'juniors',
    name: 'Juniors',
    grades: '6–8',
    lead: 'Never written a line of code? Good. Start here.',
    builds: [
      ['Games', 'A maze, a quiz, a cricket match with a terrible umpire.'],
      ['Interactive stories', 'Your reader picks what happens next.'],
      ['Web and AI toys', 'Small, strange, and hard to put down.'],
    ],
    help: 'You bring the idea. A mentor sits with you and helps get it running.',
  },
  {
    id: 'seniors',
    name: 'Seniors',
    grades: '9–12',
    lead: 'Pick a real problem and ship something that works.',
    builds: [
      ['AI', 'Train a model, then show us where it fails.'],
      ['Web and mobile', 'An app your street would open twice.'],
      ['Hardware', 'If it moves or beeps, bring it.'],
    ],
    help: 'Stuck? There are mentors. First hackathon? You’re welcome here too.',
  },
];

/** Name, what it is, and for the toys you can open: the button's words and the page. */
export const events: [string, string, [string, string]?][] = [
  ['Expo demos', 'Like a science fair. People walk up, you show them the thing.'],
  ['Hardware and AI petting zoo', 'Gadgets and models you’re allowed to poke.'],
  ['UI and meme speedruns', 'One prompt, one short timer, everyone watching.', ['Beat the clock', 'play/#clock']],
  ['Live mini-\u2060games', 'For when your code has stopped compiling.', ['Enter the game zone', 'play/']],
  ['Sticker trading', 'Bring some, swap some, cover your laptop.'],
  ['Instant photo booth', 'Go in with your team, come out with a photo.', ['Open the photo booth', 'booth/']],
  ['Workshops', 'Learn it in the morning, use it the same day.'],
];

export const safeguarding = [
  ['Daytime only', 'No overnight session, on either day.'],
  ['Teachers can come', 'Schools can send chaperones with their students.'],
  ['Photos are your choice', 'The consent form asks about photos separately. Saying no changes nothing else.'],
  ['Free, all of it', 'Registration, the online qualifier and the finals.'],
  ['One Code of Conduct', 'It covers students, mentors, organizers and sponsors, and will be published here before registration opens.'],
];

/** What a parent or guardian agrees to. English first, Bangla second. Used on /join/ and on the printed form. */
export const consent = {
  guardian: ['I am this student’s parent or legal guardian.', 'আমি এই শিক্ষার্থীর মা, বাবা বা আইনগত অভিভাবক।'],
  takePart: ['They may register and take part in the online qualifier.', 'সে নিবন্ধন করতে এবং অনলাইন বাছাই পর্বে অংশ নিতে পারবে।'],
  finals: ['If they are invited to Dhaka, I will sign the consent form before the finals.', 'ঢাকায় আমন্ত্রণ পেলে চূড়ান্ত পর্বের আগে আমি সম্মতিপত্রে সই করব।'],
};
export const formTerms = [
  ['I am this student’s parent or legal guardian.', 'আমি এই শিক্ষার্থীর মা, বাবা বা আইনগত অভিভাবক।'],
  ['They may take part in the online qualifier and, if invited, the two daytime final days in Dhaka.', 'সে অনলাইন বাছাই পর্বে এবং আমন্ত্রণ পেলে ঢাকায় দুই দিনের দিনব্যাপী চূড়ান্ত পর্বে অংশ নিতে পারবে।'],
  ['They will follow the Code of Conduct.', 'সে আচরণবিধি মেনে চলবে।'],
  ['In an emergency, organizers may call me on the number above and get medical help.', 'জরুরি অবস্থায় আয়োজকরা উপরের নম্বরে আমাকে ফোন করতে এবং চিকিৎসার ব্যবস্থা নিতে পারবেন।'],
  ['I can withdraw this consent at any time by writing to info@mlbangladesh.org.', 'আমি যেকোনো সময় info@mlbangladesh.org ঠিকানায় লিখে এই সম্মতি প্রত্যাহার করতে পারি।'],
];

/** Name, what it means, then the picture in public/stills/ and its size. */
export const tiers = [
  ['Title', 'Lead partner, from the online qualifier to the finals.', 'tent', 700, 640],
  ['Gold', 'Backs the full event, both divisions.', 'stage', 760, 640],
  ['Track / Challenge', 'Sets a problem that students can choose to build for.', 'puzzle', 760, 520],
  ['In-kind / Credits', 'Hardware, software credits, space, food or printing.', 'supplies', 760, 600],
] as const;

export const faq = [
  ['Students', [
    ['I have never coded. Can I still join?', 'Yes. The event is built for beginners, with workshops and mentors in both divisions.'],
    ['Which division am I in?', 'Grades 6 to 8 are Juniors. Grades 9 to 12 are Seniors.'],
    ['Do I have to live in Dhaka?', 'No. The first stage is online and open to students from all 64 districts. Only the 200 finalists come to Dhaka.'],
    ['When is it?', 'Between July and September 2027. We will post exact dates here once they are fixed.'],
  ]],
  ['Parents', [
    ['Do you need my permission?', 'Yes. Every student under 18 needs a parent or guardian to agree before they register, and to sign the consent form before the finals.'],
    ['Can I change my mind?', 'Yes. Email info@mlbangladesh.org at any time to withdraw your consent.'],
    ['Is there any fee at any stage?', 'No. It is free to register, free to compete and free to attend the finals.'],
    ['My child is in grade 6. Is that too young?', 'No. Grade 6 is where the Junior division starts, and the finals are daytime-only so younger students can attend with your approval.'],
  ]],
  ['Teachers', [
    ['Can several students from my school take part?', 'Yes. Any student in grades 6 to 12 can register for the online qualifier.'],
    ['Can I come to the finals with them?', 'Yes. School chaperones are welcome in Dhaka.'],
  ]],
  ['Student crew', [
    ['Who runs this?', 'It is organized by Machine Learning Bangladesh and led by young people from high schools and colleges.'],
    ['Can I help organize?', 'Yes. We are looking for high school and college students, from any district. Applications will open on this page.'],
  ]],
] as [string, [string, string][]][];
