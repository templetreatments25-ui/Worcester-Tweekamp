const PRACTICE={place:"Worcester Gymnasium"};
function email(first,l){const p=PRACTICE;return l==="af"?{subject:"Welkom by Worcester Tweekamp, "+first+"!",body:`Hallo ${first},

Dis Andre hier. Dankie dat jy tyd gemaak het om die vasvra te voltooi. Ek is regtig bly jy stel belang!

By Worcester Tweekamp is almal welkom. Ons oefen, ons lag (soms oor my grappe, wat nie altyd werk nie) en ons help mekaar om verder te kom. Jy hoef niks voor te gee nie, kom net soos jy is.

Kom ons ontmoet by die oefening:
Maandae: hardloop, 17:15 tot 18:15
Woensdae: swem, 17:15 tot 18:15
Plek: ${p.place}

Het jy vrae oor oefentye, kompetisies of waar om te parkeer? Antwoord gerus op hierdie e-pos.

Ons hoop om jou binnekort by die oefening te sien en jou te leer ken.

Take care,
Andre Burger
Worcester Tweekamp`}:{subject:"Welcome to Worcester Tweekamp, "+first+"!",body:`Hi ${first},

It's Andre here. Thank you for taking the time to complete the quiz. I'm really glad you're interested!

At Worcester Tweekamp, everyone is welcome. We train, we laugh (often at my jokes, which don't always land) and we help each other get further. You don't have to be anyone special, just come as you are.

Here's where to find us:
Mondays: running, 17:15 to 18:15
Wednesdays: swimming, 17:15 to 18:15
Place: ${p.place}

If you have questions about practice times, competitions or where to park, just reply to this email.

We hope to see you soon at practice and to get to know you.

Take care,
Andre Burger
Worcester Tweekamp`}}
module.exports=email;
