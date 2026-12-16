// Data-driven neighborhood chapters. Each task combines a conversation with
// a delivery, clue matching, or an ordered set of actions in the world.
const T=(name,skill,cue,steps,reply,requires=[])=>({name,skill,cue,steps,reply,requires});
export const chapters=[
 {id:'parcel',name:'The Lost Parcel',intro:'A parcel arrived without a name. Pip has a notebook and a very big theory.',end:'The parcel found its home. Pip has officially retired from guessing.',theme:'parcel',tasks:[
 T('Pip','Observation','The label has a leaf and a blue ribbon. Can you find out what they mean?',[['Noticeboard','Read the delivery note'],['Mabel','Ask about the leaf']],'Pip: Two clues! Better than my theory about aliens.'),
 T('Sam','Active listening','I saw a bicycle courier carrying a blue ribbon. Jo might remember the delivery.',[['Jo','Ask about the ribbon'],['Courier','Confirm the delivery']],'Sam: Good listening. I knew that bicycle looked familiar.'),
 T('Jo','Critical thinking','The parcel is for someone expecting seeds, not a cake. Check before we send it anywhere.',[['Seed shelf','Check the seed list'],['Noticeboard','Compare the address']],'Jo: Seeds, not scones. Important distinction.',[0,1]),
 T('Courier','Accountability','Could you help me return the parcel to the right neighbor?',[['Parcel desk','Collect the parcel'],['Mabel','Deliver it to Mabel']],'Courier: Delivered to the right person. Thank you!',[2]),
 T('Mabel','Gratitude','My seeds! Let’s leave a thank-you note for everyone who helped.',[['Note table','Write a thank-you note'],['Noticeboard','Pin the note']],'Mabel: A little kindness goes a long way.',[3])
 ]},
 {id:'rain',name:'The Rainy Afternoon',intro:'The clouds have other plans. Find dry places and help everyone adapt.',end:'A rainy afternoon became a rather lovely gathering under cover.',theme:'rain',tasks:[
 T('Pip','Emotional regulation','My picnic is ruined! Can we find somewhere dry?',[['Shelter','Find a dry spot'],['Pip','Show Pip the shelter']],'Pip: Rain is a bit less awful with friends.'),
 T('Jo','Adaptability','My outdoor tea table is getting soaked.',[['Tea table','Collect the cups'],['Shelter','Move the cups under cover']],'Jo: Indoor tea. An excellent invention.'),
 T('Lee','Empathy','I have a spare umbrella. Who needs it most?',[['Mabel','Ask what Mabel needs'],['Umbrella rack','Collect an umbrella'],['Mabel','Share it']],'Lee: Now everyone has a little cover.'),
 T('Sam','Problem solving','The path is puddled. Let’s find a dry way around.',[['Path sign','Check the route'],['Shelter','Mark the dry route']],'Sam: Dry socks are underrated.'),
 T('Mabel','Patience','We can wait for the rain together. Could you bring a few things?',[['Tea table','Collect tea'],['Game shelf','Collect a game'],['Shelter','Set out the tea and game']],'Mabel: We might stay here even after the rain.',[1,2]),
 T('Ren','Collaboration','Let’s tell everyone where the new gathering is.',[['Noticeboard','Post the new plan'],['Pip','Tell Pip'],['Jo','Tell Jo']],'Ren: Everyone knows where to go now.',[0,3,4])
 ]},
 {id:'beach',name:'Beach Day',intro:'A crowded beach, a busy snack stand and one very tired lifeguard. Small acts of help can make the day better.',end:'The beach is tidy, the queue is moving, and the lifeguard has support. A good day by the sea.',theme:'beach',tasks:[
 T('Kai','Empathy','I’m the lifeguard. I need to keep watching the water, but I haven’t had a chance to get lunch. Could you ask Jo?',[['Snack stand','Ask Jo for food and water'],['Lifeguard station','Bring lunch to the station']],'Kai: Thank you! I can keep watching the water while my colleague covers my break.',[1]),
 T('Jo','Organization','The snack stand queue is all mixed up. Let’s make it easier for everyone.',[['Queue sign','Set up the queue sign'],['Snack stand','Separate pickup from ordering']],'Jo: A queue that actually queues!'),
 T('Pip','Observation','My red bucket disappeared. I think Pickle had something to do with it.',[['Towel patch','Look for a clue'],['Sandcastles','Find the red bucket'],['Pip','Return the bucket']],'Pip: Pickle is innocent. This time.'),
 T('Lee','Negotiation','Two families need shade, but their umbrellas are too close.',[['Family A','Ask what space they need'],['Family B','Ask what space they need'],['Umbrella area','Agree on a shared layout']],'Lee: Room for both families. Lovely.'),
 T('Mabel','Collaboration','My sandcastle needs a bridge. Pip’s castle could help.',[['Pip','Invite Pip to build'],['Sandcastles','Connect the castles']],'Mabel: A castle with neighbors is much better.',[2]),
 T('Ren','Responsibility','The gulls are having a picnic of their own. Let’s tidy the sand.',[['Towel patch','Collect litter'],['Snack stand','Collect discarded cups'],['Bins','Sort the rubbish']],'Ren: A cleaner beach for people and wildlife.'),
 T('Sam','Clear communication','Someone in the water is waving for help. Stay on land and tell the lifeguard right away.',[['Lifeguard station','Alert the lifeguard immediately']],'Sam: You got the trained lifeguard. That was the right thing to do.'),
 T('Ari','Leadership','Kai has a colleague helping now. Let’s make sure visitors know where to get help.',[['Queue sign','Check the snack queue'],['Safety board','Point visitors to the posted rules'],['Lifeguard station','Share the update with Kai']],'Ari: Everyone knows where to go. No need to rush.',[0,3,4,5,6])
 ]},
 {id:'market',name:'The Neighborhood Market',intro:'The market is opening, but the stalls, supplies and customers have other ideas.',end:'The market is open, with room for everyone and enough supplies to share.',theme:'market',tasks:[
 T('Jo','Planning','I need cups before the tea stall opens.',[['Supply table','Find the cups'],['Tea stall','Deliver the cups']],'Jo: Tea is officially back on the menu.'),
 T('Sam','Negotiation','Two sellers need the same table.',[['Produce stall','Ask the first seller'],['Craft stall','Ask the second seller'],['Noticeboard','Agree on shared space']],'Sam: Sharing beats arguing.'),
 T('Pip','Critical thinking','The delivery list says three baskets. I can only see two.',[['Supply table','Check the list'],['Produce stall','Find the missing basket']],'Pip: A mystery solved without a detective hat.'),
 T('Mabel','Fairness','We have fewer seedlings than people who want them.',[['Produce stall','Count the seedlings'],['Noticeboard','Make a fair sharing plan']],'Mabel: Everyone gets a chance.'),
 T('Ren','Clear communication','Visitors cannot tell where to collect orders.',[['Tea stall','Check the pickup area'],['Noticeboard','Post clear signs']],'Ren: No more wandering with empty bags.',[0]),
 T('Lee','Adaptability','The craft stall needs to move. Let’s find room without blocking the path.',[['Craft stall','Check the space'],['Open pitch','Choose a new spot'],['Noticeboard','Update the map']],'Lee: A better layout for everybody.',[1]),
 T('Ari','Collaboration','Time to open. Can we check the stalls together?', [['Produce stall','Check supplies'],['Tea stall','Check service'],['Craft stall','Check access']],'Ari: Open for business!',[2,3,4,5])
 ]},
 {id:'workshop',name:'The Community Workshop',intro:'Sam is building a bench for the fair. Everyone has a different talent.',end:'A bench built by many hands is ready for the fair.',theme:'workshop',tasks:[
 T('Sam','Planning','First we need a plan, not a pile of wood.',[['Plan table','Read the plan'],['Wood rack','Check the materials']],'Sam: Measure twice. A very good rule.'),
 T('Pip','Active listening','I’m not sure what job I’m meant to do.',[['Plan table','Check the task list'],['Pip','Explain the job kindly']],'Pip: I can do that!'),
 T('Lee','Delegation','Some of us can paint; others can assemble.',[['Paint table','Check painting jobs'],['Tool bench','Check assembly jobs'],['Plan table','Match people to jobs']],'Lee: Everyone has a useful part.',[0]),
 T('Jo','Problem solving','We’re missing a piece of wood.',[['Wood rack','Check the sizes'],['Supply shelf','Find a matching piece'],['Tool bench','Deliver it']],'Jo: One missing piece, found.',[0]),
 T('Mabel','Constructive feedback','The paint is uneven. How can we help without making anyone feel bad?', [['Paint table','Look at the paint'],['Pip','Offer a kind suggestion']],'Mabel: Kind words, better paint.',[1]),
 T('Ren','Accountability','Let’s check that the bench is ready before we move it.',[['Tool bench','Check the assembly'],['Plan table','Check the plan']],'Ren: Ready for a final check.',[2,3]),
 T('Ari','Collaboration','We need help moving the finished bench.',[['Sam','Ask Sam to help'],['Lee','Ask Lee to help'],['Delivery area','Arrange the handoff']],'Ari: Many hands make light work.',[4,5]),
 T('Kim','Gratitude','Everyone helped. Let’s put their names on the little thank-you card.',[['Plan table','Write the names'],['Delivery area','Leave the card']],'Kim: A bench with a story.',[6])
 ]},
 {id:'fair',name:'The Neighborhood Fair',intro:'The whole neighborhood is here. Help the familiar faces bring their celebration together.',end:'The fair is full of music, food and familiar faces. Look what a little kindness can build.',theme:'fair',tasks:[
 T('Sam','Planning','The workshop bench is here, but where should it go?', [['Delivery area','Check the bench'],['Quiet corner','Choose a resting spot']],'Sam: A seat for anyone who needs one.'),
 T('Jo','Organization','The tea stand needs a clear ordering and pickup plan.',[['Tea stall','Check supplies'],['Queue sign','Set up the queue']],'Jo: We learned something at the café!'),
 T('Pip','Inclusion','A new visitor doesn’t know anybody yet.',[['Welcome desk','Meet the visitor'],['Quiet corner','Introduce a neighbor']],'Pip: Someone did this for me once.'),
 T('Mabel','Negotiation','Flowers and food both need space.',[['Flower stall','Check the flowers'],['Tea stall','Check the food space'],['Noticeboard','Agree on the layout']],'Mabel: Flowers and tea. Perfect together.'),
 T('Lee','Delegation','There are more jobs than volunteers.',[['Music stage','Check the stage jobs'],['Welcome desk','Check welcome jobs'],['Noticeboard','Match volunteers to tasks']],'Lee: Everyone can do something useful.',[0,2]),
 T('Ren','Adaptability','The breeze has knocked down the decorations.',[['Supply table','Collect spare ribbon'],['Music stage','Arrange safer decorations']],'Ren: A new plan, no fuss.'),
 T('Ari','Conflict resolution','Two groups want to perform at the same time.',[['Music stage','Hear the first group'],['Welcome desk','Hear the second group'],['Noticeboard','Agree on a shared schedule']],'Ari: Both groups get their moment.',[4]),
 T('Kim','Responsibility','Let’s make the fair easy to walk through.',[['Queue sign','Check the queue'],['Quiet corner','Keep the path clear'],['Bins','Set up tidy-up points']],'Kim: A welcoming space for everyone.',[1,3]),
 T('Kai','Leadership','Before we start, let’s check that everyone is ready.',[['Welcome desk','Check welcome team'],['Tea stall','Check food team'],['Music stage','Check performers']],'Kai: Everyone has support.',[5,6,7]),
 T('Pip','Gratitude','We did it! Let’s thank the neighbors who made this possible.',[['Noticeboard','Write a thank-you note'],['Music stage','Share the celebration']],'Pip: People really are the puzzle.',[8])
 ]}
];
