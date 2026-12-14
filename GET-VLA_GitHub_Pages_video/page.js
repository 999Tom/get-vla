'use strict';
const tasks = [
  ['Spatial','Pick up the black bowl from table center and place it on the plate.'],
  ['Object','Pick up the salad dressing and place it in the basket.'],
  ['Goal','Open the middle drawer of the cabinet.'],
  ['Long','Put both moka pots on the stove.']
];
const one = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
let current = 0, policy = 'get';
function updateExample(step) {
  current = (current + step + tasks.length) % tasks.length;
  const [suite, instruction] = tasks[current];
  one('#suite').textContent = suite;
  one('#command').textContent = instruction;
  one('#page').textContent = '0' + (current+1) + ' / 04';
  const get = policy === 'get';
  one('#outcome').textContent = get ? 'Success' : 'Failure';
  one('#outcome').classList.toggle('failed', !get);
  all('[data-model]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.model===policy)));
  all('.frames img').forEach((img,i) => {
    img.src = './assets/sim/' + (current*6 + (get?3:0) + i) + '.jpg';
    img.alt = [get?'GET-VLA':'XS-VLA',suite,['initial observation','60% of the execution',get?'successful final state':'unsuccessful final state'][i]].join(' · ');
  });
}
one('#next').onclick = () => updateExample(1);
one('#prev').onclick = () => updateExample(-1);
all('[data-model]').forEach(button => button.onclick = () => {
  policy = button.dataset.model;
  updateExample(0);
});
const tabs=all('.tabs button');
function showPanel(active) {
  tabs.forEach(button => {
    button.setAttribute('aria-pressed',String(button===active));
    document.getElementById(button.getAttribute('aria-controls')).hidden=button!==active;
  });
}
tabs.forEach(button => button.onclick = () => showPanel(button));
showPanel(tabs[0]);
let reset;
one('#copyBtn').onclick = async () => {
  const node=one('#bib');
  let copied=false;
  try {
    await navigator.clipboard.writeText(node.textContent);
    copied=true;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(node);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    try { copied=document.execCommand('copy'); } catch {}
    if(copied) selection.removeAllRanges();
  }
  const label=one('#copyBtn span');
  label.textContent=copied?'Copied!':'Select and copy';
  clearTimeout(reset);
  reset=setTimeout(()=>{label.textContent='Copy BibTeX';},2500);
};

// The chapter boundaries follow the source montage at normal playback speed.
const demo = one('#aloha-video');
const chapters = all('.chapters button');
function highlightChapter() {
  const time = demo.currentTime;
  chapters.forEach((button, index) => {
    const next = chapters[index + 1];
    const current = time >= Number(button.dataset.start) && (!next || time < Number(next.dataset.start));
    button.setAttribute('aria-current', String(current));
  });
}
chapters.forEach(button => button.addEventListener('click', () => {
  demo.currentTime = Number(button.dataset.start);
  highlightChapter();
  demo.play().catch(() => demo.focus());
}));
demo.addEventListener('timeupdate', highlightChapter);
demo.addEventListener('seeked', highlightChapter);
highlightChapter();
one('.chapters').hidden = false;
