
(()=>{
'use strict';

const style=document.createElement('style');

style.textContent=`
#contest-card{
  border:1px solid #e8c77e;
  background:linear-gradient(135deg,#10264bea,#3b2b48e8);
  color:#fff;
  text-align:center;
}
#contest-card h2,#contest h1{
  color:#f4d99b;
}
#contest{
  padding-top:clamp(140px,23vh,240px);
}
#contest input:not([type=checkbox]),
#contest textarea{
  display:block;
  width:100%;
  padding:12px;
  margin:7px 0 16px;
  border:1px solid #ffffff70;
  border-radius:12px;
  background:#071631bb;
  color:white;
  font:inherit;
}
#contest label{
  font-size:14px;
}
.contest-gold{
  width:100%;
  padding:14px;
  border:0;
  border-radius:24px;
  background:linear-gradient(110deg,#c79c50,#f9e4ad);
  color:#071631;
  font-weight:600;
  margin-top:12px;
}
.contest-gold:disabled{
  opacity:.5;
}
#contest-card h2{
  animation:contestGlow 3s infinite alternate;
}
@keyframes contestGlow{
  to{text-shadow:0 0 14px #ffe2a0}
}
`;

document.head.append(style);

const card=document.createElement('div');

card.id='contest-card';
card.className='panel glass hidden';

card.innerHTML=`
<h2>✦ Un nouveau nom, la même magie ✦</h2>

<p>
En 2027, célébrons ensemble 20 ans de magie !
Et si vous écriviez avec nous le prochain
chapitre de notre histoire ?
</p>

<button class="contest-gold" id="contest-open">
Participer au concours
</button>
`;

document.querySelector(
  '#home > .home-bubbles'
).prepend(card);

const section=document.createElement('section');

section.id='contest';
section.className='section';

section.innerHTML=`

<header class="page-head">
<h1>Un nouveau nom, la même magie</h1>
<p>ÉCRIVONS ENSEMBLE LA SUITE DE NOTRE HISTOIRE</p>
</header>

<div class="panel glass">

<p>
En 2027, notre univers enchanté célébrera
ses <strong style="color:#f4d99b">20 ans de magie</strong>,
de rêves et de merveilleux souvenirs
partagés à vos côtés.
</p>

<p>
À l’occasion de cet anniversaire si particulier,
nous avons décidé de tourner une nouvelle page
de notre histoire en donnant un nouveau nom
à notre univers.
</p>

<p>
Mais parce que vous faites partie de cette
belle aventure, nous souhaitons écrire
ce nouveau chapitre avec vous.
</p>

<p>
Laissez parler votre imagination,
votre créativité et votre âme d’enfant…
Imaginez le nom qui fera briller
la magie de demain !
</p>

<div style="
text-align:center;
padding:20px;
border:1px solid #e8c77e;
border-radius:16px;
background:#d9b66d15;
margin:20px 0;
">

<div style="font-size:35px">🎁</div>

<h2 style="color:#f4d99b">
Une récompense exclusive à gagner
</h2>

<p>
Le gagnant remportera une
<strong>soirée privée exclusive en avant-première</strong>,
avant même l’ouverture au public,
pour découvrir notre univers enchanté
et les nouveautés de cette année anniversaire.
</p>

</div>

<form id="contest-form">

<label for="contest-name">
Votre prénom et nom
</label>

<input id="contest-name"
required maxlength="100"
autocomplete="name">

<label for="contest-idea">
Votre proposition de nom
</label>

<input id="contest-idea"
required maxlength="100"
placeholder="Laissez parler votre imagination…">

<label for="contest-why">
Pourquoi ce nom ? (facultatif)
</label>

<textarea id="contest-why"
maxlength="1000"
rows="3"></textarea>

<label for="contest-email">
Votre adresse e-mail
</label>

<input id="contest-email"
type="email"
required maxlength="254"
autocomplete="email">

<p class="small">
Participation gratuite.
Plusieurs idées sont autorisées.
Les Magic Makers choisiront le nom selon
son originalité, sa pertinence et sa disponibilité.
En cas de propositions identiques retenues,
la première reçue sera privilégiée.
Les mineurs participent avec leur représentant légal.
Les coordonnées servent uniquement à gérer
le concours et contacter le gagnant.
</p>

<label>
<input id="contest-consent"
type="checkbox" required>

J’accepte les modalités du concours
et le traitement de mes coordonnées
pour cette finalité.
</label>

<button class="contest-gold"
id="contest-submit"
type="submit" disabled>

✦ Envoyer mon idée magique ✦

</button>

</form>

<p id="contest-message"
role="status"
aria-live="polite"
style="color:#f4d99b;text-align:center">
</p>

<button class="explore-button"
id="contest-back">
Retour à l’accueil
</button>

<p class="small" style="text-align:center">
Les rêves ne changent pas…
seule leur histoire prend un nouveau nom.
</p>

</div>
`;

document.querySelector(
  '#app .wrap'
).append(section);

const q=s=>document.querySelector(s);

let opened=false;
let busy=false;
let connected=false;
let db;

function sync(){

  const available=opened&&connected;

  card.classList.toggle(
    'hidden',!available
  );

  q('#contest-submit').disabled=
    !available||busy;

  if(
    !available&&
    section.classList.contains('active')&&
    !busy
  ){
    showTab('home');
  }
}

q('#contest-open').onclick=()=>{
  if(opened&&connected){
    showTab('contest');
  }
};

q('#contest-back').onclick=()=>{
  showTab('home');
};

try{

  db=firebase.database();

  db.ref('concours/ouvert').on(
    'value',
    s=>{
      opened=s.val()===true;
      sync();
    },
    ()=>{
      opened=false;
      sync();
    }
  );

  db.ref('.info/connected').on(
    'value',
    s=>{
      connected=s.val()===true;
      sync();
    }
  );

}catch(e){
  console.error(e);
}

q('#contest-form').onsubmit=async e=>{

  e.preventDefault();

  if(!opened||!connected||busy||!db)return;

  const msg=q('#contest-message');

  const data={

    nom:q('#contest-name').value.trim(),

    idee:q('#contest-idea').value.trim(),

    raison:q('#contest-why').value.trim(),

    email:q('#contest-email').value.trim(),

    consentement:q('#contest-consent').checked,

    date:firebase.database.ServerValue.TIMESTAMP

  };

  if(!data.nom||!data.idee||!data.consentement){
    msg.textContent='Merci de compléter les champs obligatoires.';
    return;
  }

  busy=true;
  sync();

  msg.textContent='Envoi en cours…';

  try{

    await db.ref(
      'concours/participations'
    ).push(data);

    q('#contest-idea').value='';
    q('#contest-why').value='';

    msg.textContent=
      '✨ Merci ! Votre idée a bien été enregistrée. '+
      'Vous venez de déposer une petite étoile '+
      'dans le ciel de notre future histoire. '+
      'La magie de demain s’écrit aussi grâce à vous. '+
      'Vous pouvez proposer un autre nom !';

    msg.scrollIntoView({
      behavior:'smooth',
      block:'center'
    });

  }catch(err){

    console.error(err);

    msg.textContent=
      'Votre idée n’a pas été confirmée. '+
      'Vérifiez votre connexion ou demandez à un Magic Maker.';

  }finally{

    busy=false;
    sync();

  }

};

})();
