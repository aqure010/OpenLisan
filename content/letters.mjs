// Letter reference. Places follow the 17-point scheme of Ibn al-Jazari.
// audio: [Wikimedia Commons file name, speaker, licence]
const N = l => [`LL-Q13955 (ara)-AlNatiq-${l}.wav`, 'AlNatiq', 'CC0'];
const Z = l => [`LL-Q13955 (ara)-Zinou2go-${l}.wav`, 'Zinou2go', 'CC BY-SA 3.0'];

export const places = {
  jawf:   { n: 1,  area: 'jawf',    name: 'the open space of the mouth and throat', short: 'Open space (jawf)' },
  halq1:  { n: 2,  area: 'halq',    name: 'the deepest part of the throat', short: 'Deepest throat' },
  halq2:  { n: 3,  area: 'halq',    name: 'the middle of the throat', short: 'Middle of the throat' },
  halq3:  { n: 4,  area: 'halq',    name: 'the top of the throat, nearest the mouth', short: 'Top of the throat' },
  qaf:    { n: 5,  area: 'lisan',   name: 'the deepest part of the tongue against the soft palate', short: 'Deepest tongue' },
  kaf:    { n: 6,  area: 'lisan',   name: 'the back of the tongue, slightly forward of qāf', short: 'Back of the tongue' },
  wasat:  { n: 7,  area: 'lisan',   name: 'the middle of the tongue and the roof of the mouth', short: 'Middle of the tongue' },
  dad:    { n: 8,  area: 'lisan',   name: 'the side of the tongue against the upper back teeth', short: 'Side of the tongue' },
  lam:    { n: 9,  area: 'lisan',   name: 'the front edges of the tongue against the gums of the upper front teeth', short: 'Front edges of the tongue' },
  nun:    { n: 10, area: 'lisan',   name: 'the tip of the tongue against the gums, just below lām', short: 'Tip at the gums' },
  ra:     { n: 11, area: 'lisan',   name: 'the tip of the tongue near nūn, turned slightly toward its upper surface', short: 'Tip, slightly further in' },
  ta:     { n: 12, area: 'lisan',   name: 'the tip of the tongue against the roots of the upper front teeth', short: 'Tip at the tooth roots' },
  sad:    { n: 13, area: 'lisan',   name: 'the tip of the tongue just above the lower front teeth, with a narrow stream of air', short: 'Tip near the lower teeth' },
  dha:    { n: 14, area: 'lisan',   name: 'the tip of the tongue against the edges of the upper front teeth', short: 'Tip at the tooth edges' },
  fa:     { n: 15, area: 'shafah',  name: 'the inside of the lower lip against the edges of the upper front teeth', short: 'Lower lip and upper teeth' },
  lips:   { n: 16, area: 'shafah',  name: 'both lips together', short: 'Both lips' },
  khayshum:{ n: 17, area: 'khayshum', name: 'the nasal passage', short: 'Nasal passage' },
};
export const areas = { jawf: 'Open space (al-jawf)', halq: 'Throat (al-ḥalq)', lisan: 'Tongue (al-lisān)', shafah: 'Lips (ash-shafatān)', khayshum: 'Nose (al-khayshūm)' };

export const letters = [
  { c:'ا', name:'alif', tl:'ā', place:'jawf', audio:N('ا'), how:'Open the mouth and let the voice flow with nothing touching. Alif carries a long “aa” and never takes a vowel of its own.', slip:'Starting it with a catch in the throat. That catch is hamza, a different letter.' },
  { c:'ء', name:'hamza', tl:'ʾ', place:'halq1', audio:Z('أ'), how:'Close the vocal cords completely, then release. It is the catch in the middle of “uh-oh”.', slip:'Letting it melt into the next vowel so the catch disappears.' },
  { c:'ب', name:'bāʾ', tl:'b', place:'lips', audio:Z('ب'), how:'Press both lips together on their moist inner part, then release with voice.', slip:'Adding a puff of air so it turns toward “p”. Arabic has no “p”.' },
  { c:'ت', name:'tāʾ', tl:'t', place:'ta', audio:N('ت'), how:'Touch the tip of the tongue to the roots of the upper front teeth and release lightly with a little breath.', slip:'Raising the back of the tongue, which turns it into ṭāʾ.' },
  { c:'ث', name:'thāʾ', tl:'th', place:'dha', audio:N('ث'), how:'Place the tip of the tongue at the edges of the upper front teeth and blow softly, as in “think”.', slip:'Pulling the tongue back so it becomes “s”.' },
  { c:'ج', name:'jīm', tl:'j', place:'wasat', audio:N('ج'), how:'Press the middle of the tongue firmly to the roof of the mouth, stop the sound, then release with voice.', slip:'Letting air leak so it becomes the soft “zh” of “measure”.' },
  { c:'ح', name:'ḥāʾ', tl:'ḥ', place:'halq2', audio:N('ح'), how:'Tighten the middle of the throat and breathe out, like fogging a mirror but tighter. No voice, no scraping.', slip:'Using a plain “h” (too loose) or scraping like khāʾ (too high).' },
  { c:'خ', name:'khāʾ', tl:'kh', place:'halq3', audio:N('خ'), how:'Raise the back of the tongue toward the top of the throat and let the breath scrape, as in Scottish “loch”.', slip:'Making it a hard “k”, or not keeping it heavy.' },
  { c:'د', name:'dāl', tl:'d', place:'ta', audio:Z('د'), how:'Same spot as tāʾ, the roots of the upper front teeth, but with voice.', slip:'Touching the ridge further back, as in English “d”.' },
  { c:'ذ', name:'dhāl', tl:'dh', place:'dha', audio:N('ذ'), how:'Tip of the tongue at the edges of the upper front teeth, with voice, as in “this”.', slip:'Turning it into “z” or “d”.' },
  { c:'ر', name:'rāʾ', tl:'r', place:'ra', audio:N('ر'), how:'Tap the tip of the tongue once near the gums. It is a tap, not an English “r”.', slip:'Rolling it many times, or curling the tongue as in English.' },
  { c:'ز', name:'zāy', tl:'z', place:'sad', audio:Z('ز'), how:'Tip of the tongue just above the lower front teeth, narrow air, with voice and a clear buzz.', slip:'Letting the tongue touch the upper teeth so it drifts toward dhāl.' },
  { c:'س', name:'sīn', tl:'s', place:'sad', audio:N('س'), how:'Tip of the tongue just above the lower front teeth, narrow air, no voice. Keep the back of the tongue low.', slip:'Raising the back of the tongue, which turns it into ṣād.' },
  { c:'ش', name:'shīn', tl:'sh', place:'wasat', audio:N('ش'), how:'Raise the middle of the tongue toward the roof of the mouth and let the air spread through the mouth.', slip:'Rounding the lips strongly, as English “sh” often does.' },
  { c:'ص', name:'ṣād', tl:'ṣ', place:'sad', audio:N('ص'), how:'Start from sīn, then raise the back of the tongue so the sound fills the mouth.', slip:'Rounding the lips to fake the heaviness. The weight comes from the tongue.' },
  { c:'ض', name:'ḍād', tl:'ḍ', place:'dad', audio:N('ض'), how:'Press the side of the tongue, one side or both, along the upper back teeth and keep the back of the tongue raised.', slip:'Saying a heavy “d” with the tip, or ẓāʾ with the tongue at the front teeth.' },
  { c:'ط', name:'ṭāʾ', tl:'ṭ', place:'ta', audio:N('ط'), how:'Same spot as tāʾ, but press firmly with the back of the tongue raised high. No puff of breath.', slip:'Letting breath escape, which turns it into tāʾ.' },
  { c:'ظ', name:'ẓāʾ', tl:'ẓ', place:'dha', audio:['LL-Q13955 (ara)-Rashed Aljahdali-ظ.wav','Rashed Aljahdali','CC BY 4.0'], how:'Same spot as dhāl, the edges of the upper front teeth, with the back of the tongue raised.', slip:'Turning it into a heavy “z” by pulling the tongue behind the teeth.' },
  { c:'ع', name:'ʿayn', tl:'ʿ', place:'halq2', audio:N('ع'), how:'Squeeze the middle of the throat gently and keep the voice flowing through the squeeze.', slip:'Replacing it with hamza (a full stop) or a plain vowel.' },
  { c:'غ', name:'ghayn', tl:'gh', place:'halq3', audio:N('غ'), how:'Same spot as khāʾ, with voice, like a gentle gargle.', slip:'Saying a hard “g”.' },
  { c:'ف', name:'fāʾ', tl:'f', place:'fa', audio:N('ف'), how:'Touch the inside of the lower lip to the edges of the upper front teeth and blow.', slip:'Adding voice so it becomes “v”. Arabic has no “v”.' },
  { c:'ق', name:'qāf', tl:'q', place:'qaf', audio:N('ق'), how:'Press the deepest part of the tongue against the soft palate and release with a deep, clean pop.', slip:'Saying “k”, which is made further forward.' },
  { c:'ك', name:'kāf', tl:'k', place:'kaf', audio:N('ك'), how:'Back of the tongue against the palate, slightly forward of qāf, with a light breath.', slip:'Too much breath, or dropping back into qāf.' },
  { c:'ل', name:'lām', tl:'l', place:'lam', audio:N('ل'), how:'Touch the front edges and tip of the tongue to the gums of the upper front teeth and let sound pass around the sides.', slip:'Using the dark “l” of English “full”. Arabic lām is light, apart from one special word you will meet later.' },
  { c:'م', name:'mīm', tl:'m', place:'lips', audio:N('م'), how:'Close both lips gently and hum through the nose.', slip:'Pressing the lips as hard as for bāʾ.' },
  { c:'ن', name:'nūn', tl:'n', place:'nun', audio:N('ن'), how:'Tip of the tongue on the gums just below the lām spot, with a hum through the nose.', slip:'Letting the hum drag on when it should be short.' },
  { c:'ه', name:'hāʾ', tl:'h', place:'halq1', audio:N('ه'), how:'Let breath pass from the very bottom of the throat, as in “hat”. It is soft and weak, so make it deliberately clear.', slip:'Dropping it entirely at the end of a word.' },
  { c:'و', name:'wāw', tl:'w', place:'lips', audio:Z('و'), how:'Round both lips without closing them.', slip:'Letting the teeth touch the lip so it becomes “v”.' },
  { c:'ي', name:'yāʾ', tl:'y', place:'wasat', audio:N('ي'), how:'Raise the middle of the tongue toward the roof of the mouth without touching, as in “yes”.', slip:'Raising the tongue so far that it turns toward jīm.' },
];
export const byChar = Object.fromEntries(letters.map(l => [l.c, l]));
// Sounds learners mix up most often: used to pick wrong answers.
export const near = { 'ا':'ءعه','ء':'عاه','ب':'فمو','ت':'طدث','ث':'سذت','ج':'شيز','ح':'هخع','خ':'حغق','د':'تضذ','ذ':'زظد','ر':'لنغ','ز':'ذسظ','س':'صثز','ش':'سجص','ص':'سضش','ض':'دظط','ط':'تضق','ظ':'ذضز','ع':'ءحغ','غ':'خعق','ف':'بوث','ق':'كخغ','ك':'قخت','ل':'نرد','م':'نبو','ن':'ملر','ه':'حءخ','و':'فبم','ي':'جشا' };
// Letters whose shapes look alike.
export const look = { 'ا':'لءر','ء':'عأا','ب':'تثن','ت':'بثن','ث':'تبش','ج':'حخع','ح':'جخع','خ':'حجغ','د':'ذرز','ذ':'دزر','ر':'زدو','ز':'رذو','س':'شصث','ش':'سضث','ص':'ضسط','ض':'صظش','ط':'ظصك','ظ':'طضذ','ع':'غحء','غ':'عخف','ف':'قغو','ق':'فون','ك':'لطد','ل':'اكن','م':'هوق','ن':'بتي','ه':'مةو','و':'رقف','ي':'نبت' };
export const sifat = {
  hams: 'فحثهشخصسكت', shiddah: 'ءجدقطبكت', between: 'لنعمر', istila: 'خصضغطقظ', itbaq: 'صضطظ', qalqala: 'قطبجد', safir: 'صسز',
  sun: 'تثدذرزسشصضطظلن', moon: 'ءبجحخعغفقكمهوي',
};
