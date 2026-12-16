// Achievement criteria reflect actual game events, not assessed personality.
export const stamps=[
 ['first','First Connection','Invite someone who is alone','heart'],
 ['team','Helping Hands','Help two people work together','hands'],
 ['resource','A Fresh Approach','Help shorten the tea line','sun'],
 ['listen','The Listener','Listen without interrupting','ear'],
 ['clear','Clear as Day','Organize the café orders','cup'],
 ['adapt','Go with the Flow','Find a new plan when things change','leaf'],
 ['feedback','Gentle Words','Help someone kindly improve','speech'],
 ['bridge','Bridge Builder','Help people find a fair solution','bridge'],
 ['park','Park Explorer','Complete The Gathering','tree'],
 ['cafe','Café Companion','Complete The Busy Café','cup'],
 ['garden','Garden Neighbor','Complete The Community Garden','leaf'],
 ['quiet','Quiet Moment','Find the quiet moment by the noticeboard','heart'],
 ['all','People Person','Complete the original three scenes','sun'],
 ['parcel','Special Delivery','Complete The Lost Parcel','parcel'],
 ['rain','Rain or Shine','Complete The Rainy Afternoon','rain'],
 ['beach','Seaside Friend','Complete Beach Day','beach'],
 ['market','Market Neighbor','Complete The Neighborhood Market','market'],
 ['workshop','Many Hands','Complete The Community Workshop','workshop'],
 ['fair','Fair Together','Complete The Neighborhood Fair','fair'],
 ['beach-help','Helping the Helper','Bring food and water to the lifeguard station','beach-help'],
 ['beach-castle','Sandcastle Friends','Join the sandcastles','beach-castle'],
 ['beach-clean','Kind to the Coast','Help clean the beach','beach-clean'],
 ['neighborhood','A Little Better Together','Complete all nine chapters','neighborhood']
];
const key='soften-up-stamps-v1';
export function readStamps(){try{return JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{return {};}}
export function writeStamps(data){try{localStorage.setItem(key,JSON.stringify(data));}catch{}}
// Original miniature ink vignettes, individually composed for each achievement.
const sketches={
 parcel:'<path d="M14 28l34-12 16 10-34 14zM14 28v26l16 9V40m0 23 34-12V26" fill="#dfc9a5"/><path d="M22 25l17 11v23m-8-37 19 11v22" stroke="#829371" stroke-width="4"/>',
 rain:'<path d="M9 39q7-27 29-27t29 27q-15-5-29 1-15-6-29-1" fill="#b7c2a0"/><path d="M38 13v43q0 12 11 5M12 9l-4 8m49-8-4 8m12 29-4 8M9 65q25-6 56 0"/>',
 beach:'<path d="M12 57q14-8 28 0t28-2M12 65q14-8 28 0t28-2" stroke="#82978c"/><path d="M19 42h40L52 18H26zM25 42v13m26-13v13" fill="#dfc9a5"/><path d="M17 19l22-9 23 9z" fill="#b7c2a0"/><circle cx="39" cy="31" r="8" fill="#f4e9d2" stroke="#b76648" stroke-width="3"/>',
 market:'<path d="M12 30h52v29H12zM8 28l8-16h44l8 16z" fill="#dfc9a5"/><path d="M23 13l-5 15m20-15v15m15-15 5 15"/>'+cup(30,44)+cup(48,44),
 workshop:'<path d="M11 45l43-12 13 10-43 14zM24 57v9m33-17v11" fill="#dfc9a5"/><path d="M22 24l10 5 19-13 4 6-20 15-9-2z" fill="#b7c2a0"/>',
 fair:'<path d="M9 14q28 18 59 0M15 19l7 14 8-9m8 4 8 12 8-15" fill="#c99b83"/>'+figure(22,49,0)+figure(53,49,1),
 'beach-help':cup(22,45)+figure(54,47,1)+'<path d="M12 55h26M17 37l13-8 9 7"/>',
 'beach-castle':'<path d="M9 54V25h9v8h8V25h9v29m8 0V25h9v8h8V25h8v29M35 50q4-14 8 0" fill="#dfc9a5"/><path d="M9 60q28-5 59 0"/>',
 'beach-clean':'<path d="M18 31h30l-4 31H22zM14 30h38M25 25h17" fill="#b7c2a0"/><path d="M53 20l12-7m-9 14 14 3" stroke="#82978c"/>',
 neighborhood:figure(16,48,0)+figure(38,39,1)+figure(60,48,0)+'<path d="M9 15q30 15 58 0M12 19l7 10 8-7m20 0 8 8 9-12" fill="#c99b83"/>',
 first:'<path d="M14 49q19-8 44 0m-35-5v12m28-12v12M17 40q19-4 39 0v7H17z" fill="#dfc9a5"/>'+figure(27,40,0)+figure(47,40,1)+'<path d="M32 25q5-7 9 0q4-7 8-2q3 5-8 11q-10-6-9-9" fill="#c99b83"/>',
 team:figure(18,49,0)+figure(57,49,1)+'<path d="M26 38l14-6 13 7-14 7zM26 38v14l13 8V46m0 14 14-7V39" fill="#dfc9a5"/><path d="M29 43l7 11m7-1 7-9M20 35l8 7m27-7-5 7"/>',
 resource:'<path d="M14 28l33-5 13 9-35 7zM16 36v20l13 5V38m0 23 31-7V32M17 27V16m40 15V12M10 16l36-8 17 10-35 9z" fill="#e5d5b5"/><path d="M21 15l12 10m0-13 12 10m1-13 10 10"/><path d="M33 47h12v7H33z" fill="#b7c2a0"/><path d="M63 38l5-4m-4 9 6 1"/>',
 listen:figure(22,49,0)+figure(53,49,1)+'<path d="M28 17q12-8 25 0l-3 11-10 1-7 6 1-7-6-3z" fill="#f4e9d0"/><path d="M33 20l14-1m-13 5 8-1M27 36l8 3m13-3-7 4"/>',
 clear:'<path d="M12 42l38-9 15 10-39 10zM12 42v13l14 8V53m0 10 39-10V43" fill="#e0cfad"/>'+cup(25,34)+cup(40,30)+cup(54,36)+'<path d="M15 15l19 1 1 13-21-1z" fill="#b8c39f"/><path d="M19 21l4 4 7-7"/>',
 adapt:'<path d="M12 46q3-28 25-30q22-2 30 23q-15-4-27 1q-16-5-28 6" fill="#c4cba9"/><path d="M37 16l4 38q2 12 10 3M37 17q-14 12-13 24m13-24q14 8 17 21M10 19l-3 7m12-17-3 7m44-4-3 7m9 33-3 7M14 62q12-3 22 0m16 3 12-2"/>',
 feedback:figure(22,50,1)+figure(55,50,0)+'<path d="M31 47q4-15 7-18q4 16 8 19M29 39q-6-7-8-4m17 1q10-10 13-6" stroke="#657b53"/><path d="M32 16q9-5 19-1l-1 9-10 2-4 4v-5l-4-2z" fill="#e6d9bd"/><path d="M36 20l10-1"/>',
 bridge:'<path d="M8 53q17-8 30 2t31-4M8 60q16-6 32 0t27-3" stroke="#82917e"/><path d="M12 48Q37 17 65 46L64 53Q37 30 12 55Z" fill="#dfc9a5"/><path d="M17 43V31m12 0V20m15 8V17m14 21V26M17 31q21-20 41-5m-41 9 41-4" />'+figure(37,27,1),
 park:'<path d="M8 55q17-9 34 0t26-2" stroke="#82917e"/>'+tree(18,49)+tree(58,47)+'<path d="M24 53q12-10 25-1q5 7-9 9q-10 0-16-8z" fill="#cdd5bd"/><path d="M30 54l7-3 4 2-2 4-8-1"/>'+figure(39,38,0),
 cafe:'<path d="M13 26h46v28H13z" fill="#e2cfab"/><path d="M9 25l9-14 37 1 9 14-10 3-8-3-10 3-9-3-10 2z" fill="#b7c2a0"/><path d="M23 12l-3 14m14-14v15m12-15 4 14M18 34h16v13H18zM43 34h11v20H43zM22 36v9m-3-5h13"/>'+cup(29,57)+figure(62,56,1),
 garden:'<path d="M10 44l39-13 19 13-40 14zM10 44v8l18 12v-6m0 6 40-12v-8" fill="#dfc9a5"/>'+[23,37,51].map((x,i)=>'<path d="M'+x+' '+(45-i*3)+'q-3-15 0-22m0 12q-14-13-12-4q2 7 12 4m0-4q13-14 12-6q-1 7-12 6" fill="#b7c2a0"/>').join('')+figure(12,38,0),
 quiet:'<path d="M15 24l45-4-2 29-42 4zM18 52l-3 9m39-11 5 10" fill="#dfc9a5"/><path d="M20 29l14-1v10l-14 1zM39 28l14-1-1 10-13 1z" fill="#f4e9d0"/>'+figure(24,57,0)+figure(51,57,1)+'<path d="M34 16q4-4 8 0m-4-5v-4"/>',
 all:'<path d="M9 54q26-20 58 0M10 55q26-15 56 0" stroke="#849371"/>'+figure(19,47,0)+figure(37,40,1)+figure(56,47,0)+'<path d="M29 15q8-9 16 0m-8-4V6M12 23l-5-3m57 3 5-4" stroke="#9b7658"/>'
};
function figure(x,y,v){return '<g transform="translate('+x+' '+y+')"><path d="M-5-8q-5 5-5 14l19 1q1-11-5-15" fill="'+(v?'#d7b9a1':'#bac5a5')+'"/><path d="M-5 7l-2 8h-4m16-8 3 8h4M-8-3l-6 6m22-6 6 5"/><path d="M-6-15q-1-9 6-9t7 9q-1 8-7 8t-6-8" fill="#ead8bb"/><path d="M-6-17q0-9 8-7q5 1 5 7l-6-4-5 4z" fill="#665b49"/><path d="M-2-15h.3m4-.2h.3M-2-12q2 2 4 0" stroke-width=".8"/></g>';}
function cup(x,y){return '<g transform="translate('+x+' '+y+')"><path d="M-6-7h12L4 4h-8zM6-5q8-1 5 5L5 1" fill="#f5ead3"/><ellipse cy="-7" rx="6" ry="2" fill="#a78c67"/><path d="M-2-11q-4-4 0-8m5 8q-3-4 0-7" stroke="#948674" stroke-width=".8"/></g>';}
function tree(x,y){return '<g transform="translate('+x+' '+y+')"><path d="M-3 0l1-22h5L4 0" fill="#c9ae87"/><path d="M-15-19q-8-9 0-16q-1-12 11-11q10-6 16 5q12 3 9 13q1 11-12 12q-12 5-24-3z" fill="#c2cba8"/><path d="M-12-32l4 3 4-4m8 7 3 3 3-3m-8-13 4 3" stroke="#7b876c" stroke-width=".8"/></g>';}
export function stampArt(id){
 const index=stamps.findIndex(s=>s[0]===id);
 const border='M12 11Q28 7 39 10T65 10Q70 24 67 38T66 65Q52 70 37 67T10 65Q7 51 10 37T12 11Z';
 const grain=Array.from({length:35},(_,i)=>{const x=8+(i*29+index*7)%60,y=8+(i*17+index*3)%60;return '<path d="M'+x+' '+y+'l1.6 -.7" opacity=".22"/>';}).join('');
 return '<svg viewBox="0 0 76 76" aria-hidden="true"><g stroke="#514d3e" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.25" fill="none"><path d="'+border+'" fill="#f4e9d2" stroke="#938365" stroke-width="1.4"/><path d="M14 14Q39 11 63 14L63 62Q39 65 14 62Z" stroke="#a7987b" stroke-width=".7" stroke-dasharray="1.8 2.7"/><g transform="translate(5 4) scale(.87)">'+(sketches[id]||sketches.first)+'</g><g stroke="#8d8068" stroke-width=".65">'+grain+'</g></g></svg>';
}
export function skillStamps(completed){const map={'Empathy & inclusion':'first','Collaboration':'team','Problem solving':'resource','Active listening':'listen','Clear communication':'clear','Adaptability':'adapt','Constructive feedback':'feedback','Conflict resolution':'bridge'};return Object.keys(map).filter(k=>completed[k]).map(k=>map[k]);}
