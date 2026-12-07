(()=>{
 const targets='.answer-choice,.quiz label,.quiz-option,.match-item,.sortable-card,#orderCards>li';
 function sync(){document.querySelectorAll(targets).forEach(el=>{
  const correct=['answer-correct','checked-correct','feedback-correct','correct'].some(c=>el.classList.contains(c));
  const wrong=['answer-incorrect','checked-wrong','feedback-wrong','wrong'].some(c=>el.classList.contains(c));
  let badge=el.querySelector(':scope>.answer-mark,:scope>.unified-answer-mark');
  if(!correct&&!wrong){badge?.remove();return}
  if(!badge){badge=document.createElement('span');badge.className='unified-answer-mark';el.append(badge)}
  const text=wrong?'✕ Неправильно':'✓ Правильно';if(badge.textContent!==text)badge.textContent=text;
 })}
 const observer=new MutationObserver(sync);observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});sync();
 // This task previously reported only one overall score; mark each ordered row too.
 const list=document.getElementById('orderCards'),check=document.getElementById('checkOrder');
 if(list&&check){
  const clear=()=>{[...list.children].forEach(el=>el.classList.remove('feedback-correct','feedback-wrong'));sync()};
  check.addEventListener('click',()=>{[...list.children].forEach((el,i)=>{const good=Number(el.dataset.order)===i;el.classList.toggle('feedback-correct',good);el.classList.toggle('feedback-wrong',!good)});sync()});
  document.getElementById('resetOrder')?.addEventListener('click',clear);list.addEventListener('click',e=>{if(e.target.closest('[data-move]'))clear()});list.addEventListener('dragend',clear);
 }
})();