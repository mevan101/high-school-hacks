export const divisions = [
  {
    id: 'juniors',
    name: 'Juniors',
    grades: '6–8',
    lead: 'Never written a line of code? Good. Start here.',
    builds: [
      ['Games', 'A maze, a quiz, a cricket game where the umpire is always wrong.'],
      ['Interactive stories', 'Your reader picks what happens next. You decide how bad the bad ending is.'],
      ['Creative web and AI toys', 'Small, strange things people play with for five minutes and then show a friend.'],
    ],
    help: 'Mentors sit with junior teams and work through problems hands-on. You bring the idea and they help you get it running.',
  },
  {
    id: 'seniors',
    name: 'Seniors',
    grades: '9–12',
    lead: 'Pick a real problem and ship something that works.',
    builds: [
      ['AI', 'Train a model or build on one, then show us where it fails.'],
      ['Web and mobile', 'An app your school, your family or your street would open twice.'],
      ['Hardware', 'Sensors, motors, boards, tape. If it moves or beeps, bring it.'],
    ],
    help: 'Mentors help you get unstuck, and workshops cover the basics if this is your first hackathon. Beginners are welcome in this division too.',
  },
];

export const events = [
  ['Expo demos', 'Judging works like a science fair. You stand at your table, people walk up, you show them the thing. No three-hour pitch marathon.'],
  ['Hardware & AI petting zoo', 'A table of gadgets and models you are allowed to poke.'],
  ['UI & meme speedruns', 'One prompt, one short timer, everyone watching your screen.'],
  ['Live mini-games', 'For when your code is compiling, or when it has stopped compiling.'],
  ['Sticker trading', 'Bring some, swap some, cover your laptop.'],
  ['Instant photo booth', 'Go in with your team, come out with a strip of photos.'],
  ['Workshops', 'Short beginner sessions you can use in your project the same day.'],
];

export const safeguarding = [
  ['What time does the Dhaka event run?', 'Daytime only, on both days. There is no overnight session, so students in grades 6 to 8 can take part with your approval.'],
  ['Do you need my permission?', 'Yes. Every student under 18 needs a consent form signed by a parent or guardian before the finals.'],
  ['Can a teacher come along?', 'Yes. Schools can send chaperones with their students.'],
  ['What does it cost?', 'Nothing. Registration, the online qualifier and the finals are all free.'],
  ['What are the rules on behaviour?', 'A Code of Conduct applies to students, mentors, organizers and sponsors. It will be published here before registration opens.'],
];

export const tiers = [
  ['Title', 'The lead partner for the whole festival, from the online qualifier to the Dhaka finals.'],
  ['Gold', 'Backs the full event across both divisions.'],
  ['Track / Challenge', 'Puts a theme or problem in front of students who choose to build for it.'],
  ['In-kind / Credits', 'Gives things instead of money, such as hardware, software credits, space, food or printing.'],
];

export const faq = [
  ['Students', [
    ['I have never coded. Can I still join?', 'Yes. The event is built for beginners, with workshops and mentors in both divisions.'],
    ['Which division am I in?', 'Grades 6 to 8 are Juniors. Grades 9 to 12 are Seniors.'],
    ['Do I have to live in Dhaka?', 'No. The first stage is online and open to students from all 64 districts. Only the 200 finalists come to Dhaka.'],
    ['When is it?', 'Between July and September 2027. We will post exact dates here once they are fixed.'],
  ]],
  ['Parents', [
    ['Is there any fee at any stage?', 'No. It is free to register, free to compete and free to attend the finals.'],
    ['My child is in grade 6. Is that too young?', 'No. Grade 6 is where the Junior division starts, and the finals are daytime-only so younger students can attend with your approval.'],
  ]],
  ['Teachers', [
    ['Can several students from my school take part?', 'Yes. Any student in grades 6 to 12 can register for the online qualifier.'],
    ['Can I come to the finals with them?', 'Yes. School chaperones are welcome in Dhaka.'],
  ]],
  ['Teen organizers', [
    ['Who runs this?', 'Students in grades 11 and 12 from across Bangladesh, advised by the team behind Machine Learning Bangladesh.'],
    ['Can I help organize?', 'Yes, if you are in grade 11 or 12. You can be from any district.'],
  ]],
] as [string, [string, string][]][];
