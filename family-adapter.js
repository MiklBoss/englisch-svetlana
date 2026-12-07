/* Hooks record a complete set, never a page visit or a single random exercise. */
(() => {
  const F=window.FamilyLearning;
  let current=-1,attempt=null,seen=new Map(),readingAttempt=F.beginUnit('english.reading'),reading=[];
  function ensureLesson(){if(current!==lessonIndex){current=lessonIndex;attempt=F.beginUnit('english.lesson.'+current);seen=new Map();}}
  const originalNew=newLessonTask;
  newLessonTask=function(){ensureLesson();
    // Visit every exercise in a lesson before starting another random round.
    const remaining=lessons[lessonIndex].q.map((q,i)=>({q,i})).filter(({i})=>!seen.has(i));
    if(!remaining.length)return originalNew();
    const {q,i}=remaining[0],box=document.querySelector('#lesson-task');
    box.innerHTML=taskMarkup(q);wireTask(box,q,null,grammarRef(lessonIndex,i));
    const notice=document.createElement('p');notice.className='muted';notice.textContent=quest.xp+' Übungs-XP · Lektion: '+Object.keys(topicState(lessonIndex).solved).length+'/'+lessons[lessonIndex].q.length;box.prepend(notice);
  };
  const originalWire=wireTask;
  wireTask=function(box,q,onDone,...rest){originalWire(box,q,onDone,...rest);
    const original=box.querySelector('.check').onclick;
    box.querySelector('.check').onclick=()=>{
      const choice=box.querySelector('input:checked');
      if(!choice||box.querySelector('.check').disabled)return original();
      const ok=choice.value===q[1];original();
      if(box.closest('#lesson-task')){
        ensureLesson();if(!seen.size)attempt=F.beginUnit('english.lesson.'+lessonIndex);const index=lessons[lessonIndex].q.indexOf(q);
        if(index>=0&&!seen.has(index))seen.set(index,F.proof('english.'+lessonIndex+'.'+index,ok));
        if(seen.size===lessons[lessonIndex].q.length){F.record(attempt,[...seen.values()]);}
      }
      if(box.closest('#read-questions')){
        if(!reading.length)readingAttempt=F.beginUnit('english.reading');
        reading[readStep]=F.proof('english.read.'+readStep,ok);
        if(reading.filter(Boolean).length===readQs.length)F.record(readingAttempt,reading);
      }
    };
  };
  // The original quiz contains immediate feedback, so it remains practice. A separate
  // submitted test below provides the 5-XP examination without answer hints.
  const section=document.createElement('section');section.className='card';
  section.innerHTML='<h2>Englisch · Klassenarbeit</h2><p>8 Aufgaben ohne Lösungshinweise. Alle Antworten ausfüllen und am Ende abgeben.</p><button class="btn" data-start>Klassenarbeit starten</button><div data-body></div>';
  document.querySelector('#quiz').append(section);
  section.querySelector('[data-start]').onclick=()=>{
    const attempt=F.beginUnit('english.exam'),pool=lessons.flatMap((l,t)=>l.q.map((q,i)=>({q,id:'english.'+t+'.'+i}))),selected=pick(pool,8),body=section.querySelector('[data-body]');
    body.replaceChildren();const form=document.createElement('form');
    for(const [index,{q}] of selected.entries()){
      const group=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=(index+1)+'. '+q[0];group.append(legend);
      for(const value of shuffle(q.slice(1))){const label=document.createElement('label'),input=document.createElement('input');input.type='radio';input.name='q'+index;input.value=value;input.required=true;label.append(input,document.createTextNode(' '+value+' '));group.append(label);}
      form.append(group);
    }
    const submit=document.createElement('button');submit.className='btn';submit.textContent='Arbeit abgeben';form.append(submit);body.append(form);
    form.onsubmit=event=>{event.preventDefault();const evidence=selected.map(({q,id},i)=>F.proof(id,form.elements['q'+i].value===q[1]));
      F.record(attempt,evidence);form.querySelectorAll('input,button').forEach(x=>x.disabled=true);
      const result=document.createElement('p');result.textContent=evidence.filter(x=>x.choice_id===0).length+' von 8 richtig. Arbeit abgegeben.';body.append(result);};
  };
  renderLesson();showReading();
  const fresh=[
    ['Every morning, Eva ___ her bike to school.','rides','ride','riding'],
    ['Listen! The birds ___ outside.','are singing','sing','sang'],
    ['Last night, Ben ___ a letter.','wrote','write','writes'],
    ['I think it ___ be sunny tomorrow.','will','did','does'],
    ['Did Leo finish? Yes, he ___.','did','does','is'],
    ['One mouse, two ___.','mice','mouses','mouse'],
    ['These pencils belong to us. They are ___ pencils.','our','us','we'],
    ['This road is ___ than the path.','wider','widest','wide'],
    ['You can ___ here.','sit','to sit','sits'],
    ['We took an umbrella ___ it was raining.','because','or','but']
  ];
  F.addMastery('english.grammar','Englische Grammatik',()=>fresh.map((q,i)=>({id:'english.fresh.'+i,prompt:q[0],options:q.slice(1)})));
})();
