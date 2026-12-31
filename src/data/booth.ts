// Names for everything in the booth, shared by the page and its script.
export const cameras = [
  ['plain', 'Everyday'], ['rickshaw', 'Rickshaw'], ['instant', 'Instant'], ['studio', 'Old studio'],
  ['toy', 'Toy'], ['cinema', 'Cinema'], ['tape', 'Camcorder'], ['print', 'Two-ink print'],
] as const;
export const props = {
  Face: [['cinema', 'Cinema shades'], ['round', 'Round glasses'], ['stars', 'Star shades'], ['moustache', 'Moustache'], ['tiger', 'Tiger face'], ['phones', 'Headphones']],
  Head: [['crown', 'Crown'], ['mathal', 'Bamboo mathal'], ['gamcha', 'Gamcha headband'], ['party', 'Party hat'], ['petals', 'Flower crown'], ['cap', 'Rickshaw cap']],
  Hold: [['garland', 'Garland'], ['tea', 'Glass of tea'], ['fuchka', 'Fuchka'], ['ilish', 'Ilish'], ['laptop', 'Laptop'], ['bell', 'Rickshaw bell']],
  Stickers: [['wow', 'বাহ!'], ['hack', 'হ্যাকাথন!'], ['badge', '৬৪ badge'], ['flower', 'Painted flower'], ['lotus', 'Lotus'], ['doel', 'Doel'], ['peacock', 'Peacock'], ['star', 'Star']],
} as const;
export const backdrops = [['stripes', 'Stripes'], ['village', 'River village'], ['peacocks', 'Peacocks'], ['lotuspond', 'Lotus pond'], ['moon', 'Night river'], ['cinema', 'Film poster'], ['city', 'Dhaka']] as const;
export const layouts = [['strip', 'Long strip'], ['square', 'Square'], ['card', 'Postcard']] as const;
/** Three frames on top of the eight rickshaw patterns. */
export const extraFrames = [['kantha', 'Kantha stitch'], ['film', 'Film'], ['white', 'Plain white']] as const;
