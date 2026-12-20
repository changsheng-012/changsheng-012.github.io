// Each poster uses the same coordinates as its project illustration.
(() => {
 const draw=(id,contents)=>{document.getElementById(id).innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 312" preserveAspectRatio="xMidYMid slice">'+contents+'</svg>'};
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const dot=(x,y,r,c,alpha=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+alpha+'"/>';
 const line=(d,c,w=1,a=1)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+a+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const grid=(id,c)=>'<defs><pattern id="'+id+'" width="24" height="24" patternUnits="userSpaceOnUse">'+dot(12,12,1,c,.34)+'</pattern></defs><rect width="640" height="312" fill="url(#'+id+')" />';
 const gradient=(id,a,b)=>'<defs><linearGradient id="'+id+'" x2=".83" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs>';
 const bg=(id)=>'<rect width="640" height="312" fill="url(#'+id+')"/>';
 const nodes=[[103,74],[103,156],[103,238],[258,37],[258,85],[258,133],[258,181],[258,229],[258,277],[420,104],[420,206],[548,155]];
 const edges=[[0,1,2],[3,4,5,6,7,8],[9,10],[11]];
 let net=gradient('n','#10173e','#142e87')+bg('n')+grid('n-grid','#586cc6');
 for(let i=0;i<3;i++)for(const p of edges[i])for(const q of edges[i+1]){
   const [x,y]=nodes[p],[u,v]=nodes[q],m=(x+u)/2;
   const lit= (p===1&&q===4)||(p===4&&q===10)||(p===10&&q===11);
   const path='M'+x+' '+y+' C'+m+' '+y+' '+m+' '+v+' '+u+' '+v;
   if(lit)net+=line(path,'#33cef6',9,.15);
   net+=line(path,lit?'#70fff6':'#809bff',lit?2.8:1.1,lit?1:.57);
 }
 net+=seq(nodes.length,i=>{
   const [x,y]=nodes[i],active=[1,4,10,11].includes(i),c=active?'#91fff6':'#a6bcff';
   return dot(x,y,active?22:15,c,.12)+dot(x,y,active?12:9,c)+dot(x,y,active?10:7,'#0c215f')+dot(x,y,active?6:3.6,c);
 });
 net+=seq(3,i=>line('M-2 '+nodes[i][1]+'H91','#9daef4',1.2,.55))+line('M560 155H651','#91fff6',2,.9);
 draw('net-art',net);
 let env=gradient('mail','#ffebd7','#ffc092')+bg('mail')+grid('maildots','#e69a6f');
 env+=gradient('lid','#fffdfa','#ffe3d7')+gradient('flap','#ff9055','#f14f17')+gradient('stamp','#f58040','#ff4e21');
 env+='<g transform="rotate(-9 320 160)">'+seq(3,i=>line('M'+(14+i*22)+' '+(126+i*30)+'H186','#e66831',2,.67))+
 '<path d="M196 121L312 39Q321 33 330 39L451 121V256H196Z" fill="#e25722" transform="translate(6 8)" opacity=".28"/><path d="M191 119L309 36Q320 27 331 36L449 119V254H191Z" fill="#d74d20"/>'+
 '<rect x="215" y="64" rx="7" width="210" height="162" fill="url(#lid)"/>'+
 seq(4,i=>line('M240 '+(92+i*19)+'h'+[68,119,100,76][i],i===0?'#2a315a':'#d3997a',6))+
 '<path d="M191 119L320 202L449 119V242Q449 254 437 254H203Q191 254 191 242Z" fill="url(#flap)"/><path d="M193 249L306 168Q320 159 334 168L447 249Q444 254 435 254H205Q196 254 193 249Z" fill="#ff9758"/>'+
 line('M193 249L306 168Q320 159 334 168L447 249','#ffc49e',1.8)+'</g>';
 env+=dot(430,92,43,'#bd341b',.22)+dot(428,87,42,'#fff2dc')+dot(428,87,37,'url(#stamp)')+line('M428 66v24','#fff',8)+dot(428,105,4.7,'white');
 env+=seq(7,i=>seq(4,j=>'<rect x="'+(491+21*j)+'" y="'+(94+21*i)+'" width="10" height="10" rx="2" fill="'+((i+j*2)%3===0?'#fa6930':'#f9e2cc')+'"/>'));
 draw('mail-art',env);
 let med=gradient('m','#d1f9e8','#84e6ce')+bg('m');
 med+=seq(28,i=>line('M'+i*24+' 0V312','#55af9c',1,.24))+seq(14,i=>line('M0 '+i*24+'H640','#55af9c',1,.24));
 const pulse='M-5 172H65l14-28 20 53 22-96 15 71h80l24-41 26 77 40-149 27 192 24-79h54l29-42 33 65 22-79 15 56H650';
 med+=line(pulse,'#134e5e',20,.08)+line(pulse,'#f1fff4',8)+line(pulse,'#006c66',4)+dot(306,59,22,'#007f76',.18)+dot(306,59,11,'#fff')+dot(306,59,7,'#087365');
 draw('heart-art',med);
 let docs=gradient('r','#e6e1ff','#c1aeff')+bg('r')+grid('rdots','#9074d7');
 docs+=seq(3,i=>'<g transform="translate('+(74+i*156)+' '+(66+Math.abs(i-1)*20)+') rotate('+((i-1)*8)+' 90 82)"><rect x="3" y="8" width="172" height="158" rx="14" fill="#775cad" opacity=".23"/><rect width="172" height="158" rx="14" fill="#faf9ff"/>'+dot(42,41,15,'#8260df')+line('M77 38h65','#302363',8)+line('M27 82h115M27 101h97M27 120h63','#c6bade',6)+'</g>');
 docs+=line('M385 189l63 65','#37216d',19)+dot(351,158,60,'#4a3198')+dot(351,158,51,'#eee9ff')+line('M329 158l15 15 30-33','#6243cf',9);
 draw('records-art',docs);
// A review timeline, three evidence records and a shield.
 let ledger=gradient('audit','#112261','#274fd5')+bg('audit')+grid('auditgrid','#7198fb');
 ledger+=seq(4,i=>line('M-10 '+(70+i*54)+'H'+(102+i%2*36)+'l36 '+(i%2?30:-30)+'H610','#87adff',2,.32));
 ledger+=seq(3,i=>dot(324,156,105+i*39,'none')+'<circle cx="324" cy="156" r="'+(105+i*39)+'" fill="none" stroke="#a0c9ff" stroke-width="1.5" opacity=".31" stroke-dasharray="4 7"/>');
 ledger+='<g transform="rotate(-7 308 154)"><rect x="204" y="41" rx="14" width="182" height="224" fill="#091960" opacity=".31"/><rect x="198" y="36" rx="14" width="182" height="224" fill="#f5f9ff"/>';
 ledger+='<rect x="245" y="27" width="88" height="25" rx="10" fill="#80bfff"/>'+line('M224 80H277','#1b327f',8);
 ledger+=seq(3,i=>'<g transform="translate(0 '+i*48+')">'+dot(232,119,13,i===1?'#ffb963':'#50e5d2')+(i===1?line('M232 113v7 M232 125v0.1','#2a3676',3):line('M226 119l4 4 8-9','#113f63',3))+line('M258 113h79','#6588d4',7)+line('M258 125h53','#b5c9fa',5)+'</g>')+'</g>';
 ledger+='<g transform="translate(396,170) rotate(10)"><path d="M0-86Q26-65 78-61V-12Q78 54 0 93Q-78 54-78-12V-61Q-26-65 0-86Z" fill="#0e2874" stroke="#7df2eb" stroke-width="5"/><path d="M0-72Q23-56 65-51V-10Q65 43 0 78Q-65 43-65-10V-51Q-23-56 0-72Z" fill="#2fd0c5"/>'+line('M-33 -4l23 24 46-52','#123079',12)+'</g>';
 ledger+=dot(146,197,8,'#6df4d9')+dot(514,81,6,'#a3d0ff')+dot(82,71,4,'#fff');
 draw('ledger-art',ledger);
 // Two fixed-size fields with equal pellet counts and different distributions.
 let worlds=gradient('eco','#e1f9d5','#a4e6a0')+bg('eco')+grid('ecogrid','#49a36b');
 for(const [side,x] of [190,450].entries()){
  worlds+=dot(x+3,163,114,'#317364',.23)+dot(x,155,114,'#f9fff5')+dot(x,155,107,'#103d48');
  worlds+=seq(3,i=>'<circle cx="'+x+'" cy="155" r="'+(30+i*33)+'" stroke="#4d817e" fill="none" stroke-width="1" opacity=".55"/>');
  worlds+=seq(32,i=>{
    const a=i*2.39996, r=16+77*Math.sqrt(i/32);
    const xx=side?(i%2===0?-1:1)*46+Math.cos(a)*((i%4+1)*5):Math.cos(a)*r;
    const yy=side?((i%4)<2?-1:1)*42+Math.sin(a)*((i%5+1)*5):Math.sin(a)*r;
    return dot(x+xx,155+yy,3.3,'#ffc961');
  });
  worlds+=seq(7,i=>{
    const a=i*2.23+side*.68,r=i===6?10:45+i*7;
    const xx=x+r*Math.cos(a), yy=155+r*Math.sin(a);
    return dot(xx,yy,12,'#44f4be',.19)+dot(xx,yy,7,'#65fbbf')+dot(xx-2,yy-2,2.5,'#ecffde');
  });
 }
 draw('worlds-art',worlds);

})();
