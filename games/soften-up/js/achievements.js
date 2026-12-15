// Achievement criteria reflect actual game events, not assessed personality.
export const stamps=[
 ['first','First Connection','Make an inclusive invitation','heart'],
 ['team','Helping Hands','Complete the collaboration task','hands'],
 ['resource','A Fresh Approach','Solve the tea-stall problem','sun'],
 ['listen','The Listener','Practice active listening','ear'],
 ['clear','Clear as Day','Organize the café orders','cup'],
 ['adapt','Go with the Flow','Practice adaptability','leaf'],
 ['feedback','Gentle Words','Practice constructive feedback','speech'],
 ['bridge','Bridge Builder','Practice conflict resolution','bridge'],
 ['park','Park Explorer','Complete The Gathering','tree'],
 ['cafe','Café Companion','Complete The Busy Café','cup'],
 ['garden','Garden Neighbor','Complete The Community Garden','leaf'],
 ['quiet','Quiet Moment','Discover the noticeboard encounter','heart'],
 ['all','People Person','Complete all three scenes','sun']
];
const key='soften-up-stamps-v1';
export function readStamps(){try{return JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{return {};}}
export function writeStamps(data){try{localStorage.setItem(key,JSON.stringify(data));}catch{}}
const icons={heart:'M38 32C24 17 13 38 38 52C63 38 52 17 38 32Z',hands:'M20 36l12-9 9 5 8-5 10 10-13 14-8-6-8 4z M32 27l-7-6-12 12 7 8 M49 27l7-6 12 13-9 8',sun:'M38 19v8m0 22v8M19 38h8m22 0h8M24 24l6 6m16 16 6 6m0-28-6 6M30 46l-6 6 M38 29a9 9 0 1 0 0 18a9 9 0 1 0 0-18',ear:'M27 36q-5-20 12-20t14 18q-2 9-10 14l-2 9q-10 5-12-7m7-14q-2-8 6-8t2 11',cup:'M23 27h27l-3 23H27z M50 31q17-2 10 11l-10 2M31 21q-4-5 0-9m10 9q-4-5 0-9',leaf:'M22 51Q16 20 57 18Q58 55 22 51Z M19 59l30-33M31 46l-1-12m8 5 12 1',speech:'M19 23h38v26H38l-12 9v-9h-7z M26 33h24M26 40h18',bridge:'M17 52h42M20 48V31m36 17V31M20 37q18-24 36 0M29 36v12m18-12v12',tree:'M34 51h8v9h-8z M38 17q-15-7-17 8-13 8 1 18 4 12 16 5 14 7 17-5 13-10 0-18-3-15-17-8z'};
export function stampArt(icon){return '<svg viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="34" fill="#e5ead6" stroke="#788965" stroke-width="1.5" stroke-dasharray="3 2"/><circle cx="38" cy="38" r="29" fill="none" stroke="#788965" stroke-width=".8"/><path d="'+icons[icon]+'" fill="none" stroke="#536747" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';}
export function skillStamps(completed){const map={'Empathy & inclusion':'first','Collaboration':'team','Problem solving':'resource','Active listening':'listen','Clear communication':'clear','Adaptability':'adapt','Constructive feedback':'feedback','Conflict resolution':'bridge'};return Object.keys(map).filter(k=>completed[k]).map(k=>map[k]);}
