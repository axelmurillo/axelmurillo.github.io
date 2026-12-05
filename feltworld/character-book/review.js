'use strict';

const allViews = [
  { id: 'front', label: 'Front', description: 'from the front' },
  { id: 'front-left', label: 'Front left', description: 'at a front three-quarter angle facing image-left, showing their fronts and anatomical right sides' },
  { id: 'left', label: 'Left side', description: 'in profile facing image-left, showing their anatomical right sides' },
  { id: 'back-left', label: 'Rear left', description: 'at a rear three-quarter angle turned toward image-left, showing their backs and anatomical right sides' },
  { id: 'back', label: 'Back', description: 'from the back' },
  { id: 'back-right', label: 'Rear right', description: 'at a rear three-quarter angle turned toward image-right, showing their backs and anatomical left sides' },
  { id: 'right', label: 'Right side', description: 'in profile facing image-right, showing their anatomical left sides' },
  { id: 'front-right', label: 'Front right', description: 'at a front three-quarter angle facing image-right, showing their fronts and anatomical left sides' },
];

const byId = id => document.getElementById(id);
const mainImage = byId('main-image');
const angleSelect = byId('angle-select');
const angleButtons = byId('angle-buttons');
const dialog = byId('image-dialog');
const dialogImage = byId('dialog-image');
const zoomArea = byId('zoom-area');
const zoomButton = byId('zoom-button');
let currentIndex = 0;
let enlarged = false;

const query = new URLSearchParams(location.search);
// The character book contains individual characters only; old default links open Jack.
if (!['lumi', 'nomie', 'nami', 'jack', 'doggy', 'kitty'].includes(query.get('character'))) {
  query.set('character', 'jack');
  query.delete('appearance');
  history.replaceState(null, '', location.pathname + '?' + query.toString() + location.hash);
}
const isNomie = ['nomie', 'nami'].includes(query.get('character'));
// Jack's approved bagless views retain their native image dimensions.
const isJack = query.get('character') === 'jack';
// Retired Jack appearance links resolve to the current default.
if (isJack && query.has('appearance')) {
  query.delete('appearance');
  history.replaceState(null, '', location.pathname + '?' + query.toString() + location.hash);
}
// Casual withdrawn by Axel, 7 October 2026. Old links use Crossed arms.
const jackCasual = false;
const isKitty = query.get('character') === 'kitty';
const isDoggy = query.get('character') === 'doggy';
const placeholderCharacter = null;
const placeholderName = placeholderCharacter === 'doggy' ? 'Doggy' : 'Kitty';
const isLumi = query.get('character') === 'lumi';
// Retired Rainbow magic & hat links resolve to the approved hatless Rainbow Magic.
if (isNomie && query.get('appearance') === 'magic-hat') {
  query.set('appearance', 'magic');
  history.replaceState(null, '', location.pathname + '?' + query.toString() + location.hash);
}
const nomieAppearance = isNomie && ['hat', 'magic'].includes(query.get('appearance')) ? query.get('appearance') : 'natural';
const nomieNatural = isNomie && nomieAppearance === 'natural';
const nomieHat = isNomie && nomieAppearance === 'hat';
const nomieCasting = isNomie && nomieAppearance === 'magic';
if (isLumi && query.get('appearance') === 'original') {
  query.delete('appearance');
  history.replaceState(null, '', location.pathname + '?' + query.toString() + location.hash);
}
const lumiAppearances = ['plain', 'hat-scarf', 'rainbow-magic'];
// Unrecognised Lumi appearance links open the renamed Rainbow magic view.
const appearance = isLumi && lumiAppearances.includes(query.get('appearance')) ? query.get('appearance') : isLumi && query.has('appearance') ? 'rainbow-magic' : 'plain';
if (isLumi && query.has('appearance') && (query.get('appearance') !== appearance || query.getAll('appearance').length > 1)) {
  query.set('appearance', appearance);
  history.replaceState(null, '', location.pathname + '?' + query.toString() + location.hash);
}
const newPlainLumi = isLumi && appearance === 'plain';
const newLumiImage = view => 'images/lumi-plain-alpha-20261205/' + view.id + '.png';
const isRainbowMagic = isLumi && appearance === 'rainbow-magic';
const newRainbowLumiImage = view => 'images/lumi-rainbow-alpha-20261205/' + view.id + '.png';
const views = allViews;
for (const option of [...angleSelect.options]) { if (!views.some(view => view.id === option.value)) option.remove(); }
const isDressed = isLumi && appearance === 'hat-scarf';
const newDressedLumiImage = view => 'images/lumi-dressed-alpha-20261205/' + view.id + '.png';
const viewCount = views.length;
const imageRevision = jackCasual ? '20261004-jack-casual-v1' : isJack ? '20261025-jack-appearance-retired' : nomieCasting ? '20261004-nomie-magic-v5-approved' : isRainbowMagic ? '20261004-lumi-rainbow-magic-v4' : nomieHat ? '20261004-nomie-hat-v2-approved' : isNomie ? '20261004-nomie-natural-v7' : isDressed ? '20261004-lumi-v35-aligned' : isLumi ? '20261004-lumi-v22' : '20261025-individual-characters-only';
const characterName = isDoggy ? 'Doggy' : isKitty ? 'Kitty' : placeholderCharacter ? placeholderName : isJack ? 'Jack' : isNomie ? 'Nomie' : isLumi ? 'Lumi' : 'Jack';
const imageSize = newPlainLumi ? null : placeholderCharacter ? [600,600] : isJack ? null : nomieCasting ? null : isRainbowMagic ? [384, 512] : nomieHat ? null : isNomie ? null : isDressed ? [384, 512] : isLumi ? [362, 543] : null;
for (const link of document.querySelectorAll('[data-character]')) {
  if (link.dataset.character === (placeholderCharacter || (isDoggy ? 'doggy' : isKitty ? 'kitty' : isJack ? 'jack' : isNomie ? 'nomie' : isLumi ? 'lumi' : 'jack'))) link.setAttribute('aria-current', 'page');
  else link.removeAttribute('aria-current');
}
document.body.classList.toggle('single-character', !!placeholderCharacter || isDoggy || isKitty || isJack || isLumi || isNomie);
document.body.classList.toggle('dressed-character', isDressed);
byId('appearance-nav').hidden = !isLumi;
byId('nomie-appearance-nav').hidden = !isNomie;
byId('jack-appearance-nav').hidden = !isJack;
for (const link of document.querySelectorAll('[data-jack-appearance]')) {
 if (link.dataset.jackAppearance === (jackCasual ? 'casual' : 'bagless')) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
}
for (const link of document.querySelectorAll('[data-nomie-appearance]')) {
 if (link.dataset.nomieAppearance === nomieAppearance) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
}
for (const link of document.querySelectorAll('[data-appearance]')) {
  if (link.dataset.appearance === appearance) link.setAttribute('aria-current', 'page');
  else link.removeAttribute('aria-current');
}
document.querySelector('.navigation').hidden = false;
angleButtons.hidden = false;
byId('view-help').textContent = 'Use the arrows or choose an angle. Tap the image to enlarge.';
byId('character-caption').textContent = isDoggy ? 'Doggy · Green collar' : isKitty ? 'Kitty · Scarf' : placeholderCharacter ? `${placeholderName} · Angle artwork to come` : jackCasual ? 'Jack · Casual' : isJack ? 'Jack · Crossed arms' : nomieCasting ? 'Nomie · Rainbow magic' : isRainbowMagic ? 'Lumi · Rainbow magic' : nomieHat ? 'Nomie · Natural braids & hat' : isNomie ? 'Nomie · Natural hair · Floral scarf' : isDressed ? 'Lumi · Hat & scarf' : isLumi ? 'Lumi · Plain · No clothing or accessories' : 'Jack · Crossed arms';
byId('rainbow-magic-sheet').hidden = !isRainbowMagic;
byId('lumi-sheet').hidden = !newPlainLumi;
byId('lumi-portrait').hidden = !newPlainLumi;
byId('lumi-story').hidden = !newPlainLumi;
const imageFolder = jackCasual ? 'jack-casual-v1/' : isJack ? 'jack-crossed-arms-v2/' : nomieCasting ? 'nomie-magic-v5/' : isRainbowMagic ? 'lumi-rainbow-magic-v4/' : nomieHat ? 'nomie-natural-hat-v2/' : isNomie ? 'nomie-natural-v7/' : isDressed ? 'lumi-hat-scarf-v35/' : isLumi ? 'lumi-plain-v22/' : 'jack-crossed-arms-v2/';
const placeholderURL = view => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect x="50" y="50" width="500" height="500" rx="8" fill="#888888" fill-opacity=".08" stroke="#888888" stroke-opacity=".5" stroke-dasharray="5 8"/><text x="300" y="275" text-anchor="middle" font-family="system-ui,sans-serif" font-size="30" fill="#888888">${placeholderName}</text><text x="300" y="320" text-anchor="middle" font-family="system-ui,sans-serif" font-size="20" fill="#888888">${view.label}</text><text x="300" y="355" text-anchor="middle" font-family="system-ui,sans-serif" font-size="16" fill="#888888">Image placeholder</text></svg>`);
const nomieAlphaURL = view => `images/nomie-alpha-20261205/${nomieAppearance}/${view.id}.webp`;
const kittyAlphaURL = view => `images/kitty-scarf-alpha-20261205/${view.id}.webp`;
const doggyAlphaURL = view => `images/doggy-collar-alpha-20261205/${view.id}.webp`;
const imageURL = view => isDoggy ? doggyAlphaURL(view).slice(0, -4) + 'png' : isKitty ? kittyAlphaURL(view).slice(0, -4) + 'png' : isNomie ? nomieAlphaURL(view).slice(0, -4) + "png" : isDressed ? newDressedLumiImage(view) : isRainbowMagic ? newRainbowLumiImage(view) : newPlainLumi ? newLumiImage(view) : placeholderCharacter ? placeholderURL(view) : `images/${imageFolder}${view.id}.png?v=${imageRevision}`;
const nativeLossless = nomieCasting || nomieNatural || nomieHat || (isJack && !jackCasual);
const displayURL = view => isDoggy ? doggyAlphaURL(view) : isKitty ? kittyAlphaURL(view) : isNomie ? nomieAlphaURL(view) : isDressed ? newDressedLumiImage(view) : isRainbowMagic ? newRainbowLumiImage(view) : newPlainLumi ? newLumiImage(view) : placeholderCharacter ? placeholderURL(view) : nativeLossless ? `display-lossless/${imageFolder}${view.id}.webp?v=${isJack && !jackCasual ? imageRevision : "royal-20261006"}` : `display-images/${imageFolder}${view.id}.webp?v=${isJack && !jackCasual ? imageRevision : "display-20261004"}`;
const thumbnailURL = view => isDoggy ? doggyAlphaURL(view).replace('images/', 'thumbnails/') : isKitty ? kittyAlphaURL(view).replace('images/', 'thumbnails/') : isNomie ? nomieAlphaURL(view).replace('images/', 'thumbnails/') : isDressed ? newDressedLumiImage(view) : isRainbowMagic ? newRainbowLumiImage(view) : newPlainLumi ? newLumiImage(view) : placeholderCharacter ? placeholderURL(view) : `thumbnails/${imageFolder}${view.id}.webp?v=${isJack && !jackCasual ? imageRevision : "royal-20261006"}`;
const detailURL = view => isDoggy ? doggyAlphaURL(view) : isKitty ? kittyAlphaURL(view) : isNomie ? nomieAlphaURL(view) : isDressed ? newDressedLumiImage(view) : isRainbowMagic ? newRainbowLumiImage(view) : newPlainLumi ? newLumiImage(view) : nativeLossless ? displayURL(view) : imageURL(view);
const imageAlt = view => isDoggy ? `Doggy, ${view.label.toLowerCase()} view. She is a cream felt puppy wearing a plain green collar, with a softly shaded brown tail tip.${view.id.startsWith('back') ? '' : ' Her visible eyes are royal blue.'}` : isKitty ? `Kitty, ${view.label.toLowerCase()} view. He is a black felt cat with a curled tail and a worn red, navy and cream scarf.${view.id === 'back-right' ? ' The thick fringed end drapes over his shoulder.' : ''}` : placeholderCharacter ? `${placeholderName}, ${view.label.toLowerCase()} image placeholder. Character artwork has not been added yet.` : jackCasual ? `Jack, ${view.label.toLowerCase()} view, in a cream T-shirt, short green gnome cap, grey jersey sweatpants with a charcoal right-knee patch and oatmeal left-knee patch, and knitted socks; one dark band on his right middle finger where visible, orange pendant at the front.` : isJack ? `Jack, viewed ${view.description}, in his green-and-orange gnome hat, woodland outfit and boots, with crossed arms, brown knee patches and no bag; his orange pendant is visible from the front.` : nomieCasting ? `Nomie, ${view.label.toLowerCase()} view, gently casting magic with open palms and long loose rainbow wool hair fading from a light pastel crown to richer coloured lengths with opalescent holographic highlights; mature longer-legged proportions, sage-grey floral dress and brown boots, no scarf, hat or handheld accessories.` : isRainbowMagic ? `Rainbow Lumi, viewed ${view.description}, gently glowing with a faceted crystal floating above his head across a clear air gap.` : nomieHat ? `Nomie, ${view.label.toLowerCase()} view, wearing her tall red floral felt hat, red floral scarf, sage-grey floral dress, cream knitted socks and fitted brown boots; natural brown-blonde hair, exactly two rear braids, longer legs and slimmer empty hands.` : isNomie ? `Nomie, ${view.label.toLowerCase()} view, with natural brown-to-blonde hair, two rear braids, red floral scarf, sage-grey floral dress and brown boots; no hat or handheld accessories.` : isDressed ? `Blue Lumi, viewed ${view.description}, wearing the multicoloured floppy hat with coral pompom and matching scarf with one golden star centred on the scarf front; swept hairstyle visible.` : isLumi ? `Plain Lumi, viewed ${view.description}, without clothing or accessories.` : `Jack, viewed ${view.description}, in his woodland outfit with crossed arms.`;

function setImageSize(img) {
  const size = imageSize || [img.naturalWidth, img.naturalHeight];
  if (size[0] && size[1]) { img.width = size[0]; img.height = size[1]; }
}
for (const img of [mainImage, dialogImage]) {
  setImageSize(img);
  img.addEventListener('load', () => setImageSize(img));
}

for (const [index, view] of views.entries()) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'angle-button';
  button.dataset.index = String(index);
  button.setAttribute('aria-label', `Show ${view.label.toLowerCase()} view of ${characterName}`);
  button.setAttribute('aria-pressed', 'false');
  const thumbnail = document.createElement('img');
  thumbnail.dataset.src = thumbnailURL(view);
  thumbnail.alt = '';
  setImageSize(thumbnail);
  thumbnail.addEventListener('load', () => setImageSize(thumbnail));
  thumbnail.loading = 'lazy';
  thumbnail.decoding = 'async';
  const label = document.createElement('span');
  label.textContent = view.label;
  button.append(thumbnail, label);
  button.addEventListener('click', () => showView(index));
  angleButtons.append(button);
}

byId('all-angles').addEventListener('toggle',()=>{if(byId('all-angles').open)for(const img of angleButtons.querySelectorAll('img[data-src]')){img.src=img.dataset.src;delete img.dataset.src;}});

function setZoom(value) {
  enlarged = value;
  zoomArea.classList.toggle('is-zoomed', enlarged);
  zoomButton.setAttribute('aria-pressed', String(enlarged));
  zoomButton.textContent = enlarged ? 'Fit image' : 'Zoom in';
  zoomArea.scrollTo(0, 0);
}

let mainLoadVersion = 0, detailLoadVersion = 0, warmTimer;
const decodedImages = new Map();
function decodedImage(url,priority='high') {
  if(decodedImages.has(url)) return decodedImages.get(url);
  const promise=new Promise((resolve,reject)=>{const img=new Image();img.decoding='async';img.fetchPriority=priority;img.onload=async()=>{try{await img.decode();resolve(img);}catch(e){reject(e);}};img.onerror=()=>reject(Error('Image unavailable'));img.src=url;});
  decodedImages.set(url,promise);promise.catch(()=>decodedImages.delete(url));
  while(decodedImages.size>4)decodedImages.delete(decodedImages.keys().next().value);
  return promise;
}
function loadingFeedback(stage,status,message,hasImage){
  const timer=setTimeout(()=>{stage.classList.add('is-loading');status.textContent=message;status.hidden=false;},hasImage?180:0);
  const slow=setTimeout(()=>{status.textContent='Still bringing this view into focus…';},4000);
  return ()=>{clearTimeout(timer);clearTimeout(slow);stage.classList.remove('is-loading');status.hidden=true;};
}
let stopMainFeedback=()=>{}, stopDetailFeedback=()=>{};
async function loadMain(view) {
  const version=++mainLoadVersion,stage=byId('enlarge-button'),loader=byId('image-loader');
  clearTimeout(warmTimer);stopMainFeedback();stage.disabled=true;stage.setAttribute('aria-busy','true');
  stopMainFeedback=loadingFeedback(stage,loader,`Bringing ${view.label.toLowerCase()} into focus…`,!mainImage.hidden);
  byId('image-status').textContent=`Loading ${characterName} · ${view.label.toLowerCase()}…`;
  try {
    let pending;try{pending=await decodedImage(displayURL(view));}catch{pending=await decodedImage(imageURL(view));}
    if(version!==mainLoadVersion)return;
    stopMainFeedback();mainImage.src=pending.src;mainImage.alt=imageAlt(view);mainImage.hidden=false;
    stage.disabled=false;stage.setAttribute('aria-busy','false');byId('image-status').textContent='';
    warmTimer=setTimeout(()=>{if(!navigator.connection?.saveData)for(const offset of [-1,1])decodedImage(displayURL(views[(currentIndex+offset+views.length)%views.length]),'low').catch(()=>{});},350);
  } catch {
    if(version!==mainLoadVersion)return;stopMainFeedback();loader.hidden=false;loader.textContent='This view could not be loaded. Choose another angle or try again.';stage.setAttribute('aria-busy','false');byId('image-status').textContent=loader.textContent;
  }
}
async function loadDetail(view) {
  const version=++detailLoadVersion,loader=byId('detail-status');stopDetailFeedback();
  zoomButton.disabled=true;zoomArea.setAttribute('aria-busy','true');
  stopDetailFeedback=loadingFeedback(zoomArea,loader,`Bringing ${view.label.toLowerCase()} closer…`,!dialogImage.hidden);
  try {
    let pending;try{pending=await decodedImage(detailURL(view));}catch{pending=await decodedImage(imageURL(view));}
    if(version!==detailLoadVersion||!dialog.open)return;
    stopDetailFeedback();dialogImage.src=pending.src;dialogImage.alt=imageAlt(view);dialogImage.hidden=false;zoomButton.disabled=false;zoomArea.setAttribute('aria-busy','false');
  }catch{if(version!==detailLoadVersion)return;stopDetailFeedback();loader.hidden=false;loader.textContent='This view is unavailable. Choose another angle or close and try again.';zoomArea.setAttribute('aria-busy','false');}
}

function showView(index, updateHash = true) {
  currentIndex = (index + views.length) % views.length;
  const view = views[currentIndex];
  const src = imageURL(view);
  const alt = imageAlt(view);
  byId('view-title').textContent = view.label;
  byId('view-count').textContent = `${currentIndex + 1} / ${viewCount}`;
  byId('view-count').setAttribute('aria-label', `Image ${currentIndex + 1} of ${viewCount}`);
  byId('dialog-title').textContent = view.label;
  byId('enlarge-button').setAttribute('aria-label', `Enlarge ${view.label.toLowerCase()} view of ${characterName}`);
  byId('image-status').textContent = '';

  loadMain(view);

  if (dialog.open) loadDetail(view);
  angleSelect.value = view.id;
  for (const button of angleButtons.children) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.index) === currentIndex));
  }
  document.title = `${isDoggy ? "Doggy · " : isKitty ? "Kitty · " : placeholderCharacter ? placeholderName + " · " : isJack ? "Jack · " : isNomie ? "Nomie · " : isLumi ? "Lumi · " : ""}${view.label} · Character book`;
  setZoom(false);
  if (updateHash && location.hash !== `#${view.id}`) {
    history.replaceState(null, '', `#${view.id}`);
  }
}

function readHash() {
  const index = views.findIndex(view => `#${view.id}` === location.hash);
  showView(index < 0 ? 0 : index, false);
}

byId('previous-button').addEventListener('click', () => showView(currentIndex - 1));
byId('next-button').addEventListener('click', () => showView(currentIndex + 1));
angleSelect.addEventListener('change', () => showView(views.findIndex(view => view.id === angleSelect.value)));
window.addEventListener('hashchange', readHash);
mainImage.addEventListener('error', () => {
  byId('image-status').textContent = 'This image could not be loaded. Try another angle or refresh.';
});
mainImage.addEventListener('load', () => { byId('image-status').textContent = ''; });

byId('enlarge-button').addEventListener('click', () => {
  if (typeof dialog.showModal !== 'function') {
    byId('image-status').textContent = 'This browser cannot open the enlarged view.';
    return;
  }
  setZoom(false);
  dialog.showModal();
  loadDetail(views[currentIndex]);
  document.body.classList.add('dialog-open');
});
byId('close-button').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  ++detailLoadVersion;stopDetailFeedback();dialogImage.hidden=true;zoomArea.setAttribute('aria-busy','false');
  document.body.classList.remove('dialog-open');
  setZoom(false);
  byId('enlarge-button').focus({preventScroll:true});
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  }
});
zoomButton.addEventListener('click', () => setZoom(!enlarged));

document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const tag = event.target.tagName;
  if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA' || event.target.isContentEditable) return;
  if (dialog.open) return; // Arrow keys pan a zoomed image inside the dialog.
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showView(currentIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

readHash();
