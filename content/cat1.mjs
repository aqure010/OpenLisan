import { p, h, note, steps, list, table, cards, mouth, contrast, big, hear, aloud, L } from './blocks.mjs';
const starts = (l, n = 4) => [new RegExp(`^${l}[\\u064e\\u064f\\u0650]`), n];
const has = (l, n = 4) => [new RegExp(`.${l}\\u0651?[\\u064e\\u064f\\u0650\\u0652]`), n];

export default {
  id: 1, title: 'Letters and makhraj', stage: 1,
  about: 'Learn every Arabic letter, where in the mouth or throat it begins, and how to tell it from its neighbors.',
  weeks: ['The throat', 'Back and middle of the tongue', 'Tip of the tongue and lips', 'Open space, nose and qualities'],
  lessons: [
L('The script and the map of sounds', 'Know how Arabic runs on the page and the five areas its sounds come from.', [
  p('Arabic is read from **right to left**. It has 28 letters, or 29 if hamza is counted on its own as most Quran teachers do. There are no capital letters. The main letters are consonants, and most vowels are small marks above and below them. You will meet those marks in Category 2.'),
  p('This month is about one thing only: making each sound from its correct starting point. That starting point is called a **makhraj** (plural **makhārij**). Two letters can sound almost the same to a new ear and still begin in different places.'),
  h('Five areas'),
  mouth('jawf', 'halq1', 'halq2', 'halq3', 'wasat', 'ta', 'lips', 'khayshum'),
  table(['Area', 'Points inside it', 'What happens there'],
    ['Open space (al-jawf)', '1', 'Long vowels flow with nothing touching'],
    ['Throat (al-ḥalq)', '3', 'Six letters, from deep to high'],
    ['Tongue (al-lisān)', '10', 'Eighteen letters, from the root to the tip'],
    ['Lips (ash-shafatān)', '2', 'Four letters'],
    ['Nose (al-khayshūm)', '1', 'The hum called ghunnah']),
  p('That makes 17 points, following the count of the scholar Ibn al-Jazari. Some teachers group them slightly differently, but the sounds are the same.'),
  h('How to find any makhraj'),
  steps('Put a hamza with a short “a” before the letter: “aʾ…”.', 'Say the letter with no vowel after it, and hold or stop on it.', 'Notice where the sound stops or squeezes. That spot is the makhraj.'),
  note('Try it now with sounds you already own: “ab” ends at the lips, “al” ends at the front of the tongue, “ah” ends in the throat.'),
], [
  ['In which direction is Arabic read?', 'Right to left', 'Left to right', 'Top to bottom', 'Either way', 'Arabic runs right to left, and so does every line of the Quran.', 'letters'],
  ['What is a makhraj?', 'The place where a letter’s sound begins', 'A mark written above a letter', 'The name of a letter', 'A sign that tells you to stop', 'Makhraj means “place of exit”: the point the sound comes from.', 'makhraj'],
  ['How many main areas do the sounds come from?', 'Five', 'Two', 'Ten', 'Seventeen', 'Five areas hold the 17 separate points.', 'makhraj'],
  ['Which area holds the most letters?', 'The tongue', 'The throat', 'The lips', 'The nose', 'Eighteen letters are made with the tongue.', 'makhraj'],
  ['How do you test where a letter comes from?', 'Say it with no vowel after a hamza, and feel where it stops', 'Say its name as fast as you can', 'Whisper it', 'Write it several times', 'Stopping on the letter shows you the exact spot.', 'makhraj'],
  ['How many separate points are there in Ibn al-Jazari’s count?', '17', '5', '28', '10', 'One open space, three throat, ten tongue, two lip and one nasal point.', 'makhraj'],
  ['Which area holds three separate points?', 'The throat', 'The lips', 'The open space', 'The nose', 'Deep, middle and top.', 'makhraj'],
  ['What flows from the open space?', 'Long vowels', 'The hum', 'All the throat letters', 'The sound of {ب}', 'Nothing touches, so the voice simply flows.', 'makhraj'],
  ['Where does the sound stop when you say “ab”?', 'At the lips', 'In the throat', 'At the side of the tongue', 'In the nose', 'Both lips close.', 'makhraj'],
  ['Where does the sound stop when you say “al”?', 'At the front of the tongue', 'At the lips', 'In the throat', 'In the nose', 'The front of the tongue touches the gums.', 'makhraj'],
  ['How are most vowels written in Arabic?', 'As small marks above and below the letters', 'As capital letters', 'They are never written', 'As numbers', 'You will learn them in Category 2.', 'letters'],
  ['What is the hum in the nose called?', 'Ghunnah', 'Makhraj', 'Hamza', 'Alif', 'It comes from the nasal passage.', 'makhraj'],
  ['Which is the Arabic name of the throat area?', 'Al-ḥalq', 'Al-lisān', 'Al-khayshūm', 'Al-jawf', 'Al-lisān is the tongue, al-khayshūm the nose, al-jawf the open space.', 'makhraj'],
  ['Two letters sound almost the same to you. What should you compare first?', 'Where each one begins', 'How loud each one is', 'How each one is written', 'Their order in the alphabet', 'A different starting place is often the whole difference.', 'makhraj'],
  ['How many letters come from the lips?', 'Four', 'Two', 'Six', 'Ten', 'From two points.', 'makhraj'],
  ['What does the plural makhārij mean?', 'The starting points of the letters', 'The names of the letters', 'The vowels', 'The stop signs', 'One makhraj, many makhārij.', 'makhraj'],
]),

L('Deepest throat: hamza and hāʾ', 'Make a clean catch for ء and a clear breath for ه.', [
  p('The throat has three levels. We begin at the bottom, nearest the chest, with {ء} and {ه}.'),
  mouth('halq1'), cards('ءه'),
  p('Hamza is a full closure: everything stops, then opens. Hāʾ is the opposite: nothing closes and breath simply passes. Because hāʾ is so soft it is the easiest letter in Arabic to lose, especially at the end of a word.'),
  hear('Listen for hamza at the start', starts('أ')), hear('Listen for hāʾ at the start', starts('ه')),
  aloud('ءه', 'My hamza has a clear stop before the vowel', 'My hāʾ is breath only, with no scraping'),
], [
  ['Where do {ء} and {ه} begin?', 'The deepest part of the throat', 'The middle of the throat', 'The top of the throat', 'The lips', 'They sit at the bottom of the throat, nearest the chest.', 'makhraj'],
  ['Which English moment is closest to hamza?', 'The catch in the middle of “uh-oh”', 'The “h” in “hat”', 'The “a” in “father”', 'The “g” in “go”', 'Hamza is a complete stop at the vocal cords.', 'makhraj'],
  ['What is the most common mistake with {ه}?', 'Letting it disappear, especially at the end', 'Making it too loud', 'Rolling it', 'Saying it through the nose', 'It is soft, so it needs deliberate care.', 'makhraj'],
  ['What happens to the breath in {ء}?', 'It stops completely, then releases', 'It flows the whole time', 'It goes through the nose', 'It spreads over the tongue', 'A stop, then a release.', 'makhraj'],
], [['letters', 'ءه']]),

L('Middle throat: ʿayn and ḥāʾ', 'Squeeze the middle of the throat, with voice for ع and without for ح.', [
  p('One level up, at the middle of the throat, are {ع} and {ح}. English has neither, so expect this lesson to need several visits.'),
  mouth('halq2'), cards('عح'),
  p('They are partners. The squeeze is the same. The only difference is the **voice**: put your fingers on your throat and you will feel a buzz for ʿayn and none for ḥāʾ.'),
  steps('Breathe on a mirror to fog it: “haaa”.', 'Tighten the middle of the throat while you keep breathing. That is {ح}.', 'Keep the squeeze and add your voice. That is {ع}.'),
  hear('Listen for ʿayn', starts('ع')), hear('Listen for ḥāʾ', starts('ح')),
  aloud('عح', 'I felt the squeeze in the middle of my throat', 'My ḥāʾ did not scrape', 'My ʿayn did not turn into a hamza'),
], [
  ['Where do {ع} and {ح} begin?', 'The middle of the throat', 'The deepest part of the throat', 'The deepest part of the tongue', 'The nose', 'They are the middle level of the three throat levels.', 'makhraj'],
  ['What separates {ع} from {ح}?', 'ʿAyn has voice and ḥāʾ does not', 'They come from different places', 'ʿAyn is made with the lips', 'Ḥāʾ is longer', 'Same place, same squeeze; only the voice differs.', 'makhraj'],
  ['If your {ح} scrapes, what have you probably done?', 'Moved too high, toward {خ}', 'Moved too low, toward {ه}', 'Added voice', 'Closed your lips', 'Scraping belongs to khāʾ at the top of the throat.', 'makhraj'],
  ['If your {ع} stops completely, which letter has it become?', '{ء}', '{غ}', '{ق}', '{ح}', 'A full stop is hamza. ʿAyn lets the voice flow through.', 'makhraj'],
], [['letters', 'عح']]),

L('Top of the throat: ghayn and khāʾ', 'Make the scrape of خ and the voiced gargle of غ.', [
  p('At the top of the throat, where it meets the mouth, are {غ} and {خ}. They are another pair that differ only by voice.'),
  mouth('halq3'), cards('غخ'),
  p('Both are **heavy** letters: the back of the tongue rises and the sound fills the mouth. You will study heavy letters properly in week 4. For now, just let them sound full.'),
  hear('Listen for ghayn', [/^.?َ?غ[\u064e\u064f\u0650]/, 4]), hear('Listen for khāʾ', starts('خ')),
  aloud('غخ', 'My khāʾ scrapes gently, high in the throat', 'My ghayn is a gargle, not a hard “g”'),
], [
  ['Where do {غ} and {خ} begin?', 'The top of the throat, nearest the mouth', 'The middle of the throat', 'The middle of the tongue', 'The lower lip', 'They are the highest of the three throat levels.', 'makhraj'],
  ['Which of these has voice?', '{غ}', '{خ}', '{ح}', '{ه}', 'Ghayn is voiced. The other three are breath only.', 'makhraj'],
  ['Which mistake is common with {غ}?', 'Saying a hard “g”', 'Whispering it', 'Saying it with the lips', 'Making it too long', 'A “g” fully closes. Ghayn lets the sound continue.', 'makhraj'],
  ['Which sound is closest to {خ}?', 'The end of Scottish “loch”', 'The “k” in “kite”', 'The “h” in “hat”', 'The “sh” in “ship”', 'It is a continuous scrape, not a stop.', 'makhraj'],
], [['letters', 'غخ']]),

L('All six throat letters', 'Hear and produce the difference between the six, from bottom to top.', [
  p('You now have the whole throat: six letters on three levels.'),
  table(['Level', 'With voice or a stop', 'With breath only'], ['Deepest', '{ء}', '{ه}'], ['Middle', '{ع}', '{ح}'], ['Top', '{غ}', '{خ}']),
  mouth('halq1', 'halq2', 'halq3'),
  h('The pairs people confuse'),
  contrast('ءع', 'هح', 'حخ', 'عغ'),
  p('Work through the pairs slowly. Tap one, repeat it, then tap its partner. If two sound the same to you, go back to where each one **begins** rather than trying to copy the sound.'),
  steps('Say the breath letters going up: {ه} … {ح} … {خ}.', 'Say the others going up: {ء} … {ع} … {غ}.', 'Go back down. Feel each step in the throat.'),
  aloud('ءهعحغخ', 'I can feel three different heights', 'My {ه} and {ح} sound different when I play them back'),
], [
  ['Which three letters are breath only, from deepest to highest?', '{ه ح خ}', '{ء ع غ}', '{ح ه خ}', '{خ ح ه}', 'Deepest hāʾ, middle ḥāʾ, top khāʾ.', 'makhraj'],
  ['Which pair shares the same level?', '{ع} and {ح}', '{ء} and {ع}', '{ه} and {خ}', '{غ} and {ح}', 'ʿAyn and ḥāʾ are both from the middle.', 'makhraj'],
  ['You hear a soft breath with no squeeze at all. Which letter is it?', '{ه}', '{ح}', '{خ}', '{غ}', 'Ḥāʾ squeezes and khāʾ scrapes. Hāʾ does neither.', 'makhraj'],
  ['How many letters come from the throat?', 'Six', 'Three', 'Four', 'Eight', 'Two on each of three levels.', 'makhraj'],
], [['letters', 'ءهعحغخ']]),

L('Back of the tongue: qāf and kāf', 'Separate the deep ق from the lighter ك.', [
  p('Now we move into the mouth. The tongue has ten points, and we travel from its root to its tip. The deepest is {ق}; just in front of it is {ك}.'),
  mouth('qaf', 'kaf'), cards('قك'),
  p('To find qāf, say “k” and slide the contact back until it cannot go further. The sound drops and becomes hollow. Qāf is **heavy** and has no puff of breath. Kāf is **light** and carries a small breath.'),
  hear('Listen for qāf', starts('ق')), hear('Listen for kāf', starts('ك')),
  contrast('قك'),
  aloud('قك', 'My qāf is deeper than my kāf', 'My qāf has no puff of air'),
], [
  ['Which letter comes from the deepest part of the tongue?', '{ق}', '{ك}', '{ج}', '{غ}', 'Qāf is the first and deepest tongue letter.', 'makhraj'],
  ['Where is {ك} compared with {ق}?', 'Slightly further forward', 'Further back', 'In exactly the same place', 'At the lips', 'Kāf sits just in front of qāf.', 'makhraj'],
  ['Which one carries a light puff of breath?', '{ك}', '{ق}', 'Both', 'Neither', 'Qāf releases cleanly, without breath.', 'makhraj'],
  ['Which describes {ق}?', 'Heavy and deep', 'Light and breathy', 'Made with the lips', 'Said through the nose', 'The back of the tongue is high, so it sounds full.', 'makhraj'],
], [['letters', 'قك']]),

L('Middle of the tongue: jīm, shīn, yāʾ', 'Use the middle of the tongue in three different ways.', [
  p('Three letters share the middle of the tongue and the roof of the mouth. What changes is **how close** they get.'),
  mouth('wasat'), cards('جشي'),
  table(['Letter', 'Contact', 'Air'], ['{ج}', 'Firm: the sound stops', 'Held back, then released'], ['{ش}', 'Close, not touching', 'Spreads through the whole mouth'], ['{ي}', 'Near, relaxed', 'Flows smoothly with voice']),
  hear('Listen for jīm', starts('ج')), hear('Listen for shīn', starts('ش')), hear('Listen for yāʾ', starts('ي')),
  aloud('جشي', 'My jīm stops fully before it releases', 'My shīn spreads without rounding the lips'),
], [
  ['Which three letters come from the middle of the tongue?', '{ج ش ي}', '{ق ك ج}', '{س ش ص}', '{ل ن ر}', 'They share one point and differ in how close the tongue gets.', 'makhraj'],
  ['Which of the three lets air spread through the whole mouth?', '{ش}', '{ج}', '{ي}', 'None of them', 'That spreading quality belongs to shīn alone.', 'makhraj'],
  ['What goes wrong if {ج} sounds like the middle of “measure”?', 'The tongue did not close firmly', 'The lips were closed', 'It came from the throat', 'It was too heavy', 'Jīm needs firm contact, so no sound leaks before the release.', 'makhraj'],
  ['Which describes {ي}?', 'The tongue rises but does not touch', 'The tongue closes firmly', 'The lips close', 'The throat squeezes', 'It flows, as in “yes”.', 'makhraj'],
], [['letters', 'جشي']]),

L('Side of the tongue: ḍād', 'Find ض, the letter Arabic is famous for.', [
  p('{ض} is so distinctive that Arabic is often called “the language of ḍād”. Its makhraj is the **side** of the tongue pressed along the upper back teeth. You may use the left side, the right side, or both.'),
  mouth('dad'), cards('ض'),
  steps('Rest the tongue wide and flat in the mouth.', 'Raise the back of the tongue so the sound will be heavy.', 'Press one side along the upper molars and add voice.', 'Let the pressure travel forward along the side. Do not tap with the tip.'),
  p('It has two look-alikes. A heavy “d” uses the **tip** at the tooth roots. {ظ} uses the tip at the **edges** of the front teeth. Ḍād uses neither.'),
  hear('Listen for ḍād', starts('ض', 2), has('ض', 5)),
  contrast('ضد', 'ضظ'),
  note('Many learners need months for a comfortable ḍād. Aim for the correct place first. Ease comes later.'),
  aloud('ض', 'I felt the side of my tongue on my back teeth', 'The tip of my tongue was not doing the work'),
], [
  ['Which part of the tongue makes {ض}?', 'The side', 'The tip', 'The deepest part', 'The middle', 'The side presses along the upper back teeth.', 'makhraj'],
  ['Which teeth does {ض} use?', 'The upper back teeth', 'The edges of the upper front teeth', 'The lower front teeth', 'No teeth', 'The side of the tongue meets the upper molars.', 'makhraj'],
  ['If you make {ض} with the tip at the tooth roots, what do you get?', 'A heavy “d”', 'A correct ḍād', 'A {ل}', 'A {ك}', 'The tip at the tooth roots is the place of {ط د ت}.', 'makhraj'],
  ['Which side of the tongue may be used for {ض}?', 'Left, right or both', 'Only the left', 'Only the right', 'Neither', 'All three are accepted.', 'makhraj'],
], [['letters', 'ض', 6]]),

L('Front of the tongue: lām, nūn, rāʾ', 'Tell apart three neighbors at the gum line.', [
  p('Behind your upper front teeth is a ridge of gum. Three letters live there, very close together.'),
  mouth('lam', 'nun', 'ra'), cards('لنر'),
  table(['Letter', 'What the tongue does', 'Where the sound goes'], ['{ل}', 'Front edges and tip touch', 'Around the sides'], ['{ن}', 'Tip touches just below', 'Through the nose'], ['{ر}', 'Tip taps once', 'Over the tip']),
  p('Pinch your nose while holding “nnn”. It stops, because {ن} needs the nose. Now try “lll”. It continues, because {ل} does not.'),
  hear('Listen for lām', starts('ل')), hear('Listen for nūn', starts('ن')), hear('Listen for rāʾ', starts('ر')),
  aloud('لنر', 'My rāʾ is one light tap', 'My lām is light, not dark like “full”'),
], [
  ['Which of these sends its sound through the nose?', '{ن}', '{ل}', '{ر}', 'All three', 'Pinch your nose and nūn stops.', 'makhraj'],
  ['How should {ر} be made?', 'One light tap of the tip', 'A long roll', 'Curling the tongue without touching', 'From the throat', 'Its tendency to repeat must be controlled.', 'makhraj'],
  ['In {ل}, where does the sound pass?', 'Around the sides of the tongue', 'Through the nose', 'Over the lower lip', 'It does not pass at all', 'The front is blocked, so the sound goes around the sides.', 'makhraj'],
  ['Where do {ل ن ر} meet the mouth?', 'Around the gums of the upper front teeth', 'At the soft palate', 'At the lower teeth', 'At the lips', 'They are three neighboring points at the gum line.', 'makhraj'],
], [['letters', 'لنر']]),

L('Review: back, middle, side and front', 'Lock in the nine tongue letters so far.', [
  p('From back to front, you now have {ق}, {ك}, then {ج ش ي}, then {ض}, then {ل}, {ن}, {ر}.'),
  mouth('qaf', 'kaf', 'wasat', 'dad', 'lam', 'nun', 'ra'),
  h('Pairs to compare'), contrast('قك', 'جش', 'لن', 'لر', 'قغ', 'كخ'),
  p('The last two pairs cross the border between the throat and the tongue. {ق} and {ك} **close** completely. {غ} and {خ} never do.'),
  steps('Say all nine from back to front.', 'Say them from front to back.', 'Pick any one, say it with no vowel after a hamza, and name its place aloud.'),
  aloud('قكجشيضلنر', 'I can name the place of each letter as I say it'),
], [
  ['Which is the correct order from the back of the tongue to the front?', '{ق ك ج ل}', '{ل ج ك ق}', '{ك ق ل ج}', '{ج ق ك ل}', 'Deepest, back, middle, front.', 'makhraj'],
  ['What separates {ق} from {غ}?', '{ق} closes completely, {غ} keeps flowing', '{غ} is made with the lips', '{ق} has no voice at all', 'Nothing', 'Qāf is a stop. Ghayn is continuous.', 'makhraj'],
  ['Which letter uses the side of the tongue along the back teeth?', '{ض}', '{ل}', '{ش}', '{ر}', 'Only ḍād is made this way.', 'makhraj'],
  ['Which two letters are made just in front of the throat, at the back of the tongue?', '{ق} and {ك}', '{ج} and {ش}', '{ل} and {ن}', '{غ} and {خ}', 'The other back sounds, {غ خ}, belong to the throat.', 'makhraj'],
], [['letters', 'قكجشيضلنر']]),

L('Tooth roots: ṭāʾ, dāl, tāʾ', 'Make three stops from one place.', [
  p('Put the tip of your tongue where the upper front teeth meet the gum. Three letters stop the sound here: {ط}, {د} and {ت}.'),
  mouth('ta'), cards('طدت'),
  table(['Letter', 'Weight', 'Voice or breath'], ['{ط}', 'Heavy', 'No breath escapes'], ['{د}', 'Light', 'Voice'], ['{ت}', 'Light', 'A little breath']),
  p('English “t” and “d” are usually made slightly further back, on the ridge. In Arabic, come right down to the roots of the teeth.'),
  hear('Listen for ṭāʾ', starts('ط')), hear('Listen for dāl', starts('د')), hear('Listen for tāʾ', starts('ت')),
  contrast('طت', 'دت', 'دض'),
  aloud('طدت', 'My ṭāʾ sounds full and my tāʾ sounds thin', 'My tongue touched the tooth roots, not the ridge'),
], [
  ['Which three letters come from the roots of the upper front teeth?', '{ط د ت}', '{ظ ذ ث}', '{ص س ز}', '{ل ن ر}', 'Tip of the tongue at the tooth roots.', 'makhraj'],
  ['What turns {ت} into {ط}?', 'Raising the back of the tongue and stopping the breath', 'Adding a hum', 'Moving to the lips', 'Holding it longer', 'Same place, but heavy and with no breath.', 'makhraj'],
  ['Which of the three is heavy?', '{ط}', '{د}', '{ت}', 'All three', 'Only ṭāʾ raises the back of the tongue.', 'makhraj'],
  ['Which describes {د}?', 'Light, with voice', 'Heavy, with voice', 'Light, with breath', 'Said through the nose', 'It is the voiced partner of tāʾ.', 'makhraj'],
], [['letters', 'طدت']]),

L('The whistling letters: ṣād, sīn, zāy', 'Send a thin stream of air past the lower teeth.', [
  p('Rest the tip of the tongue just above the lower front teeth and leave a narrow gap. The air whistles through it. Teachers call these the letters of **ṣafīr**, whistling.'),
  mouth('sad'), cards('صسز'),
  table(['Letter', 'Weight', 'Voice'], ['{ص}', 'Heavy', 'No'], ['{س}', 'Light', 'No'], ['{ز}', 'Light', 'Yes']),
  hear('Listen for ṣād', starts('ص')), hear('Listen for sīn', starts('س')), hear('Listen for zāy', starts('ز')),
  contrast('صس', 'سز', 'سث', 'زذ'),
  aloud('صسز', 'I can hear a clear whistle in all three', 'My ṣād is heavy without rounding my lips'),
], [
  ['What do {ص س ز} have in common besides their place?', 'A whistling sound', 'They are all heavy', 'They all use the nose', 'They all stop the breath', 'The narrow gap creates ṣafīr.', 'makhraj'],
  ['What is the difference between {ص} and {س}?', '{ص} is heavy and {س} is light', '{ص} has voice', '{س} is from the lips', '{س} is longer', 'The back of the tongue rises for ṣād.', 'makhraj'],
  ['Which one has voice?', '{ز}', '{س}', '{ص}', 'None', 'Zāy buzzes. The other two do not.', 'makhraj'],
  ['Where is the tip of the tongue for these letters?', 'Just above the lower front teeth', 'At the edges of the upper teeth', 'On the soft palate', 'Between the lips', 'A small gap is left for the air.', 'makhraj'],
], [['letters', 'صسز']]),

L('Tooth edges: ẓāʾ, dhāl, thāʾ', 'Let the tip of the tongue meet the edges of the front teeth.', [
  p('For {ظ}, {ذ} and {ث} the tip of the tongue comes to the **edges** of the upper front teeth. Look in a mirror: you should see a little of the tongue.'),
  mouth('dha'), cards('ظذث'),
  p('English already has two of them. {ث} is “th” in “think”. {ذ} is “th” in “this”. {ظ} is the sound of {ذ} with the back of the tongue raised.'),
  hear('Listen for ẓāʾ', starts('ظ', 2), has('ظ', 4)), hear('Listen for dhāl', starts('ذ')), hear('Listen for thāʾ', starts('ث')),
  contrast('ظذ', 'ذز', 'ثس', 'ظض'),
  aloud('ظذث', 'I could see my tongue at the edge of my teeth', 'None of the three sounded like “z” or “s”'),
], [
  ['Which three letters use the edges of the upper front teeth?', '{ظ ذ ث}', '{ط د ت}', '{ص س ز}', '{ف ب م}', 'The tip of the tongue comes right to the edge.', 'makhraj'],
  ['Which letter is “th” as in “think”?', '{ث}', '{ذ}', '{ظ}', '{ت}', 'Breath only, no voice.', 'makhraj'],
  ['Which letter is “th” as in “this”?', '{ذ}', '{ث}', '{د}', '{ز}', 'The voiced partner of thāʾ.', 'makhraj'],
  ['How do you get from {ذ} to {ظ}?', 'Raise the back of the tongue', 'Remove the voice', 'Move the tip to the lower teeth', 'Close the lips', 'Same place, but heavy.', 'makhraj'],
], [['letters', 'ظذث']]),

L('Tongue-tip contrasts', 'Keep nine tongue-tip letters apart.', [
  p('Nine letters are made with the tip of the tongue at three close places. This grid is worth memorizing.'),
  table(['Place', 'Heavy', 'Light with voice', 'Light with breath'], ['Tooth roots', '{ط}', '{د}', '{ت}'], ['Tooth edges', '{ظ}', '{ذ}', '{ث}'], ['Near the lower teeth', '{ص}', '{ز}', '{س}']),
  mouth('ta', 'dha', 'sad'),
  h('Read the grid two ways'),
  list('**Across a row**, the tongue stays put and only weight, voice or breath changes.', '**Down a column**, the quality stays and the tongue moves.'),
  contrast('تط', 'سص', 'ذظ', 'دذ', 'تث', 'زذ', 'سث'),
  aloud('طدتظذثصزس', 'I read each row without moving my tongue', 'I read each column and felt my tongue move'),
], [
  ['Which letter is heavy and comes from the edges of the teeth?', '{ظ}', '{ط}', '{ص}', '{ذ}', 'Row two, heavy column.', 'makhraj'],
  ['{د}, {ذ} and {ز} are alike in what way?', 'All are light and have voice', 'All are heavy', 'All come from the same point', 'All are breath only', 'They fill the “light with voice” column.', 'makhraj'],
  ['Which is the light, breathy partner of {ط}?', '{ت}', '{د}', '{ث}', '{س}', 'Same place, light, with breath.', 'makhraj'],
  ['Moving from {س} to {ث}, what changes?', 'The tongue tip moves to the edges of the upper teeth', 'Voice is added', 'It becomes heavy', 'The lips close', 'Both are light and breathy. Only the place changes.', 'makhraj'],
], [['letters', 'طدتظذثصزس']]),

L('The lips: fāʾ, bāʾ, mīm, wāw', 'Use one lip or two, closed or rounded.', [
  p('Two points and four letters. {ف} uses the inside of the lower lip and the edges of the upper front teeth. {ب}, {م} and {و} use both lips.'),
  mouth('fa', 'lips'), cards('فبمو'),
  table(['Letter', 'Lips'], ['{ب}', 'Pressed firmly, on the moist inner part'], ['{م}', 'Closed gently, with a hum in the nose'], ['{و}', 'Rounded, never closed']),
  hear('Listen for fāʾ', starts('ف')), hear('Listen for bāʾ', starts('ب')), hear('Listen for mīm', starts('م')), hear('Listen for wāw', starts('و')),
  contrast('بم', 'فو', 'بف'),
  aloud('فبمو', 'My bāʾ had no puff of air', 'My wāw did not touch my teeth'),
], [
  ['Which letter uses only one lip?', '{ف}', '{ب}', '{م}', '{و}', 'The lower lip meets the upper teeth.', 'makhraj'],
  ['What do the lips do for {و}?', 'Round without closing', 'Close firmly', 'Touch the teeth', 'Stay flat', 'If they close, it turns into {ب}.', 'makhraj'],
  ['Which lip letter hums through the nose?', '{م}', '{ب}', '{ف}', '{و}', 'Mīm carries a nasal hum.', 'makhraj'],
  ['Which English sound must you keep out of {ب}?', 'The puffed “p”', 'The “b” in “bat”', 'The “m” in “man”', 'The “w” in “wet”', 'Arabic has no “p”.', 'makhraj'],
], [['letters', 'فبمو']]),

L('Open space and nose', 'Meet the two areas where nothing in the mouth stops the sound.', [
  h('The open space (al-jawf)'),
  p('When {ا}, {و} and {ي} are used as **long vowels**, the voice flows from the open space of the throat and mouth and ends in air. Nothing touches.'),
  mouth('jawf', 'khayshum'), cards('ا'),
  p('So {و} and {ي} lead double lives. As consonants they come from the lips and the middle of the tongue. As long vowels, “oo” and “ee”, they come from the open space. {ا} is always a long vowel.'),
  h('The nose (al-khayshūm)'),
  p('The nasal passage is home to the hum called **ghunnah**. It is not a letter. It is a sound that lives inside {ن} and {م}. Say “mmm” and pinch your nose: the hum stops at once.'),
  hear('Listen for a long “aa”', [/[^\u0650]..?\u064eا./, 4, { not: /\u0653/ }]),
  hear('Listen for the hum in a doubled nūn or mīm', [/[نم]\u0651[\u064e\u064f\u0650]/, 4]),
  aloud('امن', 'My long “aa” flows without a catch', 'I can feel the hum of {م} and {ن} in my nose'),
], [
  ['Where do the long vowels come from?', 'The open space of the mouth and throat', 'The lips', 'The nose', 'The tooth roots', 'Nothing touches, so the sound ends in air.', 'makhraj'],
  ['What is ghunnah?', 'A hum that comes through the nose', 'A letter of the alphabet', 'A stop in the throat', 'A long vowel', 'It lives inside nūn and mīm.', 'makhraj'],
  ['Which two letters carry ghunnah?', '{ن} and {م}', '{ل} and {ر}', '{ب} and {ف}', '{ع} and {غ}', 'Pinch your nose while saying them and the hum stops.', 'makhraj'],
  ['Which letter is always a long vowel and never a consonant?', '{ا}', '{و}', '{ي}', '{ء}', 'Wāw and yāʾ can be either. Alif is only ever long.', 'makhraj'],
], [['letters', 'اون']]),

L('Qualities 1: voice, breath and stops', 'Describe a letter by how its air and voice behave.', [
  p('Letters from the same place are told apart by their **qualities** (ṣifāt). You have been using them already. Here are the first two sets.'),
  h('Does the breath flow?'),
  p('In ten letters the breath keeps flowing. This is called **hams**, whispering. They are gathered in the memory phrase {فحثه شخص سكت}. In all the others the breath is held and the voice carries the sound.'),
  big(['ف ح ث ه ش خ ص س ك ت', 'The ten whispered letters']),
  h('Does the sound stop?'),
  p('In eight letters the sound stops completely. This is **shiddah**, strength. The memory phrase is {أجد قط بكت}. Five letters sit in between: {لن عمر}. In the rest the sound can run on as long as you have breath.'),
  big(['ء ج د ق ط ب ك ت', 'The eight strong letters'], ['ل ن ع م ر', 'The five in between']),
  steps('Try to hold {س}: “sss”. It runs. It is soft.', 'Try to hold {ب}: you cannot. It stops. It is strong.', 'Hold {ل}: it runs a little, then fades. It is in between.'),
  note('The memory phrases are only for remembering the letters. You do not need to know what the words mean.'),
], [
  ['Which letter lets the breath flow (hams)?', '{س}', '{ب}', '{ج}', '{د}', 'Sīn is one of the ten whispered letters.', 'makhraj'],
  ['Which letter stops the sound completely?', '{ق}', '{س}', '{ف}', '{ش}', 'Qāf is one of the eight strong letters.', 'makhraj'],
  ['Which letter is in between strong and soft?', '{ل}', '{ت}', '{خ}', '{ب}', 'The in-between letters are {ل ن ع م ر}.', 'makhraj'],
  ['Which pair is strong and also whispered?', '{ك} and {ت}', '{ق} and {ط}', '{س} and {ش}', '{ل} and {ن}', 'They stop the sound and then release a little breath.', 'makhraj'],
  ['How many letters are whispered?', 'Ten', 'Five', 'Eight', 'Seven', 'They are gathered in {فحثه شخص سكت}.', 'makhraj'],
  ['Which can you hold as long as you have breath?', '{ش}', '{ء}', '{ط}', '{د}', 'Shīn is soft, so its sound runs on.', 'makhraj'],
], [['sifa1']]),

L('Qualities 2: heavy letters and the echo', 'Know the seven heavy letters and the five that bounce.', [
  h('Heavy and light'),
  p('In seven letters the back of the tongue rises toward the palate and the sound becomes full. These are the letters of **istiʿlāʾ**, elevation. They are always heavy.'),
  big(['خ ص ض غ ط ق ظ', 'The seven heavy letters']),
  p('Four of them go further: the tongue nearly wraps against the palate, which makes them the heaviest of all. This is **iṭbāq**.'),
  big(['ص ض ط ظ', 'The four heaviest']),
  p('All other letters are light. Three of them, {ر}, {ل} and {ا}, change weight in certain places. You will learn exactly when in Category 3.'),
  h('The echo: qalqalah'),
  p('Five letters are both voiced and strong, so when they carry no vowel they would vanish. To save them, Arabic gives them a small bounce called **qalqalah**.'),
  big(['ق ط ب ج د', 'The five echo letters']),
  hear('Hear the bounce', [/[قطبجد]\u0652./, 6]),
  aloud('خصضغطقظ', 'All seven sound full', 'My lips stayed relaxed'),
], [
  ['Which letter is always heavy?', '{ط}', '{ت}', '{س}', '{ك}', 'Ṭāʾ is one of the seven letters of elevation.', 'makhraj'],
  ['What makes a letter heavy?', 'The back of the tongue rises', 'The lips round', 'The voice gets louder', 'The nose closes', 'Weight comes from the tongue, not from the lips.', 'makhraj'],
  ['What is qalqalah?', 'A small bounce on a letter with no vowel', 'A long hum', 'A silent letter', 'A pause for breath', 'It keeps five strong voiced letters audible.', 'makhraj'],
  ['Which is an echo (qalqalah) letter?', '{د}', '{س}', '{ل}', '{ف}', 'The five are {ق ط ب ج د}.', 'makhraj'],
  ['Which group lists only the four heaviest letters?', '{ص ض ط ظ}', '{خ غ ق ط}', '{ق ط ب ج}', '{س ز ذ ث}', 'These four have iṭbāq.', 'makhraj'],
  ['Which of these is light?', '{ذ}', '{ظ}', '{غ}', '{خ}', 'Dhāl is the light partner of ẓāʾ.', 'makhraj'],
], [['sifa2']]),

L('The whole map', 'Name the place of every letter without help.', [
  p('Here is the full map, from the deepest point to the lips. Tap any point to see its letters.'),
  mouth('jawf', 'halq1', 'halq2', 'halq3', 'qaf', 'kaf', 'wasat', 'dad', 'lam', 'nun', 'ra', 'ta', 'sad', 'dha', 'fa', 'lips', 'khayshum'),
  table(['Area', 'Letters, from back to front'],
    ['Throat', '{ء ه} — {ع ح} — {غ خ}'], ['Tongue: back', '{ق} — {ك}'], ['Tongue: middle and side', '{ج ش ي} — {ض}'], ['Tongue: front', '{ل} — {ن} — {ر}'], ['Tongue: tip', '{ط د ت} — {ص س ز} — {ظ ذ ث}'], ['Lips', '{ف} — {ب م و}']),
  steps('Cover the right column and say the letters of each area.', 'Go through the alphabet and name each letter’s place.', 'Mark any letter you hesitated on, and go back to its lesson.'),
  aloud('ءهعحغخقكجشيضلنرطدتصسزظذثفبمو', 'I read the whole map from back to front', 'I know which letters I still need to work on'),
], [
  ['Which list is in order from the deepest place to the lips?', '{ه خ ك ت ب}', '{ب ت ك خ ه}', '{خ ه ت ك ب}', '{ك خ ه ب ت}', 'Deep throat, top of throat, back of tongue, tip, lips.', 'makhraj'],
  ['Three of {ط د ت ل} share one place. Which is the odd one out?', '{ل}', '{ط}', '{د}', '{ت}', 'Lām is from the gums. The rest are from the tooth roots.', 'makhraj'],
  ['Which area has exactly two points?', 'The lips', 'The throat', 'The tongue', 'The nose', 'One point for {ف}, one for {ب م و}.', 'makhraj'],
  ['Which point is not the home of any letter, only a sound?', 'The nasal passage', 'The side of the tongue', 'The top of the throat', 'The tooth edges', 'It holds the ghunnah.', 'makhraj'],
], [['letters', 'ءهعحغخقكجشيضلنرطدتصسزظذثفبمو']]),

L('The alphabet in order', 'Recite the alphabet and recognize letters by their dots.', [
  p('You learned the letters by place. Now learn the everyday order, which is mostly arranged by **shape**.'),
  big(['ا ب ت ث ج ح خ', 'alif to khāʾ'], ['د ذ ر ز س ش ص ض', 'dāl to ḍād'], ['ط ظ ع غ ف ق ك', 'ṭāʾ to kāf'], ['ل م ن ه و ي', 'lām to yāʾ']),
  h('Shape families'),
  p('Many letters share one body and differ only by dots. Read the body first, then count the dots, then check whether they are above or below.'),
  table(['Family', 'Dots'], ['{ب ت ث}', 'One below, two above, three above'], ['{ج ح خ}', 'One inside, none, one above'], ['{د ذ}  and  {ر ز}', 'None, one above'], ['{س ش}', 'None, three above'], ['{ص ض}  {ط ظ}  {ع غ}', 'None, one above'], ['{ف ق}', 'One above, two above']),
  p('{ي} has two dots below. In the Quran’s script, a yāʾ at the **end** of a word is usually written without its dots: {ى}.'),
  aloud('ابتثجحخدذرزسشصضطظعغفقكلمنهوي', 'I recited the alphabet in order', 'Every letter came from its own place'),
  note('Next step: the Category 1 exam. When you pass, Category 2 opens and you start joining letters and adding vowels.'),
], [
  ['Which letter has three dots above a flat, boat-shaped body?', '{ث}', '{ت}', '{ب}', '{ش}', 'Bāʾ has one below, tāʾ two above, thāʾ three above.', 'letters'],
  ['Which letter of the family {ج ح خ} has no dot?', '{ح}', '{ج}', '{خ}', 'All have dots', 'Jīm has one inside and khāʾ one above.', 'letters'],
  ['Which letter comes right after {ر}?', '{ز}', '{ذ}', '{س}', '{د}', '{د ذ ر ز}', 'letters'],
  ['Which letter comes right after {ف}?', '{ق}', '{ك}', '{غ}', '{ل}', '{ع غ ف ق ك}', 'letters'],
  ['How does the Quran’s script usually write yāʾ at the end of a word?', 'Without dots', 'With three dots', 'With one dot above', 'Joined to alif', 'You will see {ى}.', 'letters'],
  ['What should you look at first when two letters share a body?', 'The number and position of the dots', 'The color of the ink', 'The size of the letter', 'The letter before it', 'Body first, then dots.', 'letters'],
], [['letters', 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي']]),
  ],
};
