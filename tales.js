// The Story agent's material: eighteen stories, each with four openings, two problems and five endings that all fit together.
//
// One line is one picture. "pal: ..." lets somebody talk. In front of a line: "+" only in the longer version, "~" when it is made funnier,
// "!" when it is made scarier. Behind it, in [ ], what the picture needs: a place ("there" is the main place), what people do and feel, a
// creature, weather, a sound. {pal} is the other character, {thing} the object, {the} and {at} the place, {say} what that character always says.
// Whatever an ending gives away has to be planted in the setup or the climax, because those are in every version.
export const TALES = {
  // ---------- funny ----------
  complaint: {
    kind: 'funny', title: 'Never complain in this town', big: ['NEVER', 'COMPLAIN'], words: 'complain big huge giant wish delivery weather',
    pitch: 'Whatever you complain about gets delivered to your house, much bigger. I said one little thing about {athing}.',
    say: ['It could be worse.', 'I have seen bigger.'], thing: ['chair', 'sandwich', 'pillow', 'teapot'], place: ['town square', 'park', 'hill'], pal: ['grandpa', 'friendgirl', 'grandma'],
    problems: ['A marching band moves in', 'The whole town complains at once'],
    text: `
== open rule
In this town, whatever you complain about gets delivered to your house the next morning, only bigger. [street, shocked, gift]
== open action
I opened my front door, and I couldn't get out, because there was {athing} out there as big as a bus. [yard, gasp, shocked]
In this town, that is what happens when you complain about one. [facepalm]
== open confession
I have to admit something: the enormous {thing} blocking our street is there because of me. [street, facepalm, nervous]
In this town, whatever you complain about gets delivered to you, only bigger. [shrug]
== open question
What is the last thing you complained about? [street, point]
In this town you'd better remember, because tomorrow it gets delivered to your house, only bigger. [lean in, nervous]
== setup
A lady on my street said her soup was cold, so now there's an iceberg in her kitchen. [kitchen, shiver, snow]
~ The man next door said his wife never talks to him, and that was four years ago, and she hasn't stopped since. [cover eyes]
The only way to send a thing back is to say thank you for it, and you have to really mean it. [street, bow]
{pal} is the one person who never gets a delivery, because {he} only ever says the same thing. [pal, crossed arms, smug]
pal: {say}
I asked {him} once if {he} had ever complained about anything, and {he} just looked at me and changed the subject. [pal, look around, nervous]
Then on Monday I sat down for one second and said my {thing} was too small. [living room, sit, angry]
== problem 0
By breakfast there was {athing} on my lawn so big that birds were living on it. [yard, look up, shocked, bird]
I said I couldn't sleep with all that chirping, so the next day I got a marching band. [yard, cover eyes, angry, radio, drum]
pal: {say} [smug]
+ The band asked what I wanted to hear, and I said nothing, so they played that one all night. [yard, facepalm, night]
So I yelled that the whole yard was too crowded, which was the worst thing I could have picked. [scream, hands up]
By lunch every person in town was standing on my grass, and not one of them knew why. [cheer, shocked, crowd]
We pushed it all down the street to get some room, and that is how everything ended up {at}. [there, push, nervous]
== problem 1
It was so big that it blocked the whole street, so now everybody had something to complain about. [street, panic, angry, crowd]
The baker said he couldn't get through, and the next morning he had nine more streets. [walk, shocked]
mayor: Nobody is allowed to complain! This is terrible! [hands up, angry, close]
~ That was a complaint too, so the mayor got a second mayor, and he was twice as tall. [look up, shocked]
+ By Wednesday you couldn't see the sky, because somebody had said the sun was in their eyes. [look up, umbrella]
pal: {say} [smug]
There was no room left in the streets, so the town carried all of it to {the} and stacked it up. [there, carry, worried]
== climax
It made a tower taller than the clouds, with my {thing} at the very bottom, holding everything up. [there, look up, low, shocked]
Then it started to lean, and {pal} was standing right under it. [pal, look up, nervous, rumble]
! The whole tower groaned like a ship, and its shadow crept over {him} until I could only see {his} face. [pal, scared, night]
I ran to {him} yelling thank you to everything I passed, and piece by piece it vanished over our heads. [run, scream, whoosh]
It worked on everything except my {thing}, because I still didn't mean it. [push, worried]
It stopped one inch above {his} head, and waited. [pal, freeze, nervous]
== end twist
So I said the truest thing I had: thank you for making me notice who I'd miss. [lean in, sad]
It was gone before I finished, and {pal} sat down on the ground and finally told me. [pal, sit down, sad]
pal: I did complain once. I said my days were too quiet. [close, sad]
I asked what they had delivered the next morning, and {he} pointed at me. [pal, point, happy]
pal: You. And you have been so loud. [laugh, laughing]
I said I was sorry about the noise, and {he} said it the way {he} always does. [pal, happy]
pal: {say} [hug, happy]
== end happy
I looked at {him} under there, and I said thank you for this {thing}, because it got the whole town out of the house. [pal, hug, happy]
It went back to its normal size and landed in my hands. [hold up, shocked, sparkle]
Everybody stayed anyway, so the mayor brought out tables, and we ate together until it was dark. [cheer, happy, crowd, cake]
Now my {thing} is exactly as small as it used to be, and I sit next to it every day and say nice things. [living room, sit, happy]
I asked {pal} if it still looks too small. [pal, think]
pal: {say} [laugh, laughing]
== end bittersweet
I didn't mean it yet, so {pal} put a hand on it and said thank you for me. [pal, reach, sad]
pal: Thank you. It got me one more afternoon with you. [close, sad]
It was gone, and {he} told me {he} was moving away on Saturday and hadn't known how to say it. [pal, sit down, sad]
I had a hundred complaints about that, and I kept every one of them in my mouth. [look back, crying]
Now there's an empty house on my street, and on the step I leave {athing}, just a small one. [street, kneel, sad]
Under it there's a card with the only thing {he} ever said about anything. [hold up, happy, letter]
pal: {say} [wave, happy]
== end funny
I said thank you, and it shook, because it could tell I was only being polite. [shiver, nervous]
I said thank you very much, and it dropped another half an inch. [hands up, scream]
So {pal} sighed, looked straight up at it, and did something {he} had never done in {his} life. [pal, look up, flat]
pal: This is a bit much. [crossed arms, flat]
That's a complaint, so the next morning {he} got a bigger one, and mine was sent away to make room for it. [yard, gasp, shocked]
{He} lives on top of it now, and {he} says the view is lovely. [pal, wave, proud, hill]
I told {him} {he} looks ridiculous up there. [point, laughing]
pal: {say} [laugh, laughing]
== end cliffhanger
I shut my eyes and said it once more, and this time I meant it, and the whole thing was gone. [cover eyes, happy]
Everybody cheered, and we walked home, and nobody complained about anything for a whole day. [street, cheer, happy, crowd]
Then the mayor stretched, and looked around at the clean, empty town. [stretch, flat]
mayor: You know, it's almost too quiet here now. [close, flat]
We all turned around and stared at him. [gasp, shocked, crowd]
And from far away, behind the hills, we heard the delivery truck. [hill, look back, scream, night, horn]
`,
  },
  mayor: {
    kind: 'funny', title: 'Our mayor is not a person', big: ['WORST', 'MAYOR EVER'], words: 'mayor vote election president school class boss leader',
    pitch: 'The town elected {athing} as its mayor. It was a joke, until it turned out to be good at the job.',
    say: ['No comment.', 'The mayor is thinking.'], thing: ['potato', 'teapot', 'bucket', 'lamp'], place: ['town square', 'stage', 'library'], pal: ['friendboy', 'sister', 'dog'],
    problems: ['A debate against Mr. Grubb', 'The mayor goes missing'],
    text: `
== open rule
In this town, whoever gets the most votes is the mayor, and last year it was {athing}. [town square, point, flat]
== open action
Everybody stood up and took off their hats, because the mayor was being carried in, and the mayor is {athing}. [town square, salute, proud, crowd]
== open confession
I need to tell somebody this: I'm the reason our town is run by {athing}. [town square, lean in, nervous]
== open question
Who would you vote for, a man who shouts all day, or {athing}? [town square, think]
Because in this town we had to choose, and it wasn't even close. [shrug, smug]
== setup
I only wrote it on my ballot as a joke, but it was the same joke everybody else had. [town square, hold up, nervous, paper]
{pal} took it very seriously and became its assistant, so {he} stood next to it and answered all the questions. [pal, hands on hips, proud]
pal: {say} [salute, proud]
And the strange part is that the town got better, because every morning there was a new law on the door. [point, shocked, paper]
One said the school bus has to wait for kids who are running, and one said nobody eats lunch alone. [street, happy, bus]
~ One just said that geese are not in charge, and you could tell that somebody had needed that for a long time. [nod, goose]
I asked {pal} who was writing them, but {he} only yawned, and {he} had blue ink all over {him}. [pal, yawn, flat, office]
== problem 0
Then Mr. Grubb wanted his old job back, so he asked the mayor to a debate, {at}, in front of everybody. [there, hands on hips, angry, grubb]
grubb: I will speak for one hour! What does your mayor say? [point, angry]
pal: {say} [flat]
+ The crowd clapped for so long that Mr. Grubb had to start again. [clap, happy, crowd]
It didn't say a word, and that made him so nervous that he couldn't stop talking. [panic, nervous, grubb]
He said he had great plans for {the}, and then he said he had already sold it. [gasp, shocked, crowd, grubb]
~ He said he would put a parking lot on it, and then another parking lot on top, for that parking lot. [facepalm]
Nobody made a sound, so he grabbed the mayor right off its cushion. [carry, angry, grubb]
== problem 1
Then one morning the cushion was empty, and there was no new law on the door. [office, gasp, shocked, pillow]
By noon the bus was leaving kids behind again, and four people were eating lunch alone. [street, sad, bus]
+ A goose had already sat down in the mayor's chair, and nobody knew how to ask it to leave. [office, goose, nervous]
pal: {say} [shiver, worried]
{His} voice shook, so I followed the trail of blue ink that led out of the door and through the town. [street, sneak, nervous]
It went all the way to {the}, and there was Mr. Grubb, putting up a sign that said it was sold. [there, grubb, smug, sign]
He had our mayor under his arm, and a whole crowd was coming up behind me. [carry, smug, grubb, crowd]
== climax
grubb: It's only {athing}! You people voted for {athing}! [hold up, scream, close, smash]
! He held it over the stone steps, and the whole town stopped breathing. [reach, scared, night]
He was right, and I was the one person who could say it had only been a joke. [think, nervous]
If I told them, {pal} would look like a fool in front of everybody {he} had ever met. [pal, look around, worried]
So I walked up there and I put my own hat down at its feet. [kneel, sad, hat]
I said it may be {athing}, but it's the only mayor who ever let us finish a sentence. [point, proud]
== end twist
And one by one, all of them put their hats down too, until Mr. Grubb had nowhere to stand. [cheer, proud, crowd, hat]
He gave it back, and that night I went to the office to say sorry for the joke. [office, night, walk in]
{pal} was asleep on the desk, with a pen in {his} mouth and tomorrow's law half written. [pal, sleep, asleep, paper]
I asked why {he} never told anybody, and {he} wiped off some of the ink. [pal, yawn, sad]
pal: I told people my ideas for years. They only listened when it was {thing} talking. [close, sad]
So the next morning there was one more law on the door, and it was in my handwriting. [point, proud, paper]
It said that from now on, {pal} gets to finish a sentence too. [cheer, happy, crowd]
== end happy
The whole town put down their hats, and Mr. Grubb was so surprised that he let go. [cheer, shocked, crowd]
{pal} dived and caught it one inch above the ground. [pal, jump, scream, whoosh]
We bought {the} back with everything in the hats, and there was even enough left over for a bench. [cheer, happy, crowd, bench]
Mr. Grubb sits there every day, and the mayor sits next to him, and he says it is a great listener. [sit, happy, grubb, bench]
I asked {pal} if the mayor is going to run again next year. [pal, think]
pal: {say} [salute, happy]
== end bittersweet
He was so angry that his hands shook, and it slipped, and it broke on the steps. [gasp, shocked, smash, grubb]
Nobody shouted, and Mr. Grubb took off his own hat and knelt down to help us pick up the pieces. [kneel, sad, grubb]
We buried the mayor {at}, and eight hundred people came, and nobody knew what to say. [sad, crowd, sunset]
So {pal} stood up in front of them, and {he} said it one last time. [pal, hands on hips, crying]
pal: {say} [close, crying]
Now the cushion stays empty, but the bus still waits for kids who are running. [street, happy, bus]
And nobody in this town has eaten lunch alone since. [kitchen, happy, dinner]
== end funny
The hats came down, and Mr. Grubb saw he had lost, so he put the mayor back on its cushion and left. [walk away, angry, grubb]
Then {pal} leaned down to it, and listened, and nodded. [pal, lean in, nod]
pal: The mayor says you're hired. [point, smug]
So now Mr. Grubb has to carry it everywhere, and hold an umbrella over it when it rains. [carry, flat, grubb, rain, umbrella]
Last week the next town heard how well we're doing, so they had an election too. [look back, happy]
They picked a broom, and honestly, it's all over the place. [broom, shrug, flat]
== end cliffhanger
The hats came down, he gave it back, and we carried the mayor home and put it on its cushion. [office, carry, happy, night]
{pal} went to bed early for once, and I locked the door myself, and I put the key in my pocket. [door, key, happy]
In the morning I was the first one there, and there was a new law on the inside of the door. [office, gasp, shocked, paper]
I asked {pal}, but {he} held up both sides of {him}, and there wasn't one drop of ink. [pal, hands up, nervous]
So we both turned around and looked at the {thing}. [look back, shocked, close]
pal: No comment. [whisper, scared]
`,
  },
  lost: {
    kind: 'funny', title: 'I lost them at the lost and found', big: ['LOST AND', 'FOUND'], words: 'lost forgot forget birthday found missing',
    pitch: 'Whatever you forget for a whole day goes to the lost and found. I forgot {pal}.',
    say: ['Told you so.', 'I had a feeling.'], thing: ['umbrella', 'hat', 'suitcase', 'sock'], place: ['museum', 'train', 'library'], pal: ['brother', 'friendgirl', 'grandpa'],
    problems: ['A form I can not fill in', 'Somebody nicer wants {pal}'],
    text: `
== open rule
In this town, anything you forget for a whole day goes to the lost and found, and that includes people. [street, shrug, flat]
== open action
I was standing in a long line, holding a ticket, because I had to go and pick up {pal}. [there, hold up, nervous, paper]
In this town, whatever you forget for a whole day goes to the lost and found. [facepalm]
== open confession
I did something really bad, and I only noticed because it was so quiet at breakfast. [kitchen, look around, nervous]
I forgot {pal}, and in this town, whatever you forget for a whole day goes to the lost and found. [gasp, shocked]
== open question
Have you ever forgotten somebody's birthday? [street, lean in, nervous]
In this town, when you forget something for a whole day, it goes to the lost and found, even if it's a person. [shrug]
== setup
It was {pal}'s birthday, and {he} had reminded me four times, and I still forgot. [living room, facepalm, calendar]
{He} always knew when I was about to mess up, and {he} said the same thing every time. [pal, crossed arms, smug]
pal: {say}
So by the time I came back with a cake, {he} was gone, and there was only {his} {thing}, and a little ticket on the chair. [kitchen, gasp, shocked, cake]
The lost and found is {at}, and it goes on forever, with shelves of socks up to the ceiling. [there, look up, shocked, sock]
~ There's a whole room for dads who said they were only going out for five minutes. [sit, flat]
The lady patted me on the back as I walked in, and she gave me a chair and told me to wait. [there, sit, happy, lady, chair]
== problem 0
She gave me a form, and it said to describe the lost item. [hold up, paper, nervous]
lady: What color are {his} eyes? [lean in, flat]
I wrote brown, and then blue, and then I wrote that they're very nice. [think, nervous, paper]
lady: What is {he} afraid of? [lean in, flat]
~ I wrote down nothing, and she said that was wrong, because it says right here that it's pigeons. [facepalm, bird]
I didn't know that either, and the more I left empty, the smaller I felt in that chair. [sit down, sad, chair]
+ So I told her about the {thing} {he} carries everywhere, and she said they have four thousand of those. [look around, sad]
lady: If you can't describe it, I can't give it back. We close at six. [crossed arms, flat, clock]
== problem 1
There was a family in front of me, and they had matching sweaters and a picnic basket. [look around, nervous, crowd]
They hadn't lost anybody, they were only looking, and then they saw {pal} on shelf nine. [point, happy, crowd]
lady: If nobody claims {him} by six, {he} goes to a good home. [point, flat, clock]
I told her {he} was mine, and she asked what {he} got for {his} birthday. [beg, scream]
~ I said it was a surprise, and she said it certainly was. [nervous, shrug]
+ The family had already asked {him}, and they had brought the cake and {athing} with a bow on it. [cake, cheer, happy]
It was four minutes to six, and {he} was putting on one of those sweaters. [pal, happy, clock]
== climax
Then all the lights went off, one row after another, and they were coming closer to us. [run, scared, night, clunk]
! In the dark, all the forgotten things on the shelves turned around to look at me. [freeze, scared, floating eye]
lady: Last question. What does {he} always say? [lean in, close, flat]
I had heard it a thousand times, and I'd never been so happy that I was always wrong. [think, happy]
So I climbed up on my chair, and I yelled it across the whole building. [hands up, scream, chair]
Me: {say} [scream]
And far away, from the top of shelf nine, I heard it come back. [look up, shocked]
pal: {say} [wave, laughing]
== end twist
{He} came down the ladder, and {he} ran right past the desk and straight up to me. [pal, run, happy, ladder]
{He} had a ticket in {his} hand too, and I asked {him} what {he} needed a ticket for. [pal, hold up, nervous, paper]
pal: I'm not lost. I came here to get you. [close, sad]
Then {he} turned me around, and {he} pulled the tag off my back that the lady had put there. [pal, reach, shocked, paper]
I hadn't really been around for a long time, and {he} was the only one who came to ask for me. [hug, crying]
The lady looked at the two of us, and then she tore up both tickets. [lady, happy, paper]
And {pal} let me have the first piece of {his} birthday cake. [kitchen, pal, happy, cake]
== end happy
{He} slid down the ladder so fast that {he} landed on me and we both fell into the socks. [pal, fall over, laughing, sock]
The lady gave me a stamp on my form, and it said I could keep {him}. [lady, happy, paper]
We had the birthday right there, and everybody who was still on a shelf got a piece of cake. [cheer, happy, crowd, cake, confetti]
~ One of them was the lady's own husband, and she said she'd wondered about that. [lady, gasp, shocked]
Now I've got {his} birthday written on my wall, my hand and both of my shoes. [bedroom, hold up, happy, calendar]
I told {pal} there's no way I can forget it next year. [point, proud]
pal: {say} [crossed arms, laughing]
== end bittersweet
{He} came down slowly, and {he} held my hand, but {he} didn't walk to the door with me. [pal, walk, sad]
pal: There are people here who waited longer than me. [close, sad]
So {he} stayed to help, and now {he} reads the tags, and {he} calls every family until one of them comes. [pal, phone, happy]
It's a good job, and {he} is so good at it, and our kitchen is very quiet. [kitchen, sit, sad]
I go there every single day at five, and I tell the lady I've lost somebody. [there, walk in, happy, lady]
She asks me to describe {him}, and now I can go on until they close. [sit, happy, sunset]
== end funny
The lady stamped my form, and she pushed a big box across the desk with {pal} sitting in it. [pal, box, flat, happy]
Then she gave me the bill, because there's a fee for every hour, and {he} had eaten two lunches. [gasp, shocked, receipt]
I didn't have enough money, so I had to leave something there until I could pay. [look around, nervous]
I thought about my shoes, and then {pal} thought about it too, and {he} was faster. [pal, point, smug]
So that's why I'm telling you this from shelf nine. [sit, flat, sock]
pal: {say} [wave, laughing]
== end cliffhanger
We ran out just before the doors shut, and we laughed all the way home. [street, run, laughing, sunset]
{pal} blew out {his} candles, and then {he} stopped, and {he} counted the chairs at the table. [kitchen, pal, point, nervous, cake]
pal: Who sits in that one? [lean in, worried, chair]
There was a plate, and a cup, and {athing} on the back of the chair, and neither of us could remember. [gasp, shocked, chair]
Then I felt something in my pocket, and I took it out, and it was a second ticket. [hold up, shocked, paper]
And the date on it was from a very long time ago. [face, scared, paper]
`,
  },
  // ---------- spooky ----------
  echo: {
    kind: 'spooky', title: 'The echo that talks first', big: ['THE ECHO', 'TALKS FIRST'], words: 'echo voice sound scream hear cave ghost scary',
    pitch: 'The echo {at} comes before you speak. Then one night it screams {pal}\'s name.',
    say: ['Race you there.', 'Last one is a potato.'], thing: ['lamp', 'radio', 'bell', 'bucket'], place: ['woods', 'hill', 'lake', 'farm'], pal: ['sister', 'friendboy', 'brother'],
    problems: ['The echo starts to cry', 'It follows us home'],
    text: `
== open rule
In this town, there's an echo {at}, and it answers before you say anything. [there, look around, nervous]
== open action
I heard my own voice scream {pal}'s name in the dark, and my mouth was still closed. [there, freeze, scared, night]
It was the echo {at}, and that one always comes first. [look back, nervous]
== open confession
I've never told anybody what I heard {at}, because it was my own voice, and I hadn't said it yet. [there, lean in, nervous, night]
== open question
What would you do if you heard your own voice shouting, and you hadn't opened your mouth? [there, lean in, nervous]
It happens {at}, where the echo always comes first. [look around]
== setup
Somebody is about to say hello, and the echo says hello, and then they say it. [there, wave, shocked]
It only works in one spot, next to an old sign that's so worn out that nobody can read it. [point, sign]
~ A boy from my street stood there for an hour to find out what he was getting for his birthday, and it was socks. [sit, flat, sock]
{pal} and I went there every day after dinner, and {he} always ran ahead and yelled the same thing. [pal, run, happy, sunset]
pal: {say}
And every time, the echo said it a second before {him}, and {he} laughed so hard that {he} fell over. [pal, fall over, laughing]
Then one evening I had my {thing} with me, and we were hardly there, when I heard my own voice. [look around, nervous, night, fog]
It screamed {pal}'s name, and then it screamed at {him} to run. [gasp, scream]
== problem 0
We stood very still, because whatever it says always comes true, and I didn't want to be the one to say it. [freeze, scared, fog]
pal: Then just don't say it. [whisper, nervous]
So I put both hands over my mouth, and we waited, and nothing came out of the dark. [cover eyes, scared]
! Then it breathed in, right next to my ear, and there was nobody there. [look back, scream, shadow monster]
After that the echo started to cry, and that was my voice as well. [shiver, sad, fog]
+ I had never heard myself cry like that, so I knew it was about something that hadn't happened yet. [sit down, sad]
I grabbed {pal} and told {him} we were going home, but {he} had already let go of me. [pal, walk away, nervous]
== problem 1
We ran all the way home, and I locked the door, and I said we'd never go back there. [living room, run, scared, door, night]
Then I heard it again, in my own voice, and it came from our hallway. [look back, scared, whisper]
! The {thing} in my hands went cold, and every door in the house opened by one inch. [freeze, scared, door]
It said the same words over and over, a bit louder each time, and then it stopped in front of {pal}'s room. [sneak, scared, door]
+ I put a pillow against the gap under the door, and I could feel the words in it. [bedroom, kneel, scared, pillow]
So I opened the door, and the window was open, and {his} bed was empty. [bedroom, gasp, shocked, bed]
There was only one place {he} would go, because {he} wanted to ask it what it meant. [street, run, nervous, night]
== climax
{pal} was standing at the old sign in the fog, and {he} was calling to it. [there, pal, sign, night, fog]
pal: {say} [close, nervous]
This time there was no echo at all, not before {him}, and not after. [look around, scared]
Then I saw the ground next to the sign, and it was moving, and it was cracking toward {his} feet. [point, scream, hole, earthquake]
I knew what I was going to say, because I'd heard it already, and I screamed {his} name, and I screamed at {him} to run. [run, scream]
{He} jumped, and I caught {him}, and the whole spot where {he} had been standing fell into the dark. [pal, jump, scream, smash, hole]
== end twist
We lay there and listened to the stones, and they fell for a very long time. [sit down, scared, rock]
The old sign had turned over, and now we could read the back of it, where the rain had never been. [kneel, shocked, sign]
It said danger, and under that was a name, and it was a boy who used to keep people away from here. [hold up, sad, sign]
He had lost his voice out here in the cold a hundred years ago, so he had to borrow ours. [look around, sad, ghost]
It was never an echo, it was somebody who could only warn us with our own words. [there, happy, ghost]
I said thank you into the dark, and for once nothing said it first. [wave, sad]
Then, very quietly, in a voice I'd never heard before, it said we were welcome. [look up, shocked, fireflies]
== end happy
I held on to {him} until the ground was quiet again, and we crawled all the way back to the road. [hug, crawl, scared]
The next day the whole town came with ropes and stones, and they filled the hole and built a fence. [there, cheer, happy, crowd, fence, day]
They put up a new sign, and {pal} wrote the words on it so big that nobody can miss them. [pal, point, proud, sign]
We still go there after dinner, and the echo still goes first, but now it only says nice things. [there, walk, happy, sunset]
Yesterday I heard {him} laugh out there, and I turned around, and {he} hadn't even heard the joke yet. [look back, happy]
pal: {say} [run, laughing]
== end bittersweet
We were safe, but when I shouted into the hole, nothing came back, not before and not after. [kneel, sad, hole]
It had used up everything it had to make sure I said those words in time. [look around, sad]
The town put a fence around it, and people stopped going there, because now it's only a quiet place. [there, walk away, sad, fence, day]
But {pal} and I still go after dinner, and {he} runs ahead, and {he} yells it into the air. [pal, run, happy, sunset]
pal: {say} [close, happy]
And then we wait for a while, just to be polite. [sit, sad, sunset]
== end funny
I shook for an hour, and then I asked the echo why it couldn't have just said there's a hole. [crossed arms, angry, hole]
My own voice sighed at me, and it said I never listen to anybody but myself. [shocked, freeze]
~ It said it had tried with my own diary voice first, and that it's sorry about what it read. [facepalm, book]
{pal} laughed so hard that we almost had a second accident. [pal, laugh, laughing]
Now I ask it everything, like what's for lunch, and if I'm going to like it. [there, happy, day]
This morning it said no before I'd even sat down, and it was soup. [kitchen, flat, sit, bowl]
== end cliffhanger
We ran home and didn't say one word until the door was locked behind us. [living room, run, scared, door]
{pal} fell asleep on the floor of my room, and I lay there and listened to {him} breathe. [bedroom, pal, sleep, asleep, night]
Nothing happened, and it got light, and I thought it was over. [bedroom, stretch, happy, day]
Then I heard my own voice again, from right under my bed. [gasp, scared, bed]
It wasn't screaming this time, it was very calm, and it only said one thing. [kneel, scared]
Me: Don't look down. [whisper, scared, face]
`,
  },
  night: {
    kind: 'spooky', title: 'Three rules for the night shift', big: ['RULE', 'NUMBER FOUR'], words: 'rules night guard job work watch babysit list dark',
    pitch: 'I got a night job {at} with a list of three rules. At midnight there was a fourth one, and the ink was wet.',
    say: ['After you.', 'Age before beauty.'], thing: ['clock', 'mirror', 'statue', 'lamp'], place: ['museum', 'library', 'supermarket', 'castle hall'], pal: ['friendboy', 'friendgirl', 'brother'],
    problems: ['It has turned around', 'Somebody asks for the time'],
    text: `
== open rule
In this town, nobody works {at} at night, because of the three rules on the wall. [there, night, point, nervous]
== open action
I was shining my light on the wall {at}, and the ink on the fourth rule was still wet. [there, night, gasp, scared, paper]
There had only been three of them when I started. [look back, nervous]
== open confession
I broke rule number two on my very first night {at}, and I'm still not sure what I let in. [there, night, lean in, nervous]
== open question
Would you take a job where the first thing they give you is a list of rules, and the last guard ran away? [there, night, think, nervous]
I did, because it paid really well. [shrug]
== setup
Rule one was to always keep one light on {at}, and that was fine with me. [there, hold up, nervous, paper, night]
Rule two was to never tell anybody what time it is, and rule three was to say good night to the {thing}. [point, nervous]
~ Rule three had a little heart on it, which honestly made it a lot worse. [facepalm]
{pal} said {he} would keep me company, and {he} always makes me go through a door first, and {he} always says it. [pal, bow, happy, door]
pal: {say}
But that night {he} came late, and {he} walked right in ahead of me without a word. [there, pal, walk in, flat]
I thought {he} was tired, so I locked the door, and I said good night to the {thing}, and we sat down. [sit, nervous, door]
== problem 0
At eleven I walked my round, and when I came back, the {thing} was facing the wall. [walk, nervous]
I turned it back, and I asked {pal} if {he} had touched it, and {he} only shook {his} head. [pal, shake head, flat]
At half past eleven it faced the wall again, as if there was something in the room it didn't want to see. [gasp, scared]
! So I turned it one more time, very slowly, and it was shaking. [reach, scared]
+ I told it good night again, just in case, and my breath made a little cloud. [shiver, nervous, fog]
I looked where it would have been looking, and there was only {pal}, sitting very straight and smiling. [pal, sit, smug, close]
== problem 1
At eleven there was a knock on the window, and an old man out there asked me what time it was. [look back, nervous, knock, door]
I remembered rule two, so I told him I didn't have a watch. [shake head, nervous]
At half past eleven the phone rang, and a very small voice asked me what time it was. [phone, scared, bell]
! I hung up, and then it came out of the walls, and the floor, and all of them were asking me. [cover eyes, scream, shadow monster]
+ I sang a song so I couldn't hear them, and I only know the one about the bus. [cover eyes, nervous]
I told {pal} that we had to get out, and {he} leaned over to me, and {he} smiled. [pal, lean in, smug]
pal: Almost midnight, isn't it? [whisper, smug, close]
== climax
Then my light went out, and when I got it to work again, there was a new rule on the wall. [hold up, scared, paper, clunk]
Rule four: only one of you came in through the door. [gasp, shocked, paper, close]
I looked at {pal}, and {he} looked at me, and I remembered what {he} hadn't said that night. [pal, freeze, flat]
And then the phone rang, and it was {pal}'s number, and {he} was still sitting right in front of me. [phone, shocked, bell]
! {His} shadow on the wall was the wrong shape, and it waved at me. [look back, scream, shadow monster]
I could run for the door, or I could stay and ask, and my legs had already said no to the first one. [freeze, scared]
== end twist
So I sat down again, and I asked whoever it was why they'd written me a warning. [sit down, nervous]
It looked at its hands, and there was ink on them, and it stopped being {pal} and was only something small and gray. [ghost, kneel, sad]
It said that every guard runs away, and nobody ever stays long enough to say good night back. [ghost, sad, close]
It thought if it looked like my friend, I would maybe stay until the morning. [ghost, sit, sad]
So I did, and we played cards, and it was terrible at it. [sit, happy, ghost, paper]
On the phone was {pal}, who had overslept, and who came running at six with breakfast. [pal, run, happy, day, sandwich]
Now there's a rule five in my own handwriting, and it says to bring a third chair. [there, point, happy, chair]
== end happy
I picked up the phone, and it was only {pal}'s pocket calling me, because {he} was sitting on it. [pal, phone, facepalm, laughing]
I asked why {he} hadn't said the thing {he} always says, and {he} went red. [pal, nervous, look around]
pal: I was too scared. I wanted to be brave for you. [close, sad]
So then who wrote rule four, we both said, and behind us something coughed, very politely. [look back, shocked, ghost]
It was the last guard, who never ran away at all, he'd been locked in for a week and wanted to see who was who. [ghost, wave, happy]
We let him out, and he was so thankful that he gave us his keys and his sandwich. [cheer, happy, key, sandwich, day]
And at the door, {pal} stepped back and held it open for me. [pal, bow, happy, door]
pal: {say} [laughing]
== end bittersweet
So I asked it who it was, and it said it was sorry, and that {pal}'s face was the kindest one it could find. [ghost, sad, close]
It had been alone {at} for so long that it had forgotten its own. [ghost, sit, sad]
I told it what time it was, because I thought somebody should, and it closed its eyes and smiled. [sit, sad, clock]
It said then it was late, and time to go home, and the light went right through it. [ghost, happy, sparkle]
In the morning the {thing} was warm, and all the rules were gone from the wall. [there, look around, sad, day]
I still say good night every time I lock up, and I still wait a second before I turn around. [wave, happy, door, night]
== end funny
So I told it it had forgotten the thing {pal} always says, and it looked really annoyed with itself. [point, smug]
It asked me what it was, and it wrote that down, and it asked if the walk had been all right. [ghost, think, nervous, paper]
I said that the walk was good, but that {pal} has never sat up straight in {his} life. [crossed arms, flat]
~ It asked about the smile, and I had to be honest and say that {pal} has not got that many teeth. [shake head, flat]
We practiced until six, and when the real {pal} came in, there were two of them standing at the door. [pal, gasp, shocked, day]
They both held it open for me, and neither of them would go first, and they're still there now. [pal, bow, flat, door]
pal: {say} [smug]
== end cliffhanger
I didn't ask anything, I just ran, and I didn't stop until I saw the real {pal} coming up the street. [street, run, scream, night]
{He} held me until I could breathe again, and {he} walked me all the way home. [street, pal, hug, happy]
We got to my house, and {he} opened the door for me, and {he} smiled and walked in first. [living room, pal, walk in, smug, door]
And {he} didn't say it. [freeze, scared, face]
pal: What time is it? [whisper, smug, face]
`,
  },
  borrowed: {
    kind: 'spooky', title: 'It gives things back better', big: ['IT GIVES', 'THEM BACK'], words: 'borrow copy clone hole under ground missing replaced perfect',
    pitch: 'Something under {the} borrows things and gives them back a little too perfect. Then it borrows {pal}.',
    say: ['I am not sorry.', 'Oops, again.'], thing: ['ball', 'shoe', 'umbrella', 'bike'], place: ['park', 'playground', 'beach', 'graveyard'], pal: ['brother', 'friendgirl', 'sister'],
    problems: ['{pal} comes home too nice', 'The whole street comes back wrong'],
    text: `
== open rule
In this town, there's a hole {at} that borrows things, and it always gives them back better. [there, point, nervous, hole]
== open action
{pal} came home and washed the dishes without being asked, and that's how I knew it wasn't {him}. [kitchen, pal, happy, plates]
In this town, there's a hole {at} that borrows things, and it always gives them back better. [there, point, nervous, hole]
== open confession
I threw my {thing} into the hole {at} on purpose, and everything after that is my fault. [there, throw, nervous, hole]
It borrows things, and it always gives them back better. [point, nervous, hole]
== open question
If something took a person you love, and gave you back a nicer one, would you say anything? [street, think, nervous]
Because there's a hole {at} that does that. [there, point, hole]
== setup
My old {thing} went in there on a Monday, and on Tuesday it was lying on the ground, cleaned and fixed. [there, hold up, shocked, hole]
It was even warm, and it smelled of soap, so of course everybody started throwing things in. [throw, happy, crowd]
~ My neighbor threw in his cooking, and it came back with a note that said no. [facepalm, pot, paper]
I leaned in once to have a look, and I got dizzy, and I woke up on the ground with really clean shoes. [look around, nervous, shoe]
{pal} never liked it, and {he} is the messiest person I know, and {he} always says the same thing about it. [pal, trip, happy]
pal: {say}
People told me I looked great that week, so I wasn't worried about anything, until {pal} didn't come home for dinner. [kitchen, happy, sit, dinner]
== problem 0
At nine {he} walked in with combed hair, and {he} asked me how my day had been. [living room, pal, walk in, flat, door]
pal: I am so sorry for everything. [bow, flat]
I'd waited my whole life to hear that, and it made all my hair stand up. [freeze, scared]
! {He} sat across from me at the table, and {he} didn't blink, and I counted to two hundred. [kitchen, pal, sit, flat, close]
+ {He} folded {his} napkin into a swan, and then {he} folded mine, and then {he} folded the tablecloth. [pal, smug, kitchen]
That night I heard {him} through the wall, practicing how to laugh. [bedroom, lean in, scared, night]
So I took my {thing} and a flashlight, and I went back there in the dark. [there, run, nervous, night, hole]
== problem 1
In the morning {he} was back, and so was the whole street, and every one of them was smiling. [street, pal, wave, flat, crowd]
The dogs didn't bark, and the babies didn't cry, and my neighbor was ironing his lawn. [look around, nervous, dog]
pal: Good morning. I am very sorry. [flat, wave]
! Then they all turned their heads, at the same time, because I was the only one who wasn't smiling. [gasp, scream, crowd]
+ So I smiled back as hard as I could, and I walked backward for six blocks. [nervous, walk]
I ran until I got to the hole, and the whole street came walking behind me, and nobody was in a hurry. [there, run, scream, crowd, night, hole]
== climax
I lay down on the edge and called {his} name, and from very far down, somebody answered. [there, kneel, scared, hole, night]
pal: {say} [close, nervous]
It was {him}, the real one, and I've never been so happy to hear it. [reach, happy]
I let down a rope, and something else took hold of it first, and it was very strong, and very gentle. [push, scream, rope]
! A long gray hand came up over the edge, and it was holding a comb. [scream, freeze, shadow monster]
I said it could have my {thing}, and my shoes, and me, if it gave {him} back just the way {he} was. [beg, crying]
== end twist
The hand stopped, and a voice down there asked me, very kindly, what I meant by me. [freeze, shocked, hole]
It said it still had me, and then it held up its light. [look around, scared, lamp]
And down there next to {pal} stood a kid with muddy shoes, and with my face, waving up at me. [wave, happy, hole, face]
I looked down at my own shoes, and they were as clean as the day I woke up on the ground. [look around, shocked, shoe]
pal: It's all right. Come down. There's room. [close, sad]
So we all climbed out together, and there are two of us now, and we share a bedroom. [bedroom, happy, wave, day]
One of us never does the dishes, and that's how you can tell which one is real. [kitchen, smug, plates]
== end happy
It thought about that for a while, and then it pushed {pal} up onto the ground, with mud up to {his} ears. [pal, sit, happy]
{He} sneezed on me, and {he} wiped {his} nose on my sleeve, and I hugged {him} so hard. [hug, happy, sneeze]
The voice said it was only trying to help, because people always looked so sad about broken things. [sad, hole]
So I told it that some of them are supposed to be like that, and it asked me for a list. [sit, happy, paper]
Now it only fixes what has a ticket on it, and it does a really nice job with bikes. [there, happy, day, bike]
And {pal} dropped a whole cake on the kitchen floor this morning, and {he} looked right at me. [kitchen, pal, cake, smug]
pal: {say} [laughing]
== end bittersweet
It let {him} go, and {he} climbed up the rope, and behind {him} the hole began to close. [pal, run, rope]
But the other one was standing there on the ground, with the combed hair, and it didn't know where to go. [flat, sad, look around]
It asked me if it had done something wrong, and I said no, it had done everything right, and that was the trouble. [sad, lean in, close]
It nodded, and it folded my jacket for me one last time, and it went down just before the hole was gone. [walk away, sad, hole]
{pal} is as messy as ever, and I wouldn't change one thing. [kitchen, pal, happy, plates]
But sometimes there's a napkin on my plate that's folded into a swan, and I leave it there all day. [kitchen, sit, sad, happy]
== end funny
It pulled {him} closer, and it said it had only just started, and that there was so much left to do. [hole, nervous]
Then there was a crash down there, and a splash, and somebody said it loud and clear. [look around, shocked, smash]
pal: {say} [smug]
Ten seconds later {he} came flying out of that hole, and after {him} came a note. [pal, jump, scream, paper]
It said it has fixed clocks and ships and a whole piano, and that it's not doing this one. [hold up, laughing, paper]
~ At the bottom it said it needs to lie down. [shrug, flat, paper]
There's a lid on the hole now, and it was put there from the inside. [there, point, laughing, day]
== end cliffhanger
It let go, and {pal} came up, and {he} was muddy and loud and perfect, and we ran all the way home. [pal, run, happy]
I made {him} spill a glass of milk before I let {him} in, just to be sure. [kitchen, pal, happy, bottle]
Then I turned on the bathroom light to wash my hands, and I looked into the mirror. [look around, happy, mirror]
I leaned in very close, and I waited. [lean in, nervous, mirror]
And I counted to two hundred before I noticed I hadn't blinked. [face, scared, mirror]
`,
  },
  // ---------- adventure ----------
  compass: {
    kind: 'adventure', title: 'It always pulls toward treasure', big: ['IT PULLS', 'ME THERE'], words: 'treasure map compass travel journey gold find search pirate quest',
    pitch: 'My old {thing} pulls toward the most valuable thing in the world, so {pal} and I follow it.',
    say: ['We are not lost.', 'Just a little further.'], thing: ['umbrella', 'teapot', 'broom', 'boot'], place: ['hill', 'woods', 'beach', 'castle hall'], pal: ['grandpa', 'sister', 'dog'],
    problems: ['The thing that guards the bridge', 'Somebody else wants the treasure'],
    text: `
== open rule
In this town, every family has one thing that pulls toward treasure, and ours is {athing}. [living room, hold up, happy]
== open action
We were hanging off a broken bridge, and the only thing holding us was {athing}. [there, low, scream, panic]
It was pulling us toward treasure, and it didn't care about the bridge. [look up, nervous]
== open confession
I nearly let go of the wrong thing once, and I think about it every time I see {athing}. [living room, lean in, sad]
Ours isn't a normal one, because it pulls toward treasure. [hold up]
== open question
If something in your house pulled you toward treasure, how far would you follow it? [living room, think]
We've got one, and it's {athing}. [hold up, happy]
== setup
It came with a note that said it always pulls toward the most valuable thing in the world. [living room, hold up, shocked, paper]
I held it up, and it nearly broke my arm, and it dragged me straight out of the door. [street, run, scream, whoosh]
{pal} was already out there with a bag full of sandwiches, and {he} walked ahead, because {he} always does. [pal, walk, happy, sandwich]
pal: {say}
~ {He} said that in three different countries, and I think one of them was a parking lot. [pal, point, flat]
It pulled me after {him} for days, over rivers and through the snow, always straight ahead. [walk, nervous, snow, frozen lake]
Once we both fell asleep and rolled the other way, and it turned around with us, but I was too tired to think about it. [sleep, asleep, night, woods]
== problem 0
Then we came to {the}, and there was a bridge, and there was a troll who had eaten the sign. [there, gasp, nervous, troll]
It said we could cross if we gave it the best thing we had. [troll, nervous, close]
+ I offered my watch, and it ate that, and it said it was hungry and not stupid. [hold up, nervous, troll]
I held my {thing} behind my back, but {pal} gave it the last sandwich, and it started to cry. [pal, hold up, happy, sandwich, troll]
~ It said nobody had ever cut off the crusts for it before. [cry, crying, troll]
So it let us go, and it was still waving at us when the first rope snapped. [troll, wave, rope, smack]
! Under us there was nothing but dark, and something down there was licking its lips. [look around, scream, sea serpent]
== problem 1
On the sixth day we weren't alone, because Captain Vane had heard about it, and she had a ship with wheels. [street, gasp, nervous, vane]
vane: Hand it over, and I'll let you walk home! [point, smug, close]
We ran, and she came after us, and {pal} threw the sandwiches at her, one by one. [run, scream, sandwich, whoosh]
+ One of them was tuna, and that bought us almost a minute. [pal, throw, proud]
~ She caught the cheese one and ate it, and she said it was really good, and then she kept coming. [vane, happy, sandwich]
We got to {the}, and there was only a rope bridge, and she was right behind us. [there, run, nervous, rope]
! She cut the first rope with a smile, and the whole bridge turned over like a page. [vane, smug, scream, night, smack]
== climax
The middle of the bridge fell away, and {pal} went with it, and I got hold of {him} with one hand. [there, pal, fall over, scream, smash]
In my other hand was my {thing}, and it was pulling harder than it ever had. [push, scream, close]
I was sure that the treasure was right there, a few steps away, and I couldn't hold on to both. [reach, scared]
pal: {say} [nervous, close]
{He} said it so I wouldn't be scared, and {his} fingers were slipping. [reach, crying]
So I let go of the treasure, and I took {him} with both hands. [reach, scream, heart]
== end twist
I pulled {him} up, and we lay there, and I waited to hear my {thing} hit the ground. [pal, sit down, nervous]
It never did, because it was floating right there next to us, and it was pushing against {pal}'s back. [pal, shocked, gasp, sparkle]
I picked it up, and I walked around {him} in a circle, and it turned with me the whole way. [walk, shocked]
{He} had been walking in front of me since the day we left. [pal, look back, sad]
I started to laugh, and I couldn't explain it, so I just gave it to {him} to hold. [laugh, crying]
And in {his} hands, it swung around and pulled toward me. [pal, hold up, shocked, face, heart]
pal: {say} [hug, happy]
== end happy
I pulled {him} up, and we both looked over the edge, and my {thing} had landed on something that was shining. [point, shocked, sparkle]
It was a whole room full of gold, and we'd never have seen it if I hadn't let go. [cheer, happy, trophy, sparkle]
We took as much as we could carry, and that was two pockets and a shoe. [carry, happy, shoe]
We built a new bridge with it, a strong one, and the name on the sign is {pal}'s. [there, point, proud, sign, day]
With what was left over, we bought bread and cheese for another trip. [kitchen, happy, sandwich]
I asked {him} where we're going this time, and {he} was already out of the door. [street, pal, walk, happy]
pal: {say} [wave, laughing]
== end bittersweet
I got {him} up, and far below us, my {thing} went into the river, and it was still pulling as it sank. [sad, look around, splash]
It had been in our family for a hundred years, and I'd lost it in one second. [sit down, sad]
We walked home with nothing, and it took nine days, and we talked the whole way. [woods, pal, walk, happy, sunset]
I know now what {he} was like when {he} was small, and what {he} is still scared of. [pal, sit, happy, night, fire]
There's an empty hook on our wall where it used to hang, and people ask me if I'm sorry. [living room, look up, sad]
I tell them it was worth the price, and that I'd like those nine days back. [living room, sad, happy]
== end funny
I pulled {him} up, and we climbed across, and there it was, a big old chest with a golden lock. [cheer, happy, box]
My hands were shaking when I opened it, and inside was another {thing}. [gasp, shocked, box]
It had a note too, and it said that this one pulls toward the key for the car. [hold up, flat, paper]
~ We don't even have a car, but now we've got a key for one in Norway. [facepalm, key]
So we carried both of them home, and they pull in different directions, and I have to walk in circles. [street, spin, flat]
I asked {pal} if {he} knows where we are. [street, look around, nervous]
pal: {say} [point, proud]
== end cliffhanger
I pulled {him} up, and my {thing} was hanging from a root, so I got that back as well. [hold up, happy, tree]
We laughed about it all the way home, and I hung it back on its hook, and we went to bed. [living room, happy, night]
In the middle of the night I heard it scratching, and I went to look. [living room, sneak, nervous, night]
It was pulling again, and not toward the door, and not toward {pal}. [gasp, shocked]
It was pointing straight down, at the floor, and it was shaking. [kneel, scared, earthquake]
And then something under the floor pulled back. [gasp, scream, face, thud]
`,
  },
  walkaway: {
    kind: 'adventure', title: 'The day it walked away', big: ['IT JUST', 'LEFT'], words: 'walk away leave moving house town place footprints chase',
    pitch: 'If nobody visits a place, it gets up and leaves. This morning {the} was gone, and there were footprints.',
    say: ['It likes me.', 'I speak its language.'], thing: ['bell', 'broom', 'flower', 'radio'], place: ['park', 'library', 'playground', 'bakery'], pal: ['friendgirl', 'dog', 'brother'],
    problems: ['It doesn\'t want to be caught', 'The next town is calling it'],
    text: `
== open rule
In this town, when people stop visiting a place, it gets up and walks away. [street, point, shocked]
== open action
There was only a big hole in the ground where {the} used to be, and footprints as long as a car. [street, gasp, shocked, hole]
In this town, when people stop visiting a place, it gets up and walks away. [point, nervous]
== open confession
I told everybody I go there all the time, but when {the} got up and left, I hadn't been there for a year. [street, lean in, nervous]
In this town, a place that nobody visits gets up and walks away. [point]
== open question
When did you last go to {the}? [street, lean in, nervous]
In this town you have to, because a place that nobody visits gets up and walks away. [point]
== setup
We had already lost the post office that way, and it only sends us postcards now. [street, shrug, letter]
~ The swimming pool left in July, and you could hear it splashing down the road for an hour. [street, splash, laughing]
But {the} was the best place we had, and every morning old Mrs. Ona had opened it up and swept the steps. [there, happy, broom, day]
She moved to the coast last month, and she left her {thing} behind, and after that nobody swept. [there, sad, look around]
So {pal} and I followed the footprints, and {he} was sure it would listen to {him}. [street, pal, walk, proud]
pal: {say}
== problem 0
We found it drinking out of a river, and {pal} walked up to it with one hand out, very slowly. [there, pal, sneak, happy]
It lifted one foot, and it looked at {him}, and then it ran. [there, run, scream, earthquake]
pal: {say} [run, scream]
+ I said it had just stepped over us to get away, and {he} said that's how it shows it. [facepalm, laughing]
We chased it through two forests and a wedding, and we only got close when it stopped to scratch. [there, run, nervous, tree]
~ The bride said it was fine, because nobody else had brought them a building. [there, shrug, laughing]
So we jumped, and {pal} got hold of the front door, and I got hold of {pal}. [there, jump, scream, door]
== problem 1
The footprints went straight to the next town, and that town had put out cookies. [street, gasp, angry, crowd]
They had a brass band and a big sign that said welcome, and {the} was already leaning over to look. [there, happy, crowd, sign, drum]
pal: {say} [point, proud]
+ They even had a man with a brush, and he was asking it where it likes to be scratched. [there, shocked, broom]
So {he} sang to it, and that is how we found out that {he} can't sing at all. [pal, dance, happy]
~ A window closed, and then another one, and then all of them. [cover eyes, laughing]
It got such a fright that it jumped over the whole crowd, and we only just got hold of the front steps. [there, jump, scream, crowd, whoosh]
== climax
It ran up the last hill, and I could see where the land ended, and the sea a long way down. [hill, run, scream, wind]
It wasn't slowing down, and {pal} had climbed all the way up to the roof. [there, pal, low, scream]
! One more step and its front foot was over the edge, and stones were falling into the water. [gasp, scream, rock, rumble]
I could still jump off, and {he} couldn't, so I went in, and I did the only thing I could think of. [there, run, nervous, door]
I picked up a broom, and I started to sweep. [there, broom, worried]
And with one foot in the air, it stopped. [there, freeze, shocked, stop]
== end twist
It put its foot down, and it sat, and it looked out along the beach as if it was waiting for something. [beach, sit, shocked, sunset]
There was one little house down there, and the door opened, and out came Mrs. Ona in her slippers. [beach, gasp, shocked, house, ona]
ona: Well, you took your time. [close, happy, hands on hips]
It hadn't been running away from us at all, it just wanted to know if she was all right. [beach, happy, sad]
It bent down until its steps touched the sand, and she sat on them, like every morning. [beach, sit, happy, ona]
We gave her the {thing} that she'd left behind, and she said she had been looking for that. [beach, hold up, happy, ona]
It lives there now, and the whole town takes the bus on Sundays, so it's never been so full. [there, cheer, happy, crowd, bus, day]
== end happy
I swept every step and every corner, and I could feel it breathing slower, until it turned around. [there, broom, happy]
It carried us home on its back, and it took the long way, because {pal} asked it nicely. [there, pal, wave, happy, sunset]
Everybody was standing around the hole, and nobody was angry, they only looked at their shoes. [street, sad, crowd, hole]
So I gave out brooms, and there's a list now, and my day is Thursday. [there, happy, crowd, broom, day]
It hasn't moved since, except that it leans over a little when we come around the corner. [there, walk, happy]
pal: {say} [wave, laughing]
== end bittersweet
I swept until my arms hurt, and then I sat on its steps, and I told it I was sorry. [there, sit, sad, broom]
It let us climb down, and it was very gentle about it, and it didn't turn around. [there, pal, sad, sunset]
I think it had liked us for a long time, and that we just came too late. [beach, sad, look back]
It walked along the edge of the sea until it was as small as a toy, and {pal} waved the whole time. [beach, pal, wave, crying, sunset]
I was so scared after that, that I went to see everybody I hadn't seen for a year. [street, run, happy, door]
Every one of them was still there, and two of them already had their shoes on. [street, happy, shoe]
== end funny
It sat down right on the edge, and it wouldn't move, so I had to ask it what it wanted. [there, crossed arms, flat]
It opened one door, and there was a list in there, and it must have been working on it for years. [there, hold up, shocked, paper]
It wanted weekends off, and new curtains, and it wanted us to stop leaning bikes on it. [there, flat, paper, bike]
~ Number nine was just my name, and the words: he knows what he did. [there, gasp, nervous, paper]
I signed everything, and it carried us home, and it's been in a wonderful mood ever since. [there, happy, cheer, day]
On Saturdays it goes to the beach, and if you want to visit it, you have to bring a towel. [beach, happy, umbrella, sun]
pal: {say} [proud]
== end cliffhanger
It turned around for me, and it walked us home, and it sat down in its old hole with a big sigh. [there, happy, hole, sunset]
I promised it I'd come every day, and {pal} gave it a pat on the wall. [there, pal, happy, reach]
Then we went home, and we were both so tired that we didn't look where we were going. [street, walk, flat, night]
We turned the corner, and {pal} walked into me, because I'd stopped. [street, freeze, shocked, night]
There was a hole where our house used to be. [street, gasp, shocked, hole, night]
And we'd been gone for only one day. [street, face, scared]
`,
  },
  giant: {
    kind: 'adventure', title: 'Don\'t wake what\'s under us', big: ['DON\'T WAKE', 'THE GIANT'], words: 'giant monster asleep sleep wake quiet loud underground troll',
    pitch: 'There\'s a giant asleep under {the}, so nobody in town is ever loud. Then my {thing} falls down the hole.',
    say: ['I am being quiet!', 'This is my whisper!'], thing: ['bell', 'phone', 'radio', 'clock'], place: ['hill', 'playground', 'town square', 'farm'], pal: ['sister', 'grandma', 'friendboy'],
    problems: ['{pal} can\'t whisper', 'The way in is past its nose'],
    text: `
== open rule
In this town, nobody is ever loud, because there's a giant asleep under {the}. [there, tiptoe, nervous]
== open action
I was standing in the giant's ear, and my {thing} started to ring. [castle hall, freeze, scream, bell, night]
In this town, there's a giant asleep under {the}, and nobody is ever loud. [there, tiptoe, nervous]
== open confession
I'm the one who woke the giant, and I need to explain it, because nobody has thanked me yet. [there, lean in, nervous]
It was asleep right under {the}, so nobody in our town was ever loud. [there, tiptoe, nervous]
== open question
How long could you be quiet, if something huge was asleep right under your feet? [there, tiptoe, nervous]
In this town, we've done it for two hundred years. [whisper]
== setup
We clap with mittens on, and our fire truck just goes around and knocks on doors. [street, clap, nervous, bus]
~ Our football games end with everybody nodding at each other. [street, nod, flat, football]
You can hear it breathing at night, in and out, always the same, and by morning all the holes in the road are filled. [bedroom, lean in, night, nervous]
Nobody knew who fixed the roads, so the mayor just put it on his poster. [street, smug, poster]
{pal} is the loudest person in town, and {he} has never once noticed. [pal, happy, hands up]
pal: {say} [scream]
Then on Friday I dropped my {thing} down the hole {at}, and it was set to go off at sunrise. [there, gasp, scream, hole, thud]
== problem 0
So {pal} and I climbed down on a rope in the middle of the night, and I told {him} to whisper. [there, pal, rope, nervous, night]
pal: {say} [hands up, scream, close]
Every stone in the cave said it again, and the breathing stopped. [castle hall, freeze, scared, rock, night]
! In the dark, something opened that was as big as a door, and it was an eye. [castle hall, scream, floating eye, night]
Then it closed, and the breathing went on, a little bit too fast. [castle hall, tiptoe, nervous, night]
+ I put my sock in {pal}'s mouth, and I want to say that it was a clean one. [castle hall, pal, flat, sock, night]
We climbed over a hand, and up an arm, and there was my {thing}, hanging on the giant's ear. [castle hall, point, shocked, night]
== problem 1
We climbed down in the middle of the night, and the only way in was right past its nose. [castle hall, sneak, scared, night, rope]
When it breathed in, we slid forward, and when it breathed out, we flew back to the start. [castle hall, run, scream, whoosh, wind, night]
~ We did that eleven times, and I lost a shoe, and I don't want to talk about where it went. [castle hall, flat, shoe, night]
+ So we counted, and we ran only in between, and {pal} counted very loudly. [castle hall, pal, run, nervous, night]
pal: {say} [hands up, scream, close]
! It stopped breathing, and for a while the only sound in the whole world was my heart. [castle hall, freeze, scared, drum, night]
Then it went on, a little bit too fast, and we climbed up its arm, and there was my {thing}, right in its ear. [castle hall, point, shocked, night]
== climax
I had my hand on it when the sun came up, and it rang like the end of the world. [castle hall, hands up, scream, bell, earthquake, night]
The ground stood up, and {the} came off like a lid, and the giant was holding {pal} in one hand. [there, low, scream, giant, smash, day]
The whole town was standing there, and nobody screamed, because we don't know how. [there, freeze, shocked, crowd]
So I did it, I took the deepest breath of my life, and I was loud. [there, hands up, scream, close]
I yelled that it was my fault, and that it should put {him} down and take me. [point, scream, giant, low]
It brought its face right down to mine, and I could see myself in its eye. [gasp, scared, giant]
== end twist
giant: You can stop whispering. I've been awake for two hundred years. [whisper, sad, close]
I asked it why it never said anything, and it put {pal} down on the ground like an egg. [pal, happy, giant]
giant: You all looked so scared. So I kept my eyes closed, and breathed slowly. [sad, close]
And then I saw its fingers, and they were gray with road stones, and I knew who fixed our streets every night. [gasp, sad, giant, rock]
I didn't know what to say, and for once {pal} did, and {he} said it the right way, very softly. [pal, happy, close]
pal: {say} [whisper, happy]
Now we've got a real brass band, and the giant does the drums. [there, cheer, happy, giant, crowd, drum]
== end happy
It looked at me for a long time, and then it asked what that noise had been. [giant, flat]
I held up my {thing}, and I rang it again, and I thought I was finished. [hold up, nervous, bell]
The giant began to smile, and it asked if it could hear it one more time. [giant, happy, sparkle]
In two hundred years nobody had ever made a sound for it, so it thought we didn't like it. [giant, sad, close]
{pal} sang it every song {he} knows, and you could hear {him} three towns away. [there, pal, dance, happy, giant]
Now it gets up when we do, and it holds the clouds away from the school when we have sports. [there, happy, giant, sun, cheer]
pal: {say} [hands up, laughing]
== end bittersweet
It saw how small I was, and how all of us were holding on to each other, and it looked so sorry. [giant, sad, crowd]
giant: I only wanted somewhere to lie down. [close, sad]
It put {pal} back into my arms, and it put {the} back where it belonged, and it patted down the ground. [there, pal, hug, sad, giant]
Then it walked away over the hills, on the tips of its toes, so that it wouldn't wake the babies. [hill, tiptoe, sad, giant, sunset]
We can be as loud as we like now, and for a week nobody was. [street, sit, sad]
There are holes in all the roads again, and {pal} and I go out at night and fill them, and we leave the lights on. [street, pal, kneel, happy, night, lamp]
== end funny
giant: Do you know what day it is? [flat, close]
I told it it was Saturday, and its whole face fell down. [giant, sad, shrug]
giant: I set mine for Monday. [facepalm, angry, close]
It put {pal} down, and it pulled {the} up to its chin like a blanket, and it turned over. [there, pal, giant, sleep, asleep]
~ Half of the town is facing the other way now, but we get a lot more sun. [street, shrug, happy, sun]
There's a new sign up there, and it's written in letters as tall as a house. [there, look up, sign, flat]
It says five more minutes, and we think that's about ninety years. [there, tiptoe, flat, sign]
pal: {say} [scream]
== end cliffhanger
It put {pal} down very carefully, and it held one finger in front of its mouth. [pal, giant, whisper, nervous]
I thought it was angry about the noise, but it wasn't even looking at us. [giant, look back, scared]
It was looking at the ground, and it was standing on the tips of its toes. [giant, tiptoe, scared]
giant: We've all been so careful. Please don't wake her now. [whisper, scared, close]
And then, far below the place where the giant had been, I heard something breathe in. [look around, scared, rumble]
And it took a whole minute before it breathed out. [face, scared, earthquake]
`,
  },
  // ---------- heartfelt ----------
  chair: {
    kind: 'heartfelt', title: 'The chair nobody sits in', big: ['WHO IS IT', 'FOR?'], words: 'chair wait waiting friday seat alone old lonely friend',
    pitch: 'Every Friday, {pal} saves a chair {at} for somebody who never comes. I wanted to know who.',
    say: ['Somebody is sitting there.', 'That one is taken.'], thing: ['teapot', 'sandwich', 'cake', 'radio'], place: ['park', 'beach', 'diner', 'lake'], pal: ['grandpa', 'grandma', 'friendboy'],
    problems: ['I give the chair away', 'I try to find out who it is'],
    text: `
== open rule
In this town, everybody knows that you can't sit in the blue chair {at} on a Friday. [there, point, flat, chair]
== open action
It was pouring, and everybody ran for the trees, and {pal} stood there holding an umbrella over an empty chair. [there, pal, rain, chair, umbrella]
== open confession
I gave away something that wasn't mine, and it was only a chair, and I've never felt so small. [there, lean in, sad, chair]
== open question
How long would you save a seat for somebody who never comes? [there, think, chair]
I know somebody who did it every Friday for two years. [point]
== setup
{pal} puts out two chairs {at} every Friday at four, one for {him}, and one for nobody. [there, pal, happy, chair]
{He} brings {athing}, and {he} talks a little, and when anybody wants to sit down, {he} says it very politely. [there, pal, sit, happy]
pal: {say}
I used to go there on Fridays too, back when I had the time, but then I got busy, and you know how it is. [street, run, flat]
~ I had a very important thing with a yo-yo. [street, flat, shrug]
So I only heard about the chair from other people, and they said it was for an old friend, or a ghost. [street, lean in, nervous]
When I asked {him}, {he} smiled, and {he} looked at me for a bit too long. [there, pal, sad, close]
== problem 0
One Friday I walked by, and I saw a man with a bad leg looking for a place to sit. [there, walk, man, limp]
{pal} was getting something from the car, so I said it was fine, and I gave the man the blue chair. [there, point, proud, man, chair]
He needed it at home even more than here, so I told him he could take it with him. [there, happy, man, carry, chair]
~ I even carried it to the bus for him, that's how proud I was. [street, carry, proud, chair, bus]
Then {pal} came back with {athing} and two cups, and {he} saw the empty spot on the ground. [there, pal, freeze, shocked, teacup]
pal: Did they come? Did I miss them? [close, worried]
+ {He} looked down the road in both directions, and {he} still had both cups in {his} hands. [there, pal, look around, sad, teacup]
I told {him} what I'd done, and {he} said it was a kind thing to do, and {he} sat down on the ground. [there, pal, sit down, sad]
== problem 1
So I decided to find whoever it was, and bring them back to {him}, as a surprise. [street, hands on hips, proud]
I asked at the bakery, and the school, and I even asked the bus driver, but nobody had ever seen them. [street, run, nervous, bus]
~ The bus driver said it was him, but he just really wanted {athing}. [street, smug, bus]
Then it was Friday, and I told {pal} that I was sorry, but I didn't think they were coming anymore. [there, sad, lean in]
pal: They might. They're very busy. [close, happy]
+ {He} poured a second cup anyway, and {he} put it down in front of the chair, and it went cold. [there, pal, sad, teacup, chair]
I said {he} should stop wasting it on somebody who doesn't care, and {he} went very quiet. [there, angry, pal, point]
== climax
The next Friday there was a storm, and they closed the roads, and I saw from my window that {his} light was off. [bedroom, look around, nervous, storm, night]
I knew where {he} was, so I ran all the way there in my socks. [there, run, scream, storm, sock]
! A branch came down right behind me, and I couldn't see my own hands in front of me. [there, run, scream, storm, smash, tree]
And {he} was there, soaking wet, with {his} coat around {athing} to keep it warm. [there, pal, shiver, sad, storm]
I yelled that nobody is coming, that nobody would ever come out in this. [there, scream, close, rain]
And {pal} looked at me, standing there in the rain in my socks, and {he} started to smile. [there, pal, happy, rain, close]
== end twist
pal: You did. [close, happy]
I didn't understand it, until {he} opened {his} coat, and {he} gave me {athing} with two spoons. [there, gasp, shocked, spoon]
It was the way I'd always liked it, back when I still had the time on Fridays. [there, look around, crying]
In two years {he} had never told me, because {he} didn't want me to come just because I had to. [there, pal, sad, rain]
So I sat down in the mud next to {him}, right where that chair always goes. [there, sit, crying, rain]
Now it's Friday again, and a lady asked me if this seat is free. [there, happy, chair, day, sun]
Me: {say} [happy, proud]
== end happy
pal: Well, you came. So it wasn't for nothing. [close, happy]
We sat there under one umbrella, and I told {him} everything that I'd been so busy with. [there, sit, happy, rain, umbrella]
The rain stopped, and we heard steps, and people were coming up the road with chairs on their backs. [there, gasp, shocked, crowd, chair, sunset]
They had all seen {him} out there from their windows, and they'd all been meaning to come for years. [there, happy, crowd]
There are forty chairs on Fridays now, and somebody always brings {athing}. [there, cheer, happy, crowd, chair, day]
I come early, so that I can put out the blue one, and it isn't empty for long. [there, happy, chair]
== end bittersweet
I sat down with {him}, and {he} told me who it was for, and it was a friend who had moved across the sea. [there, pal, sit, sad, rain]
They'd promised each other Friday at four, and the letters had stopped two years ago. [there, pal, hold up, sad, letter]
pal: If I stop coming, then it's over. [close, crying]
I didn't have an answer, so I moved a little closer, and we watched the rain until it was late. [there, sit, sad, rain]
I go every week now, and there are three chairs, and I've never asked {him} to put one away. [there, happy, chair, day]
And at four o'clock we both look down the road, just for a second. [there, look back, happy, sunset]
== end funny
pal: Finally. It's for the chess. [close, flat]
It was our game, the one that I'd walked away from two years ago, because it was my turn and I was losing. [there, gasp, shocked, box]
{He} had kept it under {his} coat, with every piece exactly where it was. [there, pal, hold up, smug, box]
~ {He} had it in the bath with {him} last winter, just in case I came by. [pal, flat, shrug]
So I sat down in the rain, and I thought about it, and I made my move. [there, sit, think, rain]
{He} beat me in four seconds, and {he} packed up, and {he} went home whistling. [there, pal, fist pump, laughing]
The blue chair is free on Fridays now, if you want it. [there, flat, chair, day]
== end cliffhanger
{He} pointed past me, and {he} got up, and {he} held on to my arm. [there, pal, point, shocked, rain]
pal: I told you. They were just very busy. [whisper, happy, close]
I turned around, and there was a light on the road, and it was coming toward us through the storm. [there, look back, shocked, storm, lamp, night]
It was somebody with a suitcase, walking slowly, and they had one blue chair on their back. [there, gasp, shocked, suitcase, chair]
{pal} let go of my arm, and {he} straightened {his} collar, and {he} whispered one thing to me. [there, pal, nervous, happy]
pal: Whatever happens now, don't tell them how long I waited. [whisper, face, nervous]
`,
  },
  gift: {
    kind: 'heartfelt', title: 'The same bad gift every year', big: ['THE SAME', 'BAD GIFT'], words: 'birthday gift present christmas party same bad ugly',
    pitch: '{pal} has given me {athing} every birthday for nine years. I finally got rid of them, one day too early.',
    say: ['I made it myself.', 'I saw it and thought of you.'], thing: ['pot', 'sock', 'bowl', 'spoon'], place: ['town square', 'beach', 'museum', 'park'], pal: ['grandma', 'dad', 'grandpa'],
    problems: ['I sell all nine of them', 'I say I don\'t know who it\'s from'],
    text: `
== open rule
In this town, you have to keep every gift you ever get, and I have nine of the same one. [bedroom, facepalm, gift]
== open action
I was on my knees {at}, digging through a stranger's boxes, looking for {athing} that I'd always hated. [there, kneel, panic, box]
== open confession
I sold my birthday presents, all nine of them, for the price of one sandwich. [there, nervous, lean in, gift]
== open question
What do you do when somebody you love gives you the same bad gift every single year? [bedroom, think, gift]
I said thank you nine times, and then I did something stupid. [facepalm]
== setup
Every birthday, {pal} gives me {athing}, and it's always a bit crooked, and {he} always watches my face. [living room, pal, hold up, happy, gift]
pal: {say} [happy, close]
I said it was great, and I put it at the back of my closet with all the others. [bedroom, happy, nervous, box]
~ The closet doesn't close anymore, and I think they're getting along in there. [bedroom, push, flat]
Each one had a tiny scratch on the bottom, and I thought it was the price. [bedroom, hold up, flat, close]
And {pal} used to have shaky hands on those evenings, and {he} said it was from the garden. [living room, pal, nervous, night]
This year I'd turned into somebody who wanted nice things, so I didn't wait for the next one. [bedroom, crossed arms, smug, mirror]
== problem 0
There was a market {at}, so I put all nine on a blanket, and I wrote "please" on a sign. [there, nervous, sign, day]
Nobody wanted them, until a collector came by, and he turned one over and read the bottom. [there, kneel, shocked, man]
He went very quiet, and he bought all of them, and he was nearly running when he left. [there, run, carry, man, box]
+ I bought a sandwich with the money, and it wasn't even a good one. [there, flat, sandwich]
I got home, and {pal} was in the kitchen, and there was flour on the table, and {he} was smiling. [kitchen, pal, happy, cake]
pal: Bring me the others. It's time. Ten is the last one. [close, happy]
== problem 1
I had some new friends over, the kind with very clean shoes, and one of them opened my closet. [bedroom, gasp, nervous, crowd]
They all came falling out, and everybody laughed, and somebody asked me who makes a thing like that. [bedroom, laugh, laughing, crowd]
I said I had no idea, and that they were going in the trash, and I laughed the loudest. [bedroom, laugh, nervous, trash]
Then I saw {pal} in the door, with a plate of cake, and {he} only looked at the floor. [bedroom, pal, sad, cake, door]
+ {He} put the plate down very quietly, and {he} said {he} had forgotten the forks, and {he} didn't come back. [bedroom, pal, walk away, sad, cake]
~ I want to say that the cake was good, but that isn't the point right now. [flat, cake]
By the evening my friends were gone, and so was the trash, and the truck was on its way to {the}. [street, run, nervous, bus, trash]
== climax
I ran until I couldn't feel my legs, and I got there when they were closing up. [there, run, scream, sunset]
I had to give away my watch, and my good shoes, and the jacket that I'd wanted for a whole year. [there, hold up, nervous, shoe]
! It got dark, and I was crawling under the tables with cold hands, counting out loud. [there, crawl, scared, night]
Seven, and eight, and then I had all nine, and I put them down on the ground in a row. [there, kneel, crying, night]
And {pal} was standing behind me, and {he} had the tenth one in {his} hands. [there, pal, hold up, sad, night]
I said I was sorry, and {he} got down on the ground next to me. [there, pal, kneel, crying]
== end twist
{He} turned the first one over, and {he} put my finger on the scratch, and it wasn't a price at all. [there, pal, reach, close]
It was a word, and there was one on each of them, and {he} had never been good at saying things out loud. [there, gasp, shocked, heart]
So I read them in a row: I am so glad it was you who came. [there, crying, happy]
There were nine words in it, if you don't count the last one, and {he} put that down in front of me. [there, pal, happy, gift]
The tenth one said, "along", and it was the most crooked of them all. [there, hug, crying, close]
Now they're on my shelf where everybody can see them, and people ask me where I got those. [bedroom, proud, happy, day]
I tell them that somebody made them for me, with shaky hands. [bedroom, happy, close]
== end happy
I told {him} the truth, that I'd never liked them, and I waited for {him} to be hurt. [there, sad, close]
{He} looked at the ten of them in a row, and {his} mouth began to shake, and then {he} was laughing. [there, pal, laugh, laughing]
pal: I never liked them either. But you were always so happy! [laughing, close]
We laughed until the man from the market came over to see if we were all right. [there, fall over, laughing]
We put a candle into each one, and we sat there in the light, and it was beautiful. [there, sit, happy, night, candle]
This year {he} gave me socks, and I gave {him} {athing}, and I watched {his} face. [living room, pal, gift, happy]
Me: {say} [laugh, laughing]
== end bittersweet
pal: I can't make any more after this one. My hands won't do it. [close, sad]
I looked at {his} hands then, for the first time in years, and I took them, and they were cold. [there, pal, reach, sad]
I asked {him} to show me how it's done, and {he} said it takes a whole evening. [there, sad, happy]
So we made number eleven together, and mine was so much worse than any of {his}. [kitchen, pal, happy, candle, night]
Now I make one every year, on {his} birthday, and my hands shake too, because I want it to be good. [kitchen, kneel, happy, night]
And when I give it to {him}, {he} holds it for a long time, and then I get to say it. [living room, pal, hold up, happy]
Me: {say} [happy, close]
== end funny
pal: I just need them back. They're a set. [flat, close]
It said on the box that you get a free toaster if you send in ten of them. [there, hold up, flat, box]
~ {He} had been at this for nine years, and we already have a toaster. [pal, shrug, flat]
I asked {him} what would have happened if I'd told {him} I didn't like them. [there, crossed arms, flat]
pal: You'd have gotten socks. [flat, close]
We sent them in, and we waited for six weeks, and today the box came. [living room, pal, cheer, happy, box]
It was {athing}. [living room, freeze, flat, close]
== end cliffhanger
{He} didn't say anything about the market, {he} just put the tenth one at the end of the row. [there, pal, kneel, nervous, night]
The moment it touched the others, every one of them began to hum. [there, gasp, shocked, sparkle]
pal: My grandmother gave me ten as well. She said you only get one try. [close, nervous]
The scratches lit up, one after another, and they weren't words, they were a map. [there, point, shocked, sparkle, paper]
And {pal} took my hand, and {he} picked up a bag that {he} had already packed. [there, pal, suitcase, happy]
pal: I've waited nine years to show you this. [whisper, happy, face]
`,
  },
  line: {
    kind: 'heartfelt', title: 'We split the house in half', big: ['MY HALF', 'YOUR HALF'], words: 'fight argue sister brother angry sorry tape line silent house half',
    pitch: '{pal} and I stopped talking over {athing}, so we put a line of tape through the house. It kept moving.',
    say: ['Stay on your side.', 'That is my half.'], thing: ['chair', 'radio', 'pillow', 'ball'], place: ['hill', 'beach', 'lake', 'rooftop'], pal: ['brother', 'sister', 'friendgirl'],
    problems: ['The line goes through the whole town', 'We stop leaving our halves'],
    text: `
== open rule
In this town, when two people have a fight, they put a line of tape between them, and nobody crosses it. [living room, crossed arms, angry]
== open action
I was standing in the storm with my toes on a line of tape, and I couldn't make my feet move. [there, freeze, scared, storm]
== open confession
I didn't talk to {pal} for forty days, and it was about {athing}, and it wasn't even a good one. [living room, sad, lean in]
== open question
What's the smallest thing that you ever stopped talking to somebody about? [living room, think]
For me and {pal}, it was {athing}. [hold up, flat]
== setup
We both wanted the same {thing}, and we both pulled, and we both said things you can't put back. [living room, pal, angry, push]
So {pal} got a roll of tape, and {he} pulled a line right through the middle of the house. [living room, pal, angry, kneel]
pal: {say} [point, angry]
I got the stove and {he} got the fridge, so I had hot water, and {he} had cold soup. [kitchen, flat, pot]
~ The line went through the dog too, and he was very professional about it. [living room, dog, flat]
Every morning my half looked a little bigger to me, and I thought it was because I'd cleaned up. [living room, look around, happy, day]
At night I heard {him} walking around over there, and I thought {he} couldn't sleep because {he} was so angry. [bedroom, lean in, night, sad]
== problem 0
Then {he} took the tape outside, and {he} pulled it down the street, and through the school, and right over the mayor. [street, pal, run, angry]
People had to pick a side to buy bread, and the bus could only turn left. [street, nervous, crowd, bus]
pal: {say} [point, angry, close]
~ The mayor's left half was on my side, and it was the nicer one. [street, flat, mayor]
+ Two families put their dinner tables against the line, so that they could still pass the salt. [street, sad, table, crowd]
We went all the way out to {the}, and there we ran out of tape, and we both sat down with our backs to each other. [there, pal, sit, angry, sunset]
I nearly said something, and then I heard {him} breathe in too, and then neither of us did it. [there, sad, look back]
== problem 1
We stopped going over there for anything, and when I needed salt, I went next door and asked the neighbors. [street, walk, flat, door]
I had my birthday on my half, and there was one plate, and I heard {him} on the other side, humming the song very quietly. [kitchen, sit, sad, cake]
I nearly got up, but then {he} saw me looking, and {he} stopped. [kitchen, sad, look back]
pal: {say} [close, sad]
~ I sang the rest by myself, and I want you to know I did the harmony. [kitchen, sad, hands up, cake]
+ The next day there was half a cake on the line, and I thought {he} just didn't want it. [kitchen, flat, cake]
Then {he} moved out to {the} with a tent, and that was the farthest away that {he} could get. [there, pal, walk away, angry, suitcase]
== climax
That night the big storm came, and the lights went out, and I heard a loud crack from {the}. [there, gasp, scared, storm, night, smack]
I ran out with the {thing} under my arm, and I don't even know why I took it. [there, run, nervous, storm]
{pal} was stuck on the other side, and the ground between us was sliding away. [there, pal, scream, storm, earthquake]
! Every time the lightning came, {he} was a little bit farther down. [there, pal, scream, storm, night, flash]
And there was the tape, right at my feet, and {he} looked at it, and {he} looked at me. [there, freeze, scared, close]
I threw the {thing} into the mud, and I stepped on it, and I jumped over the line. [there, jump, scream, splash]
== end twist
I got {him} back to the house, and we sat on the floor in the dark, and neither of us knew how to start. [living room, pal, sit, sad, night]
Then the light came on, and I saw the floor, and there were marks all over it where tape had been. [living room, look around, shocked]
There were forty of them, each one an inch farther to {his} side than the one before. [living room, kneel, shocked, close]
{He} had been getting up every night to move the line, so that I'd have more room. [living room, pal, sad, nervous]
pal: I didn't know how to say it. So I did it with tape. [close, crying]
{He} had been living in a piece of the house that was as wide as a door. [living room, hug, crying]
We've still got one piece of tape, and it's around the {thing}, because we had to fix it. [living room, happy, hold up, day]
== end happy
I got {him}, and we rolled all the way down in the mud, and we ended up in a heap at the bottom. [there, pal, fall over, scream, splash]
pal: You're on my side. [close, flat]
I said I know, and that I'd always been on it, and {he} punched me in the arm, and then {he} held on. [there, pal, hug, laughing, rain]
We pulled up the tape that same night, and it made a ball as big as a car. [street, push, happy, night]
The whole town came out to help us roll it, and the bus turned right, and everybody clapped. [street, cheer, happy, crowd, bus, day]
We gave the {thing} to the dog in the end, and he never even used it. [living room, dog, laughing]
== end bittersweet
I got {him} out, and we were friends again by the morning, and it was so easy that it made me angry. [kitchen, pal, hug, happy, day]
Because that was forty days, and there were only fifty left before {he} had to leave for a job far away. [kitchen, calendar, sad]
We didn't waste any of them, and we even had breakfast on the line, with a foot on each side. [kitchen, pal, sit, happy, dinner]
Then I carried {his} suitcase to the train, and {he} gave me what was left of the roll of tape. [train, pal, sad, suitcase]
There's one little piece of it on my floor now, and I left it there on purpose. [living room, kneel, sad]
When {he} calls, I stand on {his} side of it. [living room, phone, happy, sunset]
== end funny
I got {him} out, and we stood there in the rain, and we both said sorry at the same time. [there, pal, hug, happy, rain]
Then I said I'd said it first, and {he} said {he} had. [there, pal, angry, point]
~ So we asked the dog, and he moved to the neighbors. [street, dog, walk away, flat]
By midnight there was a new line, and this one goes through the word sorry. [living room, flat, night]
I've got the first half, so I'm only allowed to say "sor". [living room, crossed arms, flat]
{He} has to walk around the house all day, saying "ree". [living room, pal, flat, walk]
And honestly, we've never gotten along better. [living room, pal, laugh, laughing]
== end cliffhanger
I got {him} out, and we ran home and pulled up every inch of tape, and we threw it into the fire. [living room, pal, happy, fire, night]
We sat there all night and talked, and when it got light, I went to make us some breakfast. [kitchen, happy, day, pot]
And there was a line of tape on the kitchen floor. [kitchen, freeze, shocked]
I asked {pal} if {he} thought that was funny, and {he} came in, and {he} went pale. [kitchen, pal, gasp, scared]
It wasn't between us this time, because we were both standing on the same side of it. [kitchen, scared, look around]
And from the other side, where there was nobody, we heard somebody clear their throat. [kitchen, face, scared, whisper]
`,
  },
  // ---------- mystery ----------
  thief: {
    kind: 'mystery', title: 'Who took all of them?', big: ['WHO TOOK', 'THEM ALL?'], words: 'thief steal stolen missing detective clue who crime',
    pitch: 'Every night one more {thing} disappears in our town. I\'m the detective, and the clues lead to my own house.',
    say: ['I saw nothing.', 'It was not me.'], thing: ['spoon', 'shoe', 'bell', 'broom'], place: ['farm', 'hill', 'rooftop', 'graveyard'], pal: ['grandpa', 'friendboy', 'sister'],
    problems: ['The footprints stop at my door', 'The whole town blames {pal}'],
    text: `
== open rule
In this town, somebody steals one {thing} every night, and never anything else. [street, think, nervous]
== open action
I was hiding behind a rock {at} at midnight, and the thief walked right past me, whistling my favorite song. [there, hide, scared, night, rock]
In this town, somebody steals one {thing} every night, and never anything else. [street, think, nervous, day]
== open confession
I solved the biggest crime that this town ever had, and then I wished I hadn't. [street, lean in, nervous]
Somebody was stealing one {thing} every night, and never anything else. [street, think]
== open question
Why would anybody steal one {thing} every night, and leave the gold right next to it? [street, think, trophy]
In this town that was the only question for a month. [look around]
== setup
First it was the baker's, and then the teacher's, and by the third week there were only two left in town. [street, gasp, shocked, crowd]
~ The mayor slept with his in his arms, and it had its own little pillow. [bedroom, mayor, sleep, asleep, pillow]
One was mine, and I was the detective, because I was the only one who had the hat. [street, hands on hips, proud, hat]
I was terribly tired that month, and I woke up every day with mud on my feet, from all that detecting. [bedroom, yawn, flat, day]
{pal} was the first one who ever lost {his}, and it was very old, and {he} had cried about it. [living room, pal, sad, cry]
But when I asked {him} about the thief, {he} looked at my feet, and then {he} looked away. [living room, pal, nervous, look around]
pal: {say} [nervous, close]
== problem 0
On Tuesday it rained, so for the first time there were footprints, and I followed them with my light. [street, sneak, nervous, night, rain]
They went over the bridge, and around the school, and then they turned into my own street. [street, walk, scared, night]
And they stopped at my own front door, and the door was open. [street, freeze, shocked, door, night]
! I stood there with one foot on the step, and upstairs in my dark room, something creaked. [street, look up, scared, night, squeak]
+ I searched the whole house, and I even arrested a coat. [living room, nervous, night]
There was nobody there, except {pal}, who was sitting in the hall with a blanket and a cup of tea. [living room, pal, sit, nervous, teacup]
pal: {say} [close, nervous]
== problem 1
On Tuesday the mayor called everybody together, and he pointed his finger straight at {pal}. [town square, mayor, angry, crowd]
mayor: Somebody saw you out on the street, every single night! [point, angry, close]
pal: {say} [nervous, close]
I said there must be a reason, and I looked at {him} to tell us, and {he} only looked at me. [town square, pal, sad, nervous]
~ I asked {him} if {he} wanted to call a lawyer, and {he} said {he} would rather have a nap. [town square, pal, yawn, flat]
+ They took {his} keys, and they made {him} sit in the school, in a chair that was too small for {him}. [classroom, pal, sit, sad]
So I had one night to prove that it was somebody else, and there was just one {thing} left that wasn't mine. [street, run, nervous, night]
== climax
I set a trap {at}, with a string and a bell, and I sat down, and I told myself to stay awake. [there, sit, nervous, night, bell]
! The wind stopped, and one of the shadows moved, and it came in a straight line, toward me. [there, freeze, scared, night]
Then the bell rang, and I jumped up, and I yelled that it was over. [there, jump, scream, bell]
And I was standing in the middle of my own trap, with the string around my own foot. [there, look around, shocked, rope]
In my hand was the last {thing} in town, and I had no idea how it got there. [there, hold up, shocked, close]
{pal} was standing next to me with a blanket, and {he} didn't look surprised at all. [there, pal, sad, happy, night]
== end twist
pal: You do it in your sleep. I walk behind you, so that you don't fall. [close, happy]
{He} turned me around, and there they were behind the hill, hundreds of them, all in rows. [there, gasp, shocked, night]
And I remembered the day that {he} lost {his}, and how I'd held {him}, and I'd promised I would find it. [there, sad, close]
So that's what I'd been doing, every night, with my eyes closed. [there, crying, look around]
I asked why {he} never told anybody, and {he} put the blanket around me. [there, pal, hug, happy]
pal: {say} [close, happy]
We gave them all back in the morning, and the last one in the last row was {his}. [there, pal, hold up, crying, day]
== end happy
Behind {him} came the mayor, and the baker, and everybody, and they all had their lights on. [there, gasp, nervous, crowd, lamp, night]
I held out my hands, because I thought I was going to be arrested. [there, hands up, sad]
pal: You've been walking in your sleep. We only found out tonight. [close, happy]
~ The mayor said I'd been in his bedroom, and that I had told him he was doing a good job. [there, mayor, crying, happy]
So the whole town took their things back, and then they drew up a list, and somebody walks with me every night. [street, happy, crowd, night]
I've seen it written down, and everybody wants the Tuesday, because on Tuesdays I sing. [street, sleep, happy, crowd, paper]
And {pal} says that I still haven't noticed who always has the Sunday. [living room, pal, happy]
== end bittersweet
pal: I lost mine on purpose. So that you'd have something to look for. [close, sad]
It was the year when I couldn't sleep, and I didn't want to talk, and nobody knew how to help me. [bedroom, sit, sad, night]
{He} gave me a mystery, and it worked too well, and {he} walked behind me for thirty nights to keep me safe. [street, pal, walk, sad, night]
We brought everything back before the sun came up, and nobody ever found out. [street, sneak, happy, sunset]
I sleep all night now, and I'm glad, and {pal} is glad too. [bedroom, sleep, happy, night]
But sometimes I get up and I walk a little, with my eyes only half closed, so that I can hear {him} behind me. [street, pal, happy, night]
== end funny
I did what every good detective does, and I arrested myself. [there, point, flat]
I asked myself where I'd been on those nights, and I said I wanted to speak to my lawyer. [classroom, sit, flat]
~ I was the good cop and the bad cop, and the bad one made me cry. [classroom, angry, crying]
The mayor came to hear it, and he said it was the fastest case he had ever seen. [classroom, mayor, clap, happy]
So I got a medal for catching the thief, and I got a week of cleaning the streets for being the thief. [town square, hold up, proud, trophy, broom]
I asked {pal} why {he} didn't tell me I was making a fool of myself. [street, angry, broom]
pal: {say} [laughing, close]
== end cliffhanger
We carried them all back to town, and in the morning every door had its own {thing} again. [street, pal, happy, day, door]
I tied my foot to the bed that night, and {pal} sat next to me, and I didn't move until it was light. [bedroom, pal, sleep, asleep, night, rope]
We were eating breakfast when the baker came running, and he was out of breath. [kitchen, gasp, nervous, dinner]
It had happened again, and this time they were all gone, every single one, in one night. [kitchen, shocked, close]
I looked at the rope, and {pal} looked at the rope, and then {he} looked down at {his} own feet. [bedroom, pal, shocked, rope]
And there was mud on them. [bedroom, pal, scared, face]
`,
  },
  phone: {
    kind: 'mystery', title: 'The phone is never for us', big: ['WHO IS', 'WALTER?'], words: 'phone call ring calls stranger walter number',
    pitch: 'Every day at four a phone rings {at}, and somebody asks for Walter. Nobody in town is called Walter.',
    say: ['Sorry, wrong number.', 'Walter is out.'], thing: ['teacup', 'hat', 'umbrella', 'bottle'], place: ['train', 'diner', 'park', 'library'], pal: ['friendgirl', 'grandpa', 'robot'],
    problems: ['We look for Walter everywhere', 'They come to take the phone away'],
    text: `
== open rule
In this town, a phone rings {at} every day at four, and it's always for somebody named Walter. [there, point, nervous, phone, bell]
== open action
A man was about to cut the wire of the phone {at}, and it was one minute before four. [there, man, scream, panic, phone]
== open confession
I told a lie on the phone once, and it was only one word, and it was the best thing I ever did. [there, phone, nervous]
== open question
If a phone rang in an empty place, and it wasn't for you, would you pick it up? [there, think, phone, bell]
There's one {at}, and it's always for Walter. [there, phone]
== setup
There's no Walter in our town, and there never was, and I've checked, because I was bored. [street, shrug, book]
{pal} was {at} every day to pick it up, and {he} was always very kind about it. [there, pal, phone, happy]
pal: {say} [happy, phone]
And the lady on the other end was never cross, she just asked what we'd had for lunch. [there, happy, phone]
~ I said it was fish fingers, and there was a long silence, and then she said, "Again?" [there, flat, phone]
Old Mrs. Finch, whose window looks right down on that phone, waved at us every time we hung up. [there, wave, happy, caller]
Under the phone was {athing}, and somebody had scratched a W into it, a long time ago. [there, hold up, shocked, close]
== problem 0
So I decided that we would find Walter, and we put up posters, and I drew what I thought he looked like. [street, proud, poster]
~ Three people said he looked like a potato, and a potato farmer came and was very hurt. [street, nervous, potato]
We asked at the school, and the hospital, and we read every name in the graveyard. [graveyard, sneak, nervous, fog]
! In the last row there was a stone with no name on it, and it had fresh flowers. [graveyard, freeze, scared, tombstone, flower, night]
+ The flowers still had their price on them, and they came from a shop on our own street. [graveyard, think, flower]
Then it was nearly four again, and I still had nothing to tell her, so I ran. [there, run, nervous, clock]
But there was a man at the phone, and he said it was old, and that he'd come to switch it off. [there, man, flat, phone]
== problem 1
Then one Monday there was a note on it, and it said nobody uses this phone, so it would be gone by Friday. [there, gasp, shocked, paper, phone]
I told them that somebody does use it, and they asked me who, and I said it's for Walter. [there, nervous, man]
man: And which one of you is Walter? [flat, close]
pal: {say} [nervous, close]
~ The man wrote that down, and he asked how to spell it, and we didn't agree. [there, man, think, flat, paper]
+ We sat in front of it all week, and we took turns, and {pal} brought blankets. [there, pal, sit, happy, night]
On Friday he came with his big scissors, and it was nearly four. [there, man, walk in, nervous, clock]
== climax
It started to ring, and the man had his hand on the wire, and he told us that this was the last one. [there, man, scream, phone, bell]
I picked it up, and her voice was very small that day. [there, phone, worried, close]
caller: Is Walter there? Please? [sad, close]
{pal} looked at me, and {he} shook {his} head, because we had never once lied to her. [there, pal, shake head, sad]
! The wire was already sparking, and her voice was going away, like somebody walking down a long hall. [there, scared, phone, flash]
So I held on to the phone with both hands, and I said it. [there, phone, scared]
Me: Yes. This is Walter. [nervous, close]
== end twist
It was quiet for so long that I thought she was gone, and then she laughed. [there, shocked, phone]
caller: Oh, sweetheart. There is no Walter. [happy, close]
And I heard it twice, once in the phone, and once from the window up there. [there, look up, shocked]
Mrs. Finch was standing behind the curtain with the phone in her hand, and she looked like somebody who's been caught. [there, caller, nervous, phone]
She had dialed a wrong number one day, and somebody had been so nice about it that she never stopped. [there, caller, sad, close]
We went up, and there were eleven cups on the table, as if she'd been practicing. [living room, caller, happy, teacup]
The phone is gone now, and it doesn't matter, because every day at four we ring her doorbell, and I say that it's Walter. [living room, pal, happy, door, bell]
== end happy
caller: Walter! I've still got your {thing}! [happy, close]
And behind us somebody dropped his scissors, and it was the man who had come to cut the wire. [there, man, gasp, shocked]
man: That's my middle name. Nobody calls me that. Only my sister did. [sad, close]
They had lost each other when they were small, and all she'd had was the number of a phone that he used to play with. [there, man, crying, close, phone]
I gave him the phone, and he couldn't say anything, so {pal} told her what he'd had for lunch. [there, pal, happy, phone, man]
She came on the evening train, and they stood there and held on to each other until the lights went on. [train, man, caller, hug, crying, night]
The phone is still there, and there's a sign on it now that says: please pick up. [there, happy, sign, phone, day]
== end bittersweet
caller: I knew you'd pick up one day. I only wanted to say good night. [sad, close]
So I said good night, and she said it too, and then the line was quiet, and the man cut the wire. [there, sad, phone, man]
I kept the {thing} with the W on it, and I never found out who he was, or if he ever knew. [there, hold up, sad, sunset]
{pal} said it was a lie, and then {he} said it was maybe the good kind. [there, pal, sit, sad]
They put a bench where the phone used to be, and we sit there every day at four. [there, pal, sit, happy, bench, day]
Nothing rings, but we always tell each other what we had for lunch. [there, happy, bench, sandwich]
== end funny
caller: Good. You owe me forty dollars. [flat, close]
I said I'd meant a different Walter, and she said they always do. [there, nervous, phone]
~ She'd been calling for eleven years, and that's how I learned about interest. [there, shocked, phone]
She told me she was coming over, and the man put down his scissors, because now he wanted to see that. [there, man, happy, phone]
So {pal} and I hid in the bushes, and at five a very small old lady came by with a very large bag. [there, hide, nervous, caller, bush]
She asked the man if he was Walter, and he looked at the bag, and he looked at us. [there, man, nervous, caller]
man: Sorry, wrong number. [nervous, close]
== end cliffhanger
caller: Then listen, Walter. We don't have much time. [whisper, scared, close]
She said there was a key inside the {thing}, and that I must not give it to the man with the scissors. [there, phone, scared]
I looked up, and he'd stopped cutting, and he was looking at me in a very different way. [there, man, freeze, smug]
{pal} turned the {thing} over, very slowly, and something in there went clink. [there, pal, nervous, key, clunk]
man: You told me there was no Walter. [smug, close]
And then every phone in the whole town began to ring. [street, look around, scream, phone, bell, night]
`,
  },
  invite: {
    kind: 'mystery', title: 'Everyone got one except me', big: ['EVERYONE', 'BUT ME'], words: 'party invited invitation secret left out alone letter friends',
    pitch: 'The whole town got a secret invitation, and everybody stops talking when I walk in. Then I see who signed it.',
    say: ['Ask me later.', 'I can explain.'], thing: ['cake', 'balloon', 'candle', 'chair'], place: ['rooftop', 'farm', 'stage', 'library'], pal: ['friendboy', 'sister', 'robot'],
    problems: ['I follow them', 'I ask the worst liar in town'],
    text: `
== open rule
In this town, you can't keep a secret, so when everybody had one, I knew it was about me. [street, nervous, crowd]
== open action
I kicked the door open {at}, and two hundred people turned around, and nobody said a word. [there, kick, angry, crowd, door]
== open confession
I ruined a party that I wasn't invited to, and the strange part is whose name was on the invitation. [street, lean in, nervous, letter]
== open question
Have you ever walked into a room, and everybody stopped talking? [street, nervous, crowd]
It happened to me for a whole week, in every room in town. [look around]
== setup
It started with a red envelope, and the baker had one, and my teacher, and even the man who hates everybody. [street, point, shocked, letter]
~ The neighbor's cat had one, and it put its paw on it when I came closer. [yard, cat, shocked, letter]
I looked in our mailbox every morning, and there was nothing in it for me. [street, sad, mailbox, day]
{pal} had been acting funny too, and {he} had borrowed my good pen, and {he} asked me how I write my name. [bedroom, pal, nervous, paper]
{He} doesn't have a lot of friends, and last year {he} had a party, and I was the only one who came. [living room, pal, sit, sad, cake]
So I asked {him} straight out if {he} knew anything about the envelopes. [living room, crossed arms, lean in]
pal: {say} [nervous, close]
== problem 0
On Saturday everybody walked out of their houses at the same time, and each of them was carrying {athing}. [street, walk, crowd, sunset]
I followed them from tree to tree, and when they stopped, I was a bush. [street, hide, nervous, bush]
~ A dog came over, and I don't want to say what he thought of my bush. [street, dog, flat, bush]
They went all the way to {the}, and I saw them going in, one after another, and the lights went out. [there, peek, nervous, crowd, night]
! Then it was completely dark, and I heard two hundred people trying not to breathe. [there, lean in, scared, night]
+ I told myself I didn't even want to go, and I told myself four times. [there, sit, sad, night]
On the ground was one of the red envelopes, and I picked it up, and I turned on my light. [there, kneel, nervous, letter, night]
== problem 1
There's one person in town who can't lie, and that's the mayor, so I went to his office. [office, walk in, angry, mayor]
mayor: There's no party on Saturday! And it's not {at}! [nervous, close, panic]
I hadn't said anything about a party, and he put his hat over his whole face. [office, mayor, cover eyes, nervous, hat]
~ From under the hat he also told me he dyes his mustache. [office, mayor, nervous, flat]
+ I said it was fine, and that I hate parties, and my voice went funny in the middle. [office, sad, walk away]
I asked him who was giving it, and he pushed the red envelope over to me, and he ran. [office, mayor, run, scream, letter]
So I took it with me to {the}, and I only opened it when I was standing outside in the dark. [there, nervous, letter, night]
== climax
It said: please come, please bring {athing}, and please don't tell. [there, hold up, shocked, letter, close]
And at the bottom it was signed, and the name was mine. [there, gasp, shocked, letter, face]
Somebody had written to the whole town, and they'd pretended to be me. [there, angry, letter]
I could go home and be angry, and nobody would ever know I'd been there. [there, think, sad, night]
But I wanted to see their face, so I took a deep breath, and I kicked open the door. [there, kick, angry, door, smash]
The light went on, and everybody was there, and in the middle, all alone under the lamp, stood {pal}. [there, pal, nervous, crowd, spotlight]
== end twist
It was {his} birthday, and I had forgotten it, and {he} went as white as a sheet. [there, pal, scared, close]
pal: Nobody comes when I ask. So I asked as you. [close, sad]
I still had that letter in my hand, and two hundred people were waiting for me to say something. [there, look around, nervous, crowd]
So I put it in my pocket, and I said I was sorry for being late to my own party for {him}. [there, happy, letter]
I watched {him} understand it, and {his} whole face came apart, and then {he} was laughing. [there, pal, crying, happy, close]
I think they'd all have come for {him} anyway, if they'd known how good {he} is at dancing. [there, pal, dance, happy, crowd, confetti]
This year {he} wrote the invitations again, and {he} signed them with {his} own name, and we ran out of chairs. [there, cheer, happy, crowd, chair, day]
== end happy
pal: You weren't supposed to come until eight! [hands up, scream, close]
Everybody shouted surprise, a bit late, and a big sign fell down on the mayor. [there, cheer, happy, crowd, sign, confetti]
It was the day that I moved here, one year ago, and I hadn't even remembered it. [there, gasp, shocked]
{pal} had signed them with my name, because {he} said it was the only name that everybody comes running for. [there, pal, proud, happy]
~ The man who hates everybody had baked, and he told me not to make a big thing out of it. [there, flat, cake]
I said I'd thought nobody wanted me, and two hundred people looked very guilty. [there, sad, happy, crowd]
Now I know that when this town stops talking, it's about to get really loud. [there, cheer, laughing, crowd]
== end bittersweet
It was a goodbye party, and it was for {him}, and {he} was the only one who didn't know how to tell me. [there, pal, sad, close]
pal: I thought, if it came from you, then it would feel like you already knew. [close, crying]
{He} was leaving in the morning, and {he} had practiced it in front of the mirror all week. [there, pal, sad, mirror]
I wanted to shout, and instead I asked {him} to dance, and we were both really bad at it. [there, pal, dance, sad, happy]
We were the last ones there, and we blew out every candle, and I took the biggest one home. [there, pal, sad, night, candle]
I light it when {he} calls, and I've got a red envelope on my wall, with my own name on it. [bedroom, phone, happy, letter]
== end funny
pal: I ran out of room at the bottom. [nervous, close]
It was supposed to say, "don't tell," and then my name, but {he} had put in a period. [there, hold up, flat, letter]
So it was a surprise for me, and everybody there thought I was the one who was giving it. [there, shrug, flat, crowd]
~ The baker asked me where the food was, and that's a really hard question at your own surprise party. [there, nervous, hands up]
They had all brought {athing}, because I had asked for it, so now there were two hundred of them, and no forks. [there, shocked, crowd]
I asked {pal} what we should do with them. [there, look around, flat]
pal: {say} [laughing, close]
== end cliffhanger
pal: You got my letter. Good. Close the door. [whisper, scared, close]
Nobody was smiling, and there was no music, and all the windows were covered with blankets. [there, look around, scared, crowd]
{He} had used my name, because it was the only one in town that wasn't on the list. [there, pal, nervous, close]
I asked {him} what list, and the whole room looked at the door behind me. [there, look back, scared, crowd]
Something out there went from house to house, and it was knocking, and it was very polite. [street, night, scared, knock, shadow monster]
And then we heard it put something through the slot, and it was a red envelope, and it was for me. [there, freeze, scared, letter, face]
`,
  },
  // ---------- action ----------
  robot: {
    kind: 'action', title: 'The robot comes every Tuesday', big: ['EVERY', 'TUESDAY'], words: 'robot machine attack battle hero fight superhero tuesday',
    pitch: 'A giant robot attacks {the} every Tuesday at three, and {pal} always stops it. This Tuesday, {pal} can\'t.',
    say: ['Is that all you have?', 'I had plans today.'], thing: ['umbrella', 'broom', 'radio', 'trophy'], place: ['town square', 'beach', 'football field', 'arena'], pal: ['grandma', 'sister', 'friendgirl'],
    problems: ['I have to do it alone', 'This time there are two'],
    text: `
== open rule
In this town, a giant robot attacks {the} every Tuesday at three, and it's always on time. [there, point, flat, giant robot]
== open action
The robot's foot came down, and it stopped one inch over my head, and all I had was {athing}. [there, low, scream, giant robot, smash]
== open confession
I told everybody I could beat the robot, and I'd only ever carried the bag. [there, nervous, lean in, giant robot]
== open question
What would you do if a giant robot came to your town every Tuesday? [there, think, giant robot]
We put it in the calendar. [shrug, calendar]
== setup
The shops close at ten to three, and people take in their washing, and then {pal} walks out to {the} all alone. [street, pal, walk, proud]
{He} is the only one who's ever beaten it, and {he} does it with {athing}, and {he} always says the same thing. [there, pal, hands on hips, proud, giant robot]
pal: {say} [smug, close]
I'm the one who carries the bag, and I hold it very well. [street, carry, proud]
~ I've also got a whistle, but they've asked me not to. [street, flat, hands up]
Every time it's the same, it stomps around, and it reaches for that {thing}, and {he} jumps out of the way. [there, pal, jump, giant robot, whoosh]
There was a big dent in its chest, and it always had one hand on it, and I thought that was just how it stood. [there, look up, giant robot, nervous]
== problem 0
But this Tuesday {pal} had hurt {his} back, and {he} couldn't even get out of bed, and it was five to three. [bedroom, pal, sleep, sad, clock]
So I took the {thing}, and I told {him} I could do it, and my knees made a noise. [bedroom, proud, nervous]
I went out there, and the ground shook, and a shadow fell over the whole street. [street, look up, scared, giant robot, earthquake]
Me: Is, um. Is that all you have? [nervous, close]
~ It looked behind me to see if somebody else was coming. [there, giant robot, flat]
I ran between its legs, and it turned, and it took the roof off the bank like a lid. [there, run, scream, giant robot, smash]
+ I threw the whole bag at it, and there was a sandwich in there that I still think about. [there, throw, scream, sandwich, giant robot]
! Its eyes went red, and it got down on its knees, so that it could see where I was hiding. [there, hide, scared, giant robot, night]
== problem 1
But this Tuesday the ground shook twice, and when the smoke was gone, there were two of them. [there, gasp, scared, giant robot, earthquake]
pal: {say} [smug, close]
{He} ran at the first one, and the second one caught {him} out of the air, like a fly. [there, pal, jump, scream, giant robot]
The {thing} came down right in front of my feet, and everybody looked at it, and then everybody looked at me. [there, freeze, nervous, crowd]
~ I looked behind me too, but there was only a wall. [there, look back, flat, brick wall]
+ I picked it up the wrong way around, and then I picked it up the other wrong way around. [there, nervous, hold up]
So I ran, and I slid under the first one, and it hit itself in the leg. [there, run, scream, giant robot, boom]
! Then both of them turned around very slowly, and they bent down, until all that I could see was eyes. [there, freeze, scared, giant robot]
== climax
I was against the wall with nowhere left to run, and the big hand was coming down. [there, freeze, scream, giant robot, low]
I could hear {pal} shouting at me to hit it, right in the dent, as hard as I could. [there, pal, scream, point]
I lifted the {thing} over my head, and the robot didn't even move, it only closed its eyes. [there, hold up, scared, giant robot]
I'd carried that bag for three years, and I'd never been this close, and it was shaking. [there, shocked, giant robot, close]
Everybody was yelling at me to do it. [there, scream, crowd]
And I put my arms down. [there, sad, close, stop]
== end twist
I put my hand on that dent, and it was a little door, and behind it was a hole, and I knew that shape. [there, reach, shocked, giant robot, door]
So I took the {thing}, and I pushed it in, and it went click. [there, push, nervous, click]
The red lights turned green, and the robot took the longest breath, and it sat down in the middle of the street. [there, giant robot, sit, happy, sparkle]
It had never been attacking us, it had only come to ask for its part back, every week, as politely as it could. [there, sad, giant robot]
pal: Three years. And it never once hit me back. [close, sad]
It still comes every Tuesday at three, but now it brings a chair. [there, giant robot, happy, chair, day]
And when the kids climb up on it, it looks at {pal}, and in a voice like an old radio, it says what {he} always says. [there, giant robot, happy, crowd]
machine: {say} [happy, close]
== end happy
The robot opened one eye, and then it put out one finger, and it patted me on the head. [there, giant robot, happy, shocked]
Everything went quiet, and somewhere at the back, one person began to clap. [there, clap, happy, crowd]
It was lonely, that was all, and for years we'd been the only ones who played with it. [there, giant robot, sad, close]
{pal} limped over, and {he} looked up at it, and {he} held out {his} hand. [there, pal, limp, happy, giant robot]
Now it lifts the roof off the school when it's hot, and it puts it back at three. [school yard, giant robot, happy, sun]
I've still got the bag, but there's a cape in it now, and it's mine. [street, proud]
On Tuesdays, we do it again, just for fun, and it always lets me win. [there, fist pump, happy, giant robot, crowd]
== end bittersweet
It opened its eyes, and it gave a little nod, as if somebody had finally understood something. [there, giant robot, sad, close]
It was so old, and so tired, and it had only kept coming because {pal} was always there. [there, giant robot, sad]
{pal} leaned against its foot, and the two of them watched the sun go down, and neither of them said much. [there, pal, sit, sad, giant robot, sunset]
pal: You were the best one I ever had. [close, crying]
And at the end of the day, its lights went out, one after another, very softly. [there, giant robot, asleep, night, sad]
It stands there now with flowers growing on its shoulders, and it's got birds. [there, giant robot, flower, bird, day, happy]
We still close the shops on Tuesdays at ten to three, and we all go out and say hello. [there, wave, happy, crowd, giant robot]
== end funny
Then a little door in its head opened, and a man looked out, and he had a clipboard. [there, man, flat, giant robot]
man: Sorry, is this 14 Hill Street? [flat, close]
I said that this was Mill Street, and he looked at his paper, and he looked at three years of smashed roofs. [there, man, shocked, paper]
~ He asked me if I thought that anybody had noticed. [there, man, nervous, flat]
He'd only been trying to deliver {athing}, and I had to sign for it. [there, flat, paper, box]
So the robot turned around very carefully, and it stepped on the bank one last time. [there, giant robot, walk away, smash]
Now every Tuesday at three, there's a lot of noise from Hill Street. [street, happy, look back, boom]
pal: {say} [laugh, laughing]
== end cliffhanger
The robot opened its eyes, and it looked at me, and it put one finger over the place where its mouth would be. [there, giant robot, nervous, close]
Then it picked me up, and it put me down behind it, very gently, and it turned to face the sea. [there, giant robot, scared, low]
That's when I saw its back, and it was covered in scratches, and they were as long as a bus. [there, gasp, shocked, giant robot, close]
It had never come here to fight us, it had come here to stand in the way. [there, giant robot, shocked]
pal: What day is it tomorrow? [scared, close]
And behind the hills, something a lot bigger took its first step. [hill, look back, scream, kraken, night, earthquake]
`,
  },
  dragon: {
    kind: 'action', title: 'We ran from the wrong one', big: ['DON\'T LOOK', 'BACK'], words: 'dragon fire fly chase run wings egg monster knight castle',
    pitch: 'A dragon chased {pal} and me across the whole town. It was never looking at us.',
    say: ['Run now, talk later.', 'This is your fault.'], thing: ['ball', 'egg', 'lamp', 'bell'], place: ['castle hall', 'hill', 'farm', 'library'], pal: ['brother', 'friendgirl', 'dog'],
    problems: ['Through the town on a bike', 'Up, because there is no more down'],
    text: `
== open rule
In this town, a dragon sleeps {at}, and there's only one rule, and that's to never touch what it's lying on. [there, point, nervous, dragon]
== open action
The street behind us was on fire, and {pal} was pedaling, and I was holding the thing that the dragon wanted. [street, scream, dragon, fire, bike]
== open confession
I took something from a dragon, and I put it in my backpack, and I thought it wouldn't notice. [there, sneak, nervous, dragon]
== open question
How fast can you run with a dragon behind you? [street, lean in, nervous, dragon]
I can tell you exactly, because I've been chased by ours. [run]
== setup
It had been asleep for a hundred years, and under its chin was {athing}, and it was glowing. [there, peek, shocked, dragon, asleep, sparkle]
{pal} told me not to, and I said I only wanted to hold it for a second. [there, pal, nervous, reach]
It was warm, and it was humming, and then it wasn't dark in there anymore, because two big eyes were open. [there, gasp, scared, dragon, night]
pal: {say} [scream, close]
The dragon roared, and the strange thing was that it looked right over our heads when it did. [there, dragon, scream, roar]
I thought it just had bad eyes, because it was so old. [street, run, nervous]
~ I shouted that I was a big fan, and that didn't help at all. [street, run, scream, dragon]
== problem 0
We jumped on my bike, and {pal} pedaled, and behind us the street lit up like a birthday cake. [street, pal, ride, scream, bike, fire, dragon]
We went through the market, and through a wedding, and out through the cake. [town square, ride, scream, cake, bike, smash]
~ I still had a little bride on my head when we got to the bridge. [street, flat, bike, cake]
+ The dragon could have caught us ten times, and each time it just blew its fire a bit to the left. [street, dragon, fire, shocked]
Then it got cold, and that made no sense with all that fire, and the lamps behind us went out, one by one. [street, look back, nervous, night, fog]
! I heard something breathing that wasn't the dragon, and it was a lot closer. [street, scared, night, shadow monster]
The front wheel hit a stone, and we flew, and we landed {at} again, right back where we'd started. [there, fall over, scream, bike, smash]
== problem 1
We ran up the stairs, because there was no other way, and each step fell down right after we'd left it. [staircase, run, scream, smash]
The dragon put its head in through the window, and it burned the whole wall behind us. [staircase, dragon, fire, scream]
pal: {say} [run, scream, close]
+ I said it had missed us again, and {pal} said that maybe I should tell it to practice. [staircase, pal, run, angry]
We came out on the roof, and there was only the sky, and it was getting cold up there. [rooftop, nervous, night, wind]
! And something was coming up the stairs after us, slowly, and it wasn't the dragon, because the dragon was outside. [rooftop, look back, scared, night, shadow monster]
Then the roof broke, and we fell all the way down, and we landed {at} in a cloud of dust. [there, fall over, scream, smash, dust]
== climax
The dragon came down in front of us, and its wings went from one wall to the other. [there, dragon, scream, low, earthquake]
{pal} got in front of me, and {he} was shaking all over, and {he} didn't move. [there, pal, scared, dragon]
It opened its mouth, and I could see the fire coming up, and it was still looking over our heads. [there, dragon, fire, scared, close]
I had the {thing} in my hands, and I could throw it away and run, or I could do the one thing that I hadn't done. [there, think, scared, sparkle]
And that was to turn around. [there, look back, scared, close, stop]
== end twist
It was right behind us, as tall as the house, and it was made of cold and dark, and it had its arms open. [there, gasp, scream, shadow monster, night, low]
It had been behind us from the second that I picked up that light. [there, scared, shadow monster]
I threw myself on top of {pal}, and the dragon's fire went over us, and it was like the sun coming up. [there, dragon, fire, scream, explosion]
And when I opened my eyes, there was nothing left of it, only a bit of cold air. [there, happy, look around, dust]
For a hundred years it had been lying on that light to keep the dark away from us, and we'd called it a monster. [there, dragon, sad, close]
I put the {thing} back under its chin, and {pal} brought it a blanket, and it was much too small. [there, pal, dragon, happy]
Now there's a new rule, and it's to say good night to it, and the whole town does. [there, wave, happy, crowd, dragon, night]
== end happy
There was nobody behind us, but there was a wall, and in the wall was a nest, and in the nest sat a tiny dragon, crying. [there, gasp, shocked, baby dragon]
It had been trying to get to it all the time, and we'd been standing in the way. [there, dragon, sad, close]
It was scared of the dark, and I was holding its night light. [there, sad, hold up, sparkle]
So I put the {thing} down next to it, and it stopped crying, and it sneezed a little flame on my shoe. [there, kneel, happy, baby dragon, fire, shoe]
The big one put its head down on the floor next to us, and it let out a long breath, and it was so warm. [there, pal, dragon, happy]
We babysit on Fridays now, and {pal} reads to it, and it always wants the one about the knight. [there, pal, sit, happy, baby dragon, book]
It thinks that it's a comedy. [there, laughing, baby dragon]
== end bittersweet
There was a door behind us that I'd never seen, and it was open, and behind it was nothing but stars. [there, gasp, shocked, door, star, night]
The light that I was holding was the key, and the dragon had been waiting for somebody to pick it up for a hundred years. [there, sparkle, dragon, sad]
It wasn't angry, it was in a hurry, because the door was already closing. [there, dragon, sad, clock]
I held up the {thing} as high as I could, and {pal} held me up, and the door stopped. [there, pal, hold up, scream, sparkle]
It bent down and it put its warm nose against my head for a second, and then it flew home. [there, dragon, crying, close, stars]
There's nothing sleeping there now, and it's cold in the winter, and we never noticed before who was keeping us warm. [there, shiver, sad, snow]
We leave a lamp in the window, and {pal} says that one of the stars is moving. [bedroom, pal, look up, happy, night, lamp]
== end funny
Behind us was a very large sign, and it said: please take a number. [there, look up, flat, sign]
~ Under it there was a little machine with paper tickets, and we'd run past it twice. [there, facepalm, paper]
The dragon pointed at it with one claw, and it was breathing very hard, and it looked so tired of this. [there, dragon, flat, close]
I took a ticket, and it said four hundred and twelve, and the dragon looked up, and it called out number nine. [there, hold up, flat, paper, dragon]
So we sat down, and there was a knight next to us, and he said that the soup is good. [there, sit, flat, bench]
We've been here since Tuesday, and {pal} has made friends, and I've still got the {thing}. [there, pal, happy, sit]
pal: This is your fault. [flat, close]
== end cliffhanger
There was nobody there, only our own two shadows on the wall, in the light of the fire. [there, nervous, fire, look around]
I let out my breath, and I gave the {thing} back to it, and I said we were really sorry. [there, dragon, bow, happy]
The dragon took it, but it didn't lie down, and it was still staring at that wall. [there, dragon, scared, close]
So {pal} looked too, and then {he} lifted one arm, very slowly, and {he} put it down again. [there, pal, scared, wave]
pal: Mine didn't move. [whisper, scared, face]
And then the dragon got up, and it ran. [there, dragon, run, scream, earthquake]
`,
  },
  cloud: {
    kind: 'action', title: 'The storm that follows one person', big: ['THE STORM', 'KNOWS US'], words: 'storm cloud rain lightning weather wind tornado thunder flood',
    pitch: 'A little cloud follows {pal} everywhere. Today it turned into the biggest storm that anybody has ever seen.',
    say: ['It is only weather.', 'I like the rain.'], thing: ['umbrella', 'boot', 'bucket', 'bell'], place: ['hill', 'beach', 'rooftop', 'lake'], pal: ['friendboy', 'sister', 'grandpa'],
    problems: ['We try to outrun it', 'The town wants {pal} to leave'],
    text: `
== open rule
In this town, a little gray cloud follows {pal} wherever {he} goes, and it's been there for a year. [street, pal, point, cloud, rain]
== open action
A whole bus flew over our heads, and {pal} held on to me and said sorry, because it was {his} storm. [street, pal, scream, storm, bus, wind]
In this town, a little gray cloud follows {him} around, and it's been there for a year. [street, pal, point, cloud, rain, day]
== open confession
Everybody thinks that the storm was {pal}'s fault, and I let them think it, because I didn't know yet. [street, nervous, sad, storm]
It started as a little gray cloud that followed {him} around for a year. [street, pal, cloud, rain]
== open question
What do you do when it rains on one person you love, and on nobody else? [street, think, rain, cloud]
It happened to {pal}, every day, for a whole year. [street, pal, rain]
== setup
It rained on {him} at the beach, and in the bath, and once inside a library. [library, pal, rain, flat, book]
~ The fish at the pet shop had a really good year. [shop, fish, happy, flat]
{pal} never got angry about it, {he} just put up {his} collar. [street, pal, happy, rain]
pal: {say} [happy, close]
I had a hard year too, but I didn't tell anybody, I just said I was fine, and I smiled a lot. [street, happy, nervous]
So I carried {athing} for {him}, and I never left {him} alone for one minute, because I thought {he} needed me. [street, carry, proud, rain]
It was funny, though, once I was away for a weekend, and it was sunny here the whole time, and {he} never said a word about it. [living room, think, flat]
== problem 0
On Monday I got some bad news, and I said I was fine, and the cloud turned black. [street, happy, nervous, storm, cloud]
First it took the hats, and then the trees, and then it took the roof off the school. [school yard, scream, storm, tree, smash]
So I took {pal} by the arm, and we ran, and it came after us, down every street. [street, pal, run, scream, storm]
~ We hid in a phone booth, and then the phone booth was in another town. [street, spin, scream, phone, storm]
+ I told {him} that everything was fine, and that was when the lightning got the clock tower. [town square, nervous, storm, smash]
pal: {say} [nervous, close]
! The sky came down so low that I could have touched it, and it was growling like a dog. [street, look up, scared, storm, night, growl]
There was nowhere left to go but up, so we climbed all the way to {the}. [there, pal, run, nervous, storm]
== problem 1
On Monday I got some bad news, and I said I was fine, and the cloud turned black. [street, happy, nervous, storm, cloud]
By noon it had eaten the whole sky, and the river was in the streets. [street, panic, scream, storm, crowd]
mayor: It follows {him}! {he} has to leave, tonight! [point, angry, close]
~ He was sitting in a bathtub when he said it, and he was going past quite fast. [street, mayor, flat, splash]
I shouted at all of them, and with every word, the thunder got louder. [street, angry, scream, storm, smack]
+ I told them I'm never angry, and a tree came down. [street, angry, storm, tree, smash]
pal: {say} [sad, close]
But in the night {he} packed {his} bag, and {he} went up to {the} all alone, so that nobody would get hurt. [there, pal, walk away, sad, suitcase, storm, night]
! I went after {him}, and the wind had teeth, and I couldn't hear my own voice. [there, run, scared, storm, night]
== climax
Up there the storm stood on one leg and turned around us like a wall. [there, scream, storm, low, wind]
I held on to {pal}, and I yelled at the cloud to leave {him} alone. [there, pal, scream, storm]
pal: Let go of me! Just for a second! [scream, close, storm]
I didn't want to, because I was sure it would take {him}, and my fingers hurt. [there, scared, storm, close]
But {he} looked so calm, and {he} had never once lied to me, so I opened my hands. [there, pal, sad, storm]
{He} took ten steps back, and we both looked up. [there, pal, look up, nervous, storm]
== end twist
There was sun on {his} face, for the first time in a year, and all the rain was falling on me. [there, pal, shocked, sun, rain]
It had never followed {him}, it was mine, and {he} had just never let me stand in it alone. [there, gasp, crying, rain]
pal: I've known since the first day. I was waiting for you to say it. [close, sad]
So I said it, I said I'm not fine, and I haven't been fine all year, and then I cried like a little kid. [there, cry, crying, rain]
It rained as hard as it could, and then a bit less, and then it was only dripping. [there, pal, hug, sad, rain]
I've still got a cloud, a little white one, and it comes by about once a month. [street, happy, cloud, day]
And when it does, I don't say that I'm fine, I say what {he} always says. [street, pal, happy, rain]
Me: {say} [happy, close]
== end happy
And the cloud looked at {him}, and then it looked at me, and it didn't know where to go. [there, look up, shocked, cloud]
It got smaller, and it began to shake, and I knew that, because I've had dogs. [there, sad, cloud, close]
It was only a baby, and it had lost the others, and it stayed with the one person who never yelled at it. [there, pal, happy, cloud]
So {pal} and I climbed as high as we could, and we rang the {thing}, and we waved our coats. [there, pal, wave, happy]
And from behind the mountains came a whole herd of them, big and slow and white. [there, look up, happy, cloud, sunset]
It went so fast that it lost some hail, and it rained on {pal} just one more time, and that was a kiss. [there, pal, happy, rain, heart]
When it's hot now, {he} whistles, and one of them always comes over. [street, pal, happy, sun, cloud]
== end bittersweet
The storm followed {him}, all of it, and {he} nodded, as if {he} had known. [there, pal, sad, storm]
pal: It needs somebody who isn't scared of it. And it needs the sea. [close, sad]
So we got {him} a little boat, and the whole town came, and the mayor was the first one who said sorry. [beach, mayor, sad, crowd]
{He} sailed out with {his} hand up in the air, and the storm lay down over {him} like a big gray dog. [beach, pal, wave, sad, storm, sunset]
There are places in the world that haven't seen rain in years, and that's where they go. [farm, happy, rain, plant]
I get a postcard every month, and it's always wet, and it always smells of summer. [living room, happy, letter]
And when it starts to rain here, I run outside without a coat. [street, run, happy, rain]
== end funny
The cloud stayed exactly where it was, and we were both dry, and it was raining on {his} backpack. [there, pal, flat, rain, suitcase]
~ I want to remind you that there was a bus in a tree at this point. [street, flat, bus, tree]
{He} opened it up, and right at the bottom there was a sandwich, and it was from last year. [there, pal, hold up, shocked, sandwich]
I'm not saying that it was alive, but it had its own weather. [there, cover eyes, scream, sandwich]
We threw it into the lake, and the storm jumped in after it, and it was sunny before we'd turned around. [lake, throw, happy, sun, splash]
The mayor said {he} can stay, but that we have to talk about lunch. [town square, mayor, flat, happy]
pal: {say} [laughing, close]
== end cliffhanger
Nothing was falling on {him}, and nothing was falling on me, and the whole storm stood still. [there, freeze, scared, storm]
It turned right over us, very slowly, and in the middle of it, something opened. [there, look up, scared, storm, night]
And the rain began to fall upward. [there, gasp, shocked, rain, close]
{pal} took my hand, and our feet weren't on the ground anymore. [there, pal, float, scream]
pal: It was never following me. It was looking for the right day. [whisper, scared, close]
And up there behind the clouds, somebody turned on a light. [there, look up, shocked, face, night, lamp]
`,
  },
};
