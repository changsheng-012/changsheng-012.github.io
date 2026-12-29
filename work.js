(() => {
  const $ = s=>document.querySelector(s);
  const filters=document.querySelectorAll('[data-type]'),cards=document.querySelectorAll('#project-list [data-category]');
  for (const f of filters) f.addEventListener('click',()=>{
    for (const x of filters)x.setAttribute('aria-pressed',x===f?'true':'false');
    let count=0;
    for (const card of cards) {
      card.hidden = f.dataset.type!=='all' && !card.dataset.category.split(' ').includes(f.dataset.type);
      if(!card.hidden)count++;
    }
    $('#count').textContent=count+(count===1?' project shown':' projects shown');
  });
  $('.filters').hidden=false;
  // Buffer contents immediately before UDP packet 70, from the default replay.
  const deck=$('#switchyard .packet-deck');
  const policy=$('#switchyard .policy');
  const choosePolicy=priority=>{
    deck.classList.toggle('priority',priority);
    policy.querySelectorAll('button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(Boolean(i)===priority)));
    $('#verdict').textContent=priority?'Sent after 2.22 ms':'Dropped';
    $('#queue-caption').textContent=priority?'Video queue empty. All 25 video spaces are free.':'Shared queue full. All 50 spaces are taken.';
  };
  policy.querySelectorAll('button').forEach((btn,i)=>btn.addEventListener('click',()=>choosePolicy(Boolean(i))));
  policy.hidden=false;

  // Show the two edits in the bundled orders ticket. The full reviewer runs separately.
  const scope=$('#cutpath .policy');
  const access=$('#cutpath output');
  const cells=document.querySelectorAll('#cutpath .rule-map i');
  const steps=scope.querySelectorAll('button');
  steps.forEach((button,stage)=>button.addEventListener('click',()=>{
    steps.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    let extra=0;
    cells.forEach((cell,i)=>{
      const approved=cell.classList.contains('grant');
      const allow=stage===0 || (stage===1 && i%8===4) || approved;
      cell.classList.toggle('closed',!allow);
      if(allow && !approved)extra++;
    });
    access.textContent=extra+' extra';
    access.classList.toggle('aligned',extra===0);
  }));
  scope.hidden=false;
  const dlg=$('dialog'),body=$('#detail');
  if(typeof dlg.showModal!=='function') return;
  for(const action of document.querySelectorAll('button[data-project]'))action.hidden=false;
  $('.close').addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{
    const r=dlg.getBoundingClientRect();
    if(e.target===dlg&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dlg.close();
  });
  const stats=(entries)=>'<div class="results">'+entries.map(([n,t])=>'<div><strong>'+n+'</strong><span>'+t+'</span></div>').join('')+'</div>';
  function switcher(fn){
    const buttons=body.querySelectorAll('.toggle button');
    const set=i=>{buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j?'true':'false'));fn(i)};
    buttons.forEach((b,i)=>b.onclick=()=>set(i));set(0);
  }
  const details={
    switchyard:{
      text:`<p>I sent a 3 Mbps UDP stream and a TCP transfer through the same 5 Mbps port. Ryu programmed Open vSwitch to put video in queue 1 and the download in queue 0. Each trial paired two ten-second runs.</p>
      <div class="demo lab-record">
        <h3>Mininet measurements</h3>
        <div class="toggle" role="group" aria-label="Trial results">
          <button type="button">All trials</button><button type="button">1</button><button type="button">2</button><button type="button">3</button>
        </div>
        <div id="trial-data" aria-live="polite"></div>
        <p><a href="https://github.com/changsheng-012/switchyard/blob/main/evidence/receiver-results.txt" target="_blank" rel="noopener noreferrer">Receiver log and queue counters</a></p>
      </div>
      <p>These are recorded Linux results. The packet replay on this page uses a separate simulation.</p>`,
      init(){
        // Values transcribed from evidence/receiver-results.txt, in run order by pair.
        const pairs=[[10,0,1.855,1.804],[14,0,1.857,1.786],[14,0,1.857,1.811]];
        switcher(index=>{
          const rows=index?[pairs[index-1]]:pairs;
          const total=k=>rows.reduce((sum,row)=>sum+row[k],0);
          const n=3125*rows.length;
          const mbps=k=>(total(k)/rows.length).toFixed(3);
          const loss=k=>(100*total(k)/n).toFixed(2)+'%';
          const tr=(name,a,b)=>'<tr><th scope="row">'+name+'</th><td>'+a+'</td><td>'+b+'</td></tr>';
          const label=index?'Trial '+index:'Three trials';
          $('#trial-data').innerHTML='<table><thead><tr><th scope="col">'+label+'</th><th scope="col">FIFO</th><th scope="col">QoS</th></tr></thead><tbody>'+
            tr('UDP lost',total(0),total(1))+tr('Loss',loss(0),loss(1))+tr('TCP (Mbps)',mbps(2),mbps(3))+
            '</tbody></table><p>'+n.toLocaleString('en-US')+' UDP packets per policy. '+
            (index?(index===2?'QoS ran first.':'FIFO ran first.'):'TCP rates are means across trials.')+'</p>';
        });
      }
    },

    secmoe:{
      text:`<p>My ongoing research with faculty at Nirma University examines how to combine decisions from six specialist models. A single specialist can recognise an attack that the combined system misses.</p>
      <h3>Try a threshold</h3><p>Move the cutoff to see how many attacks the system catches and how often it flags normal traffic. This example uses twelve fictional scores.</p>
      <div class="demo"><label for="cutoff">Alert at or above <output id="score" for="cutoff"></output></label>
      <input id="cutoff" type="range" min="0" max="100" step="1" value="60"><div id="result" aria-live="polite"></div>
      <details><summary>View the Python example</summary><pre><code id="py-code"></code></pre></details></div>`,
      init(){
        const update=()=>{
          const t=Number($('#cutoff').value);
          const attacks=[96,82,71,60,39],normal=[88,58,45,32,24,10,4];
          const hit=attacks.filter(x=>x>=t).length,fp=normal.filter(x=>x>=t).length;
          $('#score').textContent=(t/100).toFixed(2);
          $('#py-code').textContent = [
            '# Synthetic scores only',
            'cutoff = '+(t/100).toFixed(2),
            'attacks = [.96, .82, .71, .60, .39]',
            'normal = [.88, .58, .45, .32, .24, .10, .04]',
            '',
            'hits = sum(s >= cutoff for s in attacks)',
            'false_alerts = sum(s >= cutoff for s in normal)',
            'print("Flagged", hits)',
            'print("Missed", len(attacks) - hits)',
            'print("False alerts", false_alerts)'
          ].join('\n');
          $('#result').innerHTML=stats([[hit+' / 5','Attacks flagged'],[5-hit,'Missed attacks'],[fp+' / 7','False alerts']]);
        };
        $('#cutoff').oninput=update;update();
      }
    },
    spam:{
      text:`<p>I paired a 10,000-bit Bloom filter with a Naive Bayes classifier. The filter checks whether a word could be in a keyword list. The classifier then estimates how likely a message is to be spam.</p>
      <section class="demo"><h3>Try a miniature Bloom filter</h3><p>This 16-bit example stores two words, “offer” and “prize”. Each word sets two bits. Pick a word to see which positions it checks.</p>
      <div class="toggle" aria-label="Example keyword" role="group"><button>offer</button><button>notes</button><button>credit</button></div>
      <div class="bit-row" aria-hidden="true"></div><p id="match" aria-live="polite"></p></section>
      <h3>Why use two steps?</h3><p>A clear bit rules a word out. Two set bits only tell us it might be in the list, because different words can share positions. MailLens confirms possible matches against the keyword list. When the keyword check and classifier disagree, it sends the message to review.</p>`,
      init(){
        // Fixed example hash positions, independent of the original implementation.
        const bits=new Set([1,6,10,13]);
        switcher(i=>{
          const probes=[[1,10],[4,13],[6,10]][i];
          $('.bit-row').innerHTML=Array.from({length:16},(_,j)=>'<span class="'+(bits.has(j)?'set ':'')+(probes.includes(j)?'probe':'')+'">'+Number(bits.has(j))+'</span>').join('');
          $('#match').textContent=['Positions 2 and 11 are both set. “Offer” is in the list.','Position 5 is clear, so “notes” is definitely absent even though position 14 is set.','Positions 7 and 11 are both set. “Credit” passes the check even though it was never added. This is a false positive.'][i];
        });
      }
    },
iomt:{
      text:`<p><strong>Comparative Evaluation of Machine Learning and Deep Learning Approaches for Attack Detection in the Internet of Medical Things (IoMT)</strong></p>
      <p>Co-author · ICTCS 2026 · Ahmedabad, India · 16 December 2026</p>
      <h3>What we compared</h3>
      <p>We tested a decision tree, random forest, AdaBoost, XGBoost, a support vector machine and a one-dimensional convolutional neural network on CICIoMT2024.</p>
      <div class="demo"><h3>Three levels of detail</h3><p>First, separate normal traffic from attacks. Next, identify the broader attack group. Finally, distinguish between 19 traffic classes. Each task asks a different question, so we compared models within each task.</p></div>`
    },
    ledger:{
      text:`<p>The sample campus report covers 24 security findings. Ten have a current passing check, six failed again and eight need more evidence. A skipped check leaves a case unverified.</p>
      <section class="demo"><h3>How much can the team review?</h3>
      <div class="toggle" role="group" aria-label="Review time"><button>45 minutes</button><button>55 minutes</button></div>
      <div id="plan" aria-live="polite"></div></section>
      <h3>How the planner works</h3><p>The planner counts overlapping evidence once. It checks combinations for up to 16 eligible review options and labels larger plans as estimates. The dashboard and command line share a single JavaScript implementation.</p>`,
      init(){
        switcher(i=>{
          const covered=[6,8][i];
          $('#plan').innerHTML=stats([[covered+' / 8','Gaps in the plan'],[8-covered,'Unscheduled gaps']])+'<p>Planning a review leaves the original verdict unchanged until new evidence arrives.</p>';
        });
      }
    },
    bio:{
      text:`<p>Both simulations use seed 42, 24 moving circles and 144 food pellets. Each circle spends energy at every step. Reaching food restores energy. At zero the circle stops.</p>
      <section class="demo"><h3>Which world has more active circles?</h3>
      <div class="toggle" role="group" aria-label="Replay step"><button>Step 0</button><button>Step 119</button><button>Step 180</button></div>
      <div id="replay" aria-live="polite"></div></section>
      <p>This is one reproducible run. Try another seed in the live simulation to see whether the pattern holds. I checked the Java and JavaScript results across 1,086 rows from six test scenarios.</p>`,
      init(){
        switcher(i=>{
          const [a,b]=[[24,24],[23,19],[2,5]][i];
          $('#replay').innerHTML=stats([[a,'Scattered food'],[b,'Clustered food']])+'<p>'+['Both worlds start together.','Scattered food leads by four.','Clustered food finishes ahead by three.'][i]+'</p>';
        });
      }
    },
    satya:{
      text:`<p>I built this review dashboard from a hackathon prototype. Each rule explains how a record reached the queue. An entry in more than one scheme adds no points by itself.</p>
      <section class="demo"><h3>Follow record SN-0001</h3>
      <p>In the seven-row walkthrough, two observations of one token are about 1,898 km apart and only 4½ hours apart. Four subjects also share a group.</p>
      <div class="toggle" role="group" aria-label="Minimum batch size"><button>101-row minimum</button><button>4-row minimum</button></div><div id="points" aria-live="polite"></div></section>
      <p>The score sets review priority. A reviewer still needs to check the source, since the observations could reflect the locations of two data entry offices.</p>`,
      init(){
        switcher(i=>{
          $('#points').innerHTML=stats([[75+i*25,'Review points']])+'<p>Location gap +40 · Shared group +35 · Uniform batch +'+(i*25)+'</p><p>'+['The batch has only four identical payments.','With the lower minimum, those four payments also count.'][i]+'</p>';
        });
      }
    }
  };
  document.querySelectorAll('button[data-project]').forEach(b=>b.addEventListener('click',()=>{
    const d=details[b.dataset.project];
    $('#detail-type').textContent=b.closest('article').querySelector('.medium').firstChild.textContent.trim();
    body.innerHTML='<h2 id="detail-title">'+b.closest('article').querySelector('h3').textContent+'</h2>'+d.text;
    const actions=document.createElement('div');
    actions.className='work-links';
    b.parentElement.querySelectorAll('a').forEach(a=>actions.append(a.cloneNode(true)));
    if(actions.children.length)body.append(actions);
    if(d.init)d.init();
    dlg.showModal();dlg.scrollTop=0;$('.close').focus({preventScroll:true});
  }));
})();
