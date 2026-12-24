// Original practice questions inspired by math skills, not copied test items.
const QUESTIONS = ({
diagnostic:[
{id:"d1",skill:"Visual fractions",stem:"A detective board has 18 equal spaces. Six are shaded. What fraction is NOT shaded?",kind:"choice",visual:{type:"grid",cols:6,rows:3,shaded:6},options:["1/3","2/3","3/4","6/12"],correct:1,hint:"Count every space, then count only the unshaded ones.",explain:"There are 12 unshaded spaces out of 18. 12/18 simplifies to 2/3."},
{id:"d2",skill:"Multi-step fractions",stem:"A jar holds 40 animal treats. Jo takes half. Sam takes half of what remains. How many treats are left?",kind:"choice",options:["0","10","20","30"],correct:1,hint:"The second half is taken from the remaining treats, not the starting number.",explain:"40 becomes 20 after Jo. Half of 20 is 10, so 10 remain."},
{id:"d3",skill:"Fractions of a whole",stem:"There are 30 utensils. Half are forks and one third are spoons. All the rest are knives. How many knives are there?",kind:"choice",options:["5","6","10","15"],correct:0,hint:"Find both known groups first, then subtract from the total.",explain:"Half of 30 is 15 forks and a third is 10 spoons. 30 − 15 − 10 = 5 knives."},
{id:"d4",skill:"Number patterns",stem:"The bakery sold 8, 12, 16, and 20 muffins on four days. If the same pattern continues, how many on day five?",kind:"choice",visual:{type:"series",values:[8,12,16,20,"?"]},options:["21","22","24","28"],correct:2,hint:"Look at how much each number increases.",explain:"The number goes up by 4 each time. 20 + 4 = 24."},
{id:"d5",skill:"Number patterns",stem:"A pet shop's price falls by $0.80 each month. It was $33.60 in September, but rose to $34.80 in October. In November the shop resumes subtracting $0.80 from the latest price. What is November's price?",kind:"choice",visual:{type:"table",heads:["Month","Price"],rows:[["September","$33.60"],["October","$34.80"],["November","?"]]},options:["$33.20","$33.60","$34.00","$34.80"],correct:2,hint:"October is an exception. Use the October price as the new starting point.",explain:"Subtract $0.80 from October's $34.80 to get $34.00."},
{id:"d6",skill:"Algebraic thinking",stem:"Pip had some stickers. After giving 8 away, Pip had 17. How many stickers did Pip start with?",kind:"choice",options:["9","17","25","27"],correct:2,hint:"Work backward from what Pip has left.",explain:"17 + 8 = 25 stickers at the start."},
{id:"d7",skill:"Algebraic thinking",stem:"Three identical bags contain 21 biscuits altogether. How many biscuits are in each bag?",kind:"choice",options:["6","7","8","9"],correct:1,hint:"Think about three equal groups.",explain:"21 divided into 3 equal groups is 7 per bag."},
{id:"d8",skill:"Data & probability",stem:"The shelter welcomed 4 pets on Monday, 7 on Tuesday, and 5 on Wednesday. How many MORE arrived on Tuesday than Monday?",kind:"choice",visual:{type:"table",heads:["Day","Pets"],rows:[["Monday","4"],["Tuesday","7"],["Wednesday","5"]]},options:["2","3","4","11"],correct:1,hint:"Compare only the two days named in the question.",explain:"Tuesday had 7 and Monday had 4. 7 − 4 = 3 more."},
{id:"d9",skill:"Data & probability",stem:"A box contains 5 blue ribbons, 3 red ribbons, and 2 yellow ribbons. Without looking, which color is MOST likely to be picked?",kind:"choice",options:["Yellow","Red","Blue","All equally likely"],correct:2,hint:"Compare how many of each color are in the box.",explain:"There are more blue ribbons (5) than red (3) or yellow (2), so blue is most likely."},
{id:"d10",skill:"Measurement",stem:"The pet bakery needs 2 cups of oats. You only have a 1/2-cup scoop. How many full scoops do you need?",kind:"choice",options:["2","3","4","6"],correct:2,hint:"Think how many half-cups fit in one cup first.",explain:"Two half-cup scoops make 1 cup. Four scoops make 2 cups."},
{id:"d11",skill:"Measurement",stem:"A pet parade starts at 2:15 p.m. The costume judging begins at 3:00 p.m. How many minutes pass?",kind:"choice",options:["30","35","45","55"],correct:2,hint:"Count from 2:15 to 2:30, then to 3:00.",explain:"15 minutes to 2:30, then 30 to 3:00. That's 45 minutes."},
{id:"d12",skill:"Geometry",stem:"A rectangular dog blanket is 4 feet long and 3 feet wide. What is its area in square feet?",kind:"choice",options:["7","12","14","16"],correct:1,hint:"Count the number of unit squares in 3 equal rows of 4.",explain:"Area = 4 × 3 = 12 square feet."}
],
fractions:[
{id:"f1",skill:"Visual fractions",stem:"The cupcake tray has 12 spaces. Shade exactly TWO THIRDS of the spaces.",kind:"paint",visual:{type:"grid",cols:4,rows:3,shaded:0,interactive:true},target:8,hint:"Split 12 into three equal groups. Shade two of those groups.",explain:"One third of 12 is 4. Two thirds is 8 spaces."},
{id:"f2",skill:"Visual fractions",stem:"A tray has 16 squares. Shade ONE QUARTER of the squares.",kind:"paint",visual:{type:"grid",cols:4,rows:4,shaded:0,interactive:true},target:4,hint:"Four equal groups make quarters. Find how many are in one group.",explain:"16 divided by 4 is 4. A quarter of the tray is 4 squares."},
{id:"f3",skill:"Visual fractions",stem:"What fraction of this garden plan is unshaded? Choose the simplest form.",kind:"choice",visual:{type:"grid",cols:5,rows:3,shaded:6},options:["2/5","3/5","6/15","4/5"],correct:1,hint:"There are 15 squares. How many are not colored?",explain:"9 of 15 are unshaded, which simplifies to 3/5."},
{id:"f4",skill:"Multi-step fractions",stem:"There are 24 apple slices for the animals. Jo serves half, then Pip serves half of what remains. How many remain?",kind:"choice",visual:{type:"tokens",emoji:"🍎",count:12,label:"12 slices shown as one half of 24"},options:["0","6","12","18"],correct:1,hint:"Find half of 24. Then halve that remainder.",explain:"24 → 12 → 6 remaining apple slices."},
{id:"f5",skill:"Fractions of a whole",stem:"A party has 24 plates. One half are blue and one fourth are pink. How many plates are neither blue nor pink?",kind:"choice",options:["4","6","8","12"],correct:1,hint:"Find the blue and pink amounts separately, then find the leftovers.",explain:"12 are blue and 6 are pink. 24 − 12 − 6 = 6 other plates."},
{id:"f6",skill:"Visual fractions",stem:"Shade exactly ONE HALF of this 18-square quilt.",kind:"paint",visual:{type:"grid",cols:6,rows:3,shaded:0,interactive:true},target:9,hint:"Half means the same number shaded and unshaded.",explain:"Half of 18 is 9 squares."},
{id:"f7",skill:"Equivalent fractions",stem:"Which fraction is equivalent to 3/6?",kind:"choice",options:["1/2","1/3","2/3","3/4"],correct:0,hint:"Reduce both numerator and denominator by the same number.",explain:"Divide 3 and 6 by 3. That gives 1/2."},
{id:"f8",skill:"Visual fractions",stem:"Shade THREE FOURTHS of the 12-space picnic blanket.",kind:"paint",visual:{type:"grid",cols:4,rows:3,shaded:0,interactive:true},target:9,hint:"Find one fourth of 12, then take three groups.",explain:"A quarter of 12 is 3, and three quarters is 9."},
{id:"f9",skill:"Fractions of a whole",stem:"A cake has 12 equal slices. One third is chocolate and one fourth is vanilla. How many slices are another flavor?",kind:"choice",options:["3","4","5","7"],correct:2,hint:"Find each named flavor's slice count, then subtract both.",explain:"One third is 4 slices and one fourth is 3. 12 − 4 − 3 = 5."}
],
patterns:[
{id:"p1",skill:"Number patterns",stem:"Fill the missing price. Each week the price drops by 25 cents.",kind:"choice",visual:{type:"table",heads:["Week","Price"],rows:[["1","$5.00"],["2","$4.75"],["3","?"],["4","$4.25"]]},options:["$4.40","$4.50","$4.55","$4.60"],correct:1,hint:"Take one 25-cent step down from week 2.",explain:"$4.75 − $0.25 = $4.50, then $4.25."},
{id:"p2",skill:"Number patterns",stem:"A puppy's ribbon collection grows like this: 3, 6, 12, 24, ___. What comes next?",kind:"choice",visual:{type:"series",values:[3,6,12,24,"?"]},options:["27","30","36","48"],correct:3,hint:"Look for multiplication, not addition.",explain:"Each number doubles, so 24 × 2 = 48."},
{id:"p3",skill:"Number patterns",stem:"On each trip, the detective walks 7 more steps: 14, 21, 28, ___. How many steps next?",kind:"choice",options:["32","35","42","49"],correct:1,hint:"Find the difference between consecutive terms.",explain:"Add 7 to 28 to get 35."},
{id:"p4",skill:"Number patterns",stem:"A toy costs $9.60, then $8.80, then $8.00. What would its price be after one more equal decrease?",kind:"choice",visual:{type:"table",heads:["Month","Price"],rows:[["April","$9.60"],["May","$8.80"],["June","$8.00"],["July","?"]]},options:["$7.00","$7.20","$7.40","$7.80"],correct:1,hint:"Notice the same number of cents is subtracted each time.",explain:"Every decrease is $0.80, so $8.00 − $0.80 = $7.20."},
{id:"p5",skill:"Number patterns",stem:"The park's visitor count was 5, 10, 15, 28, and then returned to the original pattern. Which number comes AFTER 28 in that original count-by-fives sequence?",kind:"choice",options:["20","25","30","33"],correct:1,hint:"Ignore the unexpected 28 and continue counting by fives from 15.",explain:"The count-by-fives pattern is 5, 10, 15, 20, 25. After the interruption, the next scheduled term is 25."},
{id:"p6",skill:"Algebraic thinking",stem:"Pip thinks of a number. After adding 9, the result is 23. What was the mystery number?",kind:"choice",options:["12","14","16","32"],correct:1,hint:"Use the opposite of adding nine.",explain:"23 − 9 = 14."},
{id:"p7",skill:"Data & probability",stem:"A chart shows 6 dogs, 8 cats, and 4 rabbits. How many more cats than rabbits?",kind:"choice",visual:{type:"table",heads:["Animal","Count"],rows:[["Dogs","6"],["Cats","8"],["Rabbits","4"]]},options:["2","4","6","12"],correct:1,hint:"Compare just the cats and rabbits.",explain:"8 cats minus 4 rabbits equals 4."},
{id:"p8",skill:"Number patterns",stem:"The numbers on clue cards are 81, 72, 63, 54, ___. Which number belongs next?",kind:"choice",visual:{type:"series",values:[81,72,63,54,"?"]},options:["43","44","45","46"],correct:2,hint:"Check how far each number falls.",explain:"Subtract 9 each time: 54 − 9 = 45."}
],
sprint:[
{id:"s1",skill:"Visual fractions",stem:"A ribbon is split into 8 equal pieces. Three are orange. What fraction is NOT orange?",kind:"choice",options:["3/8","5/8","3/5","5/3"],correct:1,hint:"Count the pieces that are not orange.",explain:"8 − 3 = 5 pieces are not orange, so the fraction is 5/8."},
{id:"s2",skill:"Multi-step fractions",stem:"A jar starts with 32 biscuits. Half are eaten, then half of the remainder is packed. How many remain in the jar?",kind:"choice",options:["4","8","16","24"],correct:1,hint:"Make two separate half steps.",explain:"32 → 16 → 8."},
{id:"s3",skill:"Number patterns",stem:"What comes next: 6, 11, 16, 21, ___?",kind:"choice",options:["24","25","26","27"],correct:2,hint:"Notice the constant increase.",explain:"Each term increases by 5, so 21 + 5 = 26."},
{id:"s4",skill:"Data & probability",stem:"A shelter has 9 kittens and 5 puppies. How many more kittens than puppies?",kind:"choice",options:["3","4","5","14"],correct:1,hint:"The question asks for a difference.",explain:"9 − 5 = 4."},
{id:"s5",skill:"Algebraic thinking",stem:"A mystery number multiplied by 4 equals 28. What is the number?",kind:"choice",options:["6","7","8","9"],correct:1,hint:"Think about four equal groups.",explain:"28 ÷ 4 = 7."},
{id:"s6",skill:"Measurement",stem:"How many 1/4-cup scoops make 1 full cup?",kind:"choice",options:["2","3","4","5"],correct:2,hint:"Imagine filling one whole cup with equal quarter-cup portions.",explain:"Four quarters make one whole cup."}
]
});
const MODULES={
diagnostic:{name:"Math Detective Checkup",short:"Checkup",label:"12 questions · no timer",intro:"Discover your starting strengths. Answers and explanations appear after you finish.",symbol:"◇",color:"lilac",feedback:"deferred",timed:false},
fractions:{name:"Fraction Grid Lab",short:"Fractions",label:"9 puzzles · guided",intro:"Shade cupcake trays, compare parts, and solve fraction mysteries.",symbol:"▦",color:"sage",feedback:"immediate",timed:false},
patterns:{name:"Pattern Table Lab",short:"Patterns",label:"8 puzzles · guided",intro:"Read tables, spot interruptions, and find missing values.",symbol:"↗",color:"pink",feedback:"immediate",timed:false},
sprint:{name:"One-Minute Mystery",short:"Sprint",label:"6 clues · timed",intro:"Solve, pin, and return. A gentle section clock gives 6 minutes and 24 seconds for these 6 questions.",symbol:"◷",color:"sky",feedback:"deferred",timed:true,limit:384}
};

/* Fresh original problems; each new session rotates examples instead of repeating family screenshots. */
const QUESTION_VARIANTS = {
d1:[
{stem:"A mural has 20 equal tiles. Five are painted turquoise. What fraction is still blank, in simplest form?",visual:{type:"grid",cols:5,rows:4,shaded:5},options:["1/4","2/5","3/4","4/5"],correct:2,explain:"15 of 20 tiles are blank. Divide numerator and denominator by 5: 15/20 = 3/4."},
{stem:"An art board has 16 equal squares. Four have star stickers. What fraction have no stars?",visual:{type:"grid",cols:4,rows:4,shaded:4},options:["1/4","1/2","3/4","4/5"],correct:2,explain:"12 of 16 squares have no stickers. 12/16 = 3/4."},
{stem:"A pet quilt has 24 squares. Eight are purple. What fraction are not purple, in simplest form?",visual:{type:"grid",cols:6,rows:4,shaded:8},options:["1/3","1/2","2/3","3/4"],correct:2,explain:"24 − 8 = 16 uncolored squares. 16/24 = 2/3."}
],
d2:[
{stem:"The club has 48 mystery badges. Pip puts half away. Jo gives away half of the badges still out. How many badges are still out?",options:["8","12","24","36"],correct:1,explain:"Half of 48 is 24. Half of those 24 are given away, leaving 12."},
{stem:"A park has 36 paper lanterns. Half are taken down in the morning. The team removes half of those remaining after lunch. How many are still hanging?",options:["6","9","12","18"],correct:1,explain:"36 → 18 after the morning. Half of 18 is 9, leaving 9."},
{stem:"There are 28 invitations. Sam delivers half, then Jo delivers half of those still in the bag. How many invitations remain?",options:["4","7","14","21"],correct:1,explain:"After the first delivery there are 14. After the second, 7 remain."}
],
d3:[
{stem:"The club prepares 36 party flags. Half are yellow, one quarter are blue, and the rest are red. How many flags are red?",options:["6","9","12","18"],correct:1,explain:"18 yellow and 9 blue use 27 flags. 36 − 27 = 9 red flags."},
{stem:"A garden has 48 seedlings. One half are tomatoes, one fourth are herbs, and the rest are flowers. How many flowers?",options:["8","12","16","24"],correct:1,explain:"24 tomatoes + 12 herbs = 36. 48 − 36 = 12 flowers."},
{stem:"A box holds 24 painted stones. One third are blue, one fourth are green, and all others are white. How many white stones?",options:["8","10","12","14"],correct:1,explain:"8 blue and 6 green leave 24 − 8 − 6 = 10 white stones."}
],
d5:[
{stem:"A badge price falls by $0.50 each week. It costs $8.00 in week 1 and $7.50 in week 2. What will it cost in week 4?",visual:{type:"table",heads:["Week","Cost"],rows:[["1","$8.00"],["2","$7.50"],["3","?"],["4","?"]]},options:["$6.00","$6.50","$7.00","$7.50"],correct:1,explain:"Subtract 50 cents each week: $8.00, $7.50, $7.00, $6.50."},
{stem:"The club collects 7, 12, and 17 tickets on three afternoons. If the same pattern continues, how many tickets will be collected on afternoon five?",visual:{type:"series",values:[7,12,17,"?","?"]},options:["22","25","27","32"],correct:2,explain:"The number grows by 5 each afternoon: 7, 12, 17, 22, 27."},
{stem:"A notebook costs $5.40 in March, $5.10 in April, and $4.80 in May. At the same rate of decrease, what will it cost in July?",visual:{type:"table",heads:["Month","Price"],rows:[["March","$5.40"],["April","$5.10"],["May","$4.80"],["June","?"],["July","?"]]},options:["$3.90","$4.00","$4.20","$4.50"],correct:2,explain:"Subtract $0.30 each month: June $4.50, July $4.20."}
],
f3:[
{stem:"On this 20-square poster, what fraction is NOT shaded? Use the simplest form.",visual:{type:"grid",cols:5,rows:4,shaded:8},options:["2/5","3/5","4/5","8/20"],correct:1,explain:"12 of the 20 squares are unshaded. 12/20 simplifies to 3/5."},
{stem:"A detective card has 16 small boxes. Six are shaded. Which fraction is not shaded, in simplest form?",visual:{type:"grid",cols:4,rows:4,shaded:6},options:["3/8","5/8","6/10","3/4"],correct:1,explain:"10 of 16 boxes are unshaded, and 10/16 = 5/8."}
],
f4:[
{stem:"The club carries 32 apples for a picnic. They share half at the park and then half of the remainder at the shelter. How many apples stay in the basket?",options:["4","8","12","16"],correct:1,explain:"32 → 16 → 8 apples remain."},
{stem:"A package has 20 paper crowns. Jo uses half, then Pip uses half of what is left. How many crowns remain?",options:["2","5","10","15"],correct:1,explain:"20 → 10 → 5 crowns remain."}
],
f5:[
{stem:"There are 40 ribbons. Half are pink and one quarter are green. How many are a different color?",options:["5","10","15","20"],correct:1,explain:"20 pink and 10 green leave 10 ribbons of other colors."},
{stem:"The art club has 32 postcards. One half show animals, one fourth show flowers, and the others show stars. How many show stars?",options:["4","8","12","16"],correct:1,explain:"16 animals + 8 flowers leave 8 star postcards."}
],
p4:[
{stem:"A sticker book costs $7.20, then $6.60, then $6.00 in successive weeks. What is the next price?",visual:{type:"series",values:["$7.20","$6.60","$6.00","?"]},options:["$5.20","$5.40","$5.60","$5.80"],correct:1,explain:"Subtract $0.60 each week. $6.00 − $0.60 = $5.40."},
{stem:"The club collects 12, 16, 20 and 24 postcards over four visits. If the pattern continues, how many after the fifth?",visual:{type:"series",values:[12,16,20,24,"?"]},options:["26","28","30","32"],correct:1,explain:"Add 4 each time: 24 + 4 = 28."}
],
s2:[
{stem:"A basket contains 44 paper stars. Half are used in a display, then half of what is left is given away. How many stay in the basket?",options:["11","22","33","44"],correct:0,explain:"44 → 22 → 11 stars remain."},
{stem:"There are 52 shells. Sam packs half, then packs half of the remaining shells in a second box. How many shells stay out?",options:["13","16","26","39"],correct:0,explain:"52 → 26 → 13 shells remain."}
]
};
const PRACTICE_EXTRAS={
data:[
{id:"x1",skill:"Data & probability",stem:"The library checked out 4, 8, 6 and 10 mystery books from Monday to Thursday. How many books were checked out in all?",kind:"choice",visual:{type:"table",heads:["Day","Books"],rows:[["Mon","4"],["Tue","8"],["Wed","6"],["Thu","10"]]},options:["20","24","28","32"],correct:2,hint:"Add all four days. Pair numbers that are easy to add.",explain:"4 + 8 + 6 + 10 = 28 books."},
{id:"x2",skill:"Data & probability",stem:"The park survey found 12 birds, 7 squirrels and 5 rabbits. How many more birds than rabbits were seen?",kind:"choice",visual:{type:"table",heads:["Animal","Seen"],rows:[["Birds","12"],["Squirrels","7"],["Rabbits","5"]]},options:["5","7","12","17"],correct:1,hint:"Compare just birds and rabbits.",explain:"12 − 5 = 7 more birds than rabbits."},
{id:"x3",skill:"Data & probability",stem:"A bag has 6 orange stones, 2 pink stones and 4 blue stones. Which color is LEAST likely to be chosen?",kind:"choice",options:["Orange","Pink","Blue","All equally likely"],correct:1,hint:"A color with fewer stones is less likely to be drawn.",explain:"Pink has only 2 stones, fewer than orange or blue."},
{id:"x4",skill:"Data & probability",stem:"Which day had the most visitors to the clubhouse?",kind:"choice",visual:{type:"table",heads:["Day","Visitors"],rows:[["Monday","9"],["Tuesday","11"],["Wednesday","8"],["Thursday","14"]]},options:["Monday","Tuesday","Wednesday","Thursday"],correct:3,hint:"Compare the numbers in the Visitors column.",explain:"Thursday has 14 visitors, more than any other day."},
{id:"x5",skill:"Data & probability",stem:"Five red cards and five blue cards are mixed together. Is picking red more likely, blue more likely, or are they equally likely?",kind:"choice",options:["Red more likely","Blue more likely","Equally likely","Impossible to choose either"],correct:2,hint:"Count each color and compare.",explain:"There are five of each color, so they are equally likely."},
{id:"x6",skill:"Data & probability",stem:"Jo recorded 3, 6, 5 and 8 butterflies on four walks. What is the difference between the greatest and least counts?",kind:"choice",visual:{type:"series",values:[3,6,5,8]},options:["3","4","5","8"],correct:2,hint:"Find the largest and smallest counts.",explain:"8 − 3 = 5 butterflies."}
],
numbers:[
{id:"n1",skill:"Algebraic thinking",stem:"Pip has some ribbons. After adding 7 more, she has 23. How many did she start with?",kind:"choice",options:["14","16","23","30"],correct:1,hint:"Work backward with subtraction.",explain:"23 − 7 = 16."},
{id:"n2",skill:"Algebraic thinking",stem:"Four identical boxes contain 36 clue cards altogether. How many cards are in each box?",kind:"choice",options:["6","8","9","12"],correct:2,hint:"Split the cards into four equal groups.",explain:"36 ÷ 4 = 9 cards per box."},
{id:"n3",skill:"Algebraic thinking",stem:"A mystery number is doubled, then 3 is added. The answer is 17. What was the number?",kind:"choice",options:["6","7","8","10"],correct:1,hint:"Undo adding 3, then undo doubling.",explain:"17 − 3 = 14. 14 ÷ 2 = 7."},
{id:"n4",skill:"Algebraic thinking",stem:"Jo sees 5 rows of mystery books with the same number in each row. There are 35 books. How many books are in a row?",kind:"choice",options:["5","6","7","8"],correct:2,hint:"Think multiplication or equal groups.",explain:"35 ÷ 5 = 7 books in each row."},
{id:"n5",skill:"Algebraic thinking",stem:"A missing number plus 12 equals 31. What is the missing number?",kind:"choice",options:["17","18","19","20"],correct:2,hint:"Subtract 12 from the total.",explain:"31 − 12 = 19."},
{id:"n6",skill:"Algebraic thinking",stem:"Three friends share a total of 27 stickers equally. How many does each receive?",kind:"choice",options:["6","7","8","9"],correct:3,hint:"Use three equal groups.",explain:"27 ÷ 3 = 9 stickers each."}
]
};
Object.assign(QUESTIONS,PRACTICE_EXTRAS);
Object.assign(MODULES,{
data:{name:"Detective Data Board",short:"Data",label:"6 clues · guided",intro:"Compare charts, look for clues in tables, and investigate chance.",symbol:"▥",color:"sage",feedback:"immediate",timed:false},
numbers:{name:"Mystery Number Machine",short:"Numbers",label:"6 clues · guided",intro:"Work backward, find missing numbers and unlock algebra puzzles.",symbol:"✳",color:"pink",feedback:"immediate",timed:false},
repair:{name:"Fix the Clues",short:"Review",label:"Your missed clues",intro:"Revisit the questions that caused trouble, one step at a time.",symbol:"↺",color:"lilac",feedback:"immediate",timed:false}
});
function buildQuestions(module,sessionIndex){
 const base=QUESTIONS[module]||[];
 const round=Number.isInteger(sessionIndex)?sessionIndex:0;
 const cards=base.map((question,index)=>{
   const variants=QUESTION_VARIANTS[question.id];
   const selected=variants?variants[round%variants.length]:{};
   const built={...question,...selected};
   if(variants&&selected.visual===undefined)delete built.visual;
   if(built.kind==='choice'){
     // Rotate the displayed answers without changing the mathematically correct choice.
     const stride=(index*3+round+1)%4,options=built.options.slice();
     built.options=options.map((_,i)=>options[(i+stride)%4]);
     built.correct=(built.correct-stride+4)%4;
   }
   return built;
 });
 // New rounds start with unfamiliar questions rather than repeating the same order.
 if(round>0&&cards.length>1){
   const offset=round%cards.length;
   return cards.slice(offset).concat(cards.slice(0,offset));
 }
 return cards;
}
