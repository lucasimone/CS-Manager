// The shared folder holds a separate history for each month. Each save creates a
// new file, so simultaneous writes from different machines preserve both edits.
(async function teamAttendance(){
  const root=document.createElement('main');
  root.id='teamWorkspace';
  const dialog=document.querySelector('#rosterDialog');
  dialog.classList.add('attendance-generator');
  for(const field of dialog.querySelectorAll('#rtProfile, #rtLevel')){
    field.closest('label').hidden=true;
    field.disabled=true;
  }
  document.body.append(root,dialog);
  document.title='Team timesheets · CS-Manager';
  root.lang='en';
  root.innerHTML=`<style>
    .attendance-generator{box-sizing:border-box;width:min(38rem,calc(100vw - 2rem));max-height:90dvh;padding:0;overflow:auto;border:1px solid var(--cs-divider);border-radius:16px;background:var(--cs-surface);color:var(--cs-text);box-shadow:0 18px 64px rgba(27,52,84,.2)}
    .attendance-generator::backdrop{background:rgba(22,39,62,.42)}
    .attendance-generator #rosterForm{padding:clamp(16px,4vw,28px)}
    .attendance-generator h2{margin:0;font-size:1.35rem}
    .attendance-generator #rosterContext{overflow-wrap:anywhere;margin:6px 0 20px;color:var(--cs-muted)}
    .attendance-generator #rosterForm>.finance-fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
    .attendance-generator label{display:grid;gap:6px;color:var(--cs-muted);font-weight:600}
    .attendance-generator label[hidden]{display:none}
    .attendance-generator input,.attendance-generator select{min-width:0;width:100%;font:inherit;color:var(--cs-text)}
    .attendance-generator #rosterForm>label{margin-top:20px;padding:14px;border:1px dashed var(--cs-divider);border-radius:10px;background:var(--cs-surface-subtle)}
    .attendance-generator input::file-selector-button{margin-inline-end:10px;border:1px solid var(--cs-divider);padding:6px 10px;border-radius:6px;background:var(--cs-field-surface);color:var(--cs-text);cursor:pointer}
    .attendance-generator #rtImport{margin-top:14px}
    .attendance-generator #rtError:empty{display:none}
    .attendance-generator .controls{justify-content:flex-end;margin-top:20px;padding-top:14px;border-top:1px solid var(--cs-divider)}
    @media(max-width:540px){.attendance-generator #rosterForm>.finance-fields{grid-template-columns:1fr}}
    body:has(#teamWorkspace){min-height:100vh;background-color:var(--cs-canvas);background-image:linear-gradient(125deg,rgba(71,126,185,.12),transparent 55%),radial-gradient(circle,rgba(84,113,151,.17) .8px,transparent 1px);background-size:auto,18px 18px}
    #teamWorkspace{box-sizing:border-box;width:100%;max-width:1450px;padding:clamp(12px,3vw,40px);margin:auto}
    #teamWorkspace .team-header{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:18px clamp(14px,2vw,28px);background:var(--cs-surface);border:1px solid var(--cs-divider);border-radius:16px;box-shadow:0 4px 20px rgba(34,68,112,.07)}
    #teamWorkspace .team-title,#teamWorkspace .header-actions{display:flex;align-items:center;gap:12px}
    #teamWorkspace .header-actions{margin-left:auto;justify-content:flex-end;flex-wrap:wrap}
    #teamWorkspace .team-title img{width:44px;height:44px;border-radius:10px}
    #teamWorkspace h1{font-size:clamp(20px,2.1vw,30px);margin:0;line-height:1.15}
    #teamWorkspace section{background:var(--cs-surface);border:1px solid var(--cs-divider);border-radius:12px;padding:clamp(14px,2vw,24px);margin:14px 0}
    #teamWorkspace .timesheet-panel{border-inline-start:4px solid var(--cs-primary)}
    #teamWorkspace h2{margin:0 0 12px}
    #teamWorkspace summary{cursor:pointer;font-weight:650}
    #teamWorkspace .tools{display:flex;align-items:end;gap:12px;flex-wrap:wrap}
    #teamWorkspace label{display:grid;min-width:0;max-width:100%;gap:4px}
    #teamWorkspace select,#teamWorkspace input{min-width:0;max-width:100%;box-sizing:border-box}
    #teamWorkspace table{width:100%;border-collapse:collapse}
    #teamWorkspace #restoreTeam[hidden],#teamWorkspace #teamMessage:empty,#teamWorkspace #teamFolder:empty{display:none}
    @media(max-width:600px){#teamWorkspace .header-actions{margin:0;justify-content:flex-start}#teamWorkspace .timesheet-panel label{width:100%}}
    #teamWorkspace #absenceForm{display:grid;grid-template-columns:minmax(10rem,14rem) minmax(12rem,19rem) max-content;gap:12px;align-items:end}
    #teamWorkspace #absenceForm:has(#hoursBox:not([hidden])){grid-template-columns:minmax(10rem,14rem) minmax(12rem,19rem) minmax(7rem,9rem) max-content}
    #absenceForm label{font-size:.875rem;font-weight:600;color:var(--cs-muted)}
    #teamWorkspace #absenceForm :is(input,select,button){box-sizing:border-box;height:44px;margin:0;font:inherit}
    #teamWorkspace #absenceForm :is(input,select){width:100%;padding:0 12px;border:1px solid var(--cs-divider);border-radius:8px;background-color:var(--cs-field-surface);color:var(--cs-text);font-size:1rem;font-weight:400}
    .hours-absence{display:flex;align-items:center;flex-wrap:wrap;gap:24px}
    .hours-summary{flex:1 1 270px;min-width:0}.hours-summary strong,.hours-summary small{display:block}
    .hours-summary progress{width:100%;height:.75rem;accent-color:var(--cs-primary,#1857ac)}
    #absenceForm button{padding-inline:18px}
    @media(max-width:850px){#teamWorkspace #absenceForm,#teamWorkspace #absenceForm:has(#hoursBox:not([hidden])){grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:540px){#teamWorkspace #absenceForm,#teamWorkspace #absenceForm:has(#hoursBox:not([hidden])){grid-template-columns:minmax(0,1fr)}}
    #teamWorkspace td,#teamWorkspace th{padding:7px;white-space:nowrap}#teamWorkspace .scroll{overflow:auto}
    #teamWorkspace [data-state=absent]{background:#fce1df;color:#721b18}
    #teamWorkspace [data-state=partial]{background:#fff1cc;color:#684300}
    #teamWorkspace [data-state=closed]{background:#eee;color:#555}
    #teamWorkspace [data-state=scheduled]{background:#e2f1e8;color:#185936}
    #teamWorkspace #weekGrid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
    #teamWorkspace #weekGrid button{min-width:0;padding:5px;text-align:left;border:1px solid var(--cs-divider)}
    #teamWorkspace #weekGrid button[aria-pressed=true]{outline:2px solid currentColor}
    #teamWorkspace #weekGrid small{display:block;color:inherit}
    #weekGrid [data-event]{display:block;width:fit-content;max-width:100%;margin-top:3px;padding:1px 3px;border-radius:4px;white-space:normal;overflow-wrap:anywhere;font-size:.78em;line-height:1.2}
    #weekGrid [data-event=short]{background:#dceffc;color:#164b72}
    #weekGrid [data-event=session]{background:#eee3ff;color:#522781}
    #weekGrid [data-event=closure]{background:#454d5a;color:white}
    #weekGrid [data-event=holiday]{background:#fff1ce;color:#674500}
    #teamWorkspace [hidden]{display:none}
  </style><div class="team-header" role="banner"><div class="team-title"><img id="teamLogo" alt="CS-Manager"><h1>Team attendance &amp; timesheets</h1></div>
  <div class="header-actions"><a href="pm.html" target="_blank" rel="noopener">PM workspace ↗</a><span id="teamFolder"></span><button id="restoreTeam" hidden>Restore folder access</button><button id="connectTeam">Open shared team folder</button><button id="reloadTeam" class="ghost" disabled>Refresh</button></div></div>
  <p id="teamMessage" role="status"></p><div id="teamContent" hidden>
  <section class="timesheet-panel" aria-labelledby="teamGenerateTitle"><h2 id="teamGenerateTitle">Monthly timesheet</h2><div class="tools"><label>Month<input id="teamMonth" type="month"></label><label>Team member<select id="teamPerson"></select></label>
  <label>Assignment<select id="teamAssignment"></select></label><button id="teamGenerate">Generate timesheet</button></div></section>
  <section><h2>Monthly calendar</h2><div id="weekGrid"></div><p id="teamDayEvents" aria-live="polite"></p></section>
  <section class="hours-absence"><div><h2>Record an absence</h2><form id="absenceForm"><label>Date<input id="absenceDate" type="date" required></label>
  <label>Absence type<select id="absenceType"><option value="full">Full day</option><option value="half">Half day</option><option value="hours">Hours</option><option value="clear">Remove absence</option></select></label>
  <label id="hoursBox" hidden>Hours absent<input id="absenceHours" type="number" step=".01" min=".01" max="24"></label><button type="submit">Save absence</button></form></div>
  <div class="hours-summary"><h2>Monthly hours</h2><strong id="hoursValue"></strong>
  <progress id="hoursBar" aria-label="Recorded hours as a share of planned monthly hours" hidden></progress><small id="hoursDetail" role="status"></small></div></section>
  <section><details id="teamAvailability"><summary>Team availability report</summary><div class="tools"><button class="ghost" id="exportAttendance">Export month (CSV)</button></div>
  <p id="daySummary"></p><p>Planned availability uses EP working hours minus recorded absences. Individual part-time schedules are not included.</p><div id="attendanceTable" class="scroll"></div></details></section>
  <section><details><summary>Team members and working calendar</summary>
  <p>Open the shared timesheet folder. The roster and EP working calendar load together from the shared configuration. Anyone with write access to it can update the register.</p>
  <div class="tools"><label>Active roster from CS-Manager<input type="file" id="teamRosterFile" accept=".json"></label><label>Working hours calendar<input type="file" id="teamCalendarFile" accept=".xlsx"></label></div>
  <h3>Add a team member or assignment</h3><form id="memberForm" class="tools">
  <label>Name<input id="memberName" required></label><label>Contract reference<input id="memberRef"></label><label>PO<input id="memberPO"></label><label>Profile and seniority<input id="memberProfile"></label><button>Add</button></form></details></section></div>`;
  const el=id=>root.querySelector('#'+id);
  el('teamLogo').src=document.querySelector('.ep-mark').src;
  const localDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  el('absenceDate').value=localDate(new Date());el('teamMonth').value=el('absenceDate').value.slice(0,7);
  let directory=null,people=[],calendar={},absences=new Map(),busy=false;
  let selectedRoot=null,rootMembers=[],rootCalendars=new Map();
  const nameKey=name=>name.trim().normalize('NFC').toLowerCase();
  const dayKey=(person,date)=>JSON.stringify([nameKey(person),date]);
  async function folder(name,create=false){
    try{return await directory.getDirectoryHandle(name,{create})}catch(e){if(!create&&e.name==='NotFoundError')return null;throw e}
  }
  async function readEvents(group){
    const dir=await folder(group),events=[];
    if(dir)for await(const [name,file] of dir.entries()){
      if(file.kind==='file'&&/^[a-f0-9-]{36}\.json$/.test(name)){
        const contents=await (await file.getFile()).text();
        if(!contents)continue; // File creation precedes the atomic close of its first write.
        const event=JSON.parse(contents);
        if(event.version!==1||event.id+'.json'!==name)throw Error('Invalid team register entry: '+name);
        events.push(event);
      }
    }
    return events;
  }
  async function append(group,data){
    const dir=await folder(group,true),id=crypto.randomUUID();
    const file=await dir.getFileHandle(id+'.json',{create:true});
    const writer=await file.createWritable();
    await writer.write(JSON.stringify({...data,version:1,id}));await writer.close();
  }
  // An edit supersedes only revisions the editor saw. Conflicting revisions
  // remain visible until someone reviews the day and saves a resolution.
  function heads(events){
    const superseded=new Set(events.flatMap(e=>e.parents||[])),map=new Map();
    for(const entry of events)if(!superseded.has(entry.id)){
      if(!map.has(entry.key))map.set(entry.key,[]);
      map.get(entry.key).push(entry);
    }
    return map;
  }
  const month=()=>el('teamMonth').value;
  const person=()=>el('teamPerson').value;
  function assignment(){return people[Number(el('teamAssignment').value)]}
  async function reload(){
    if(!/^\d{4}-\d{2}$/.test(month()))throw Error('Select a month.');
    const [lists,years,records]=await Promise.all([readEvents('members'),readEvents('calendar-'+month().slice(0,4)),readEvents('absences-'+month())]);
    const distinct=new Map();
    for(const {rows} of [...lists,{rows:rootMembers}])for(const r of rows)distinct.set(JSON.stringify([nameKey(r.person),r.ref,r.po,r.profile]),r);
    people=[...distinct.values()].sort((a,b)=>a.person.localeCompare(b.person));
    calendar={};
    for(const {dates} of years)for(const [date,h] of Object.entries(dates)){
      if(date in calendar&&calendar[date]!==h)throw Error('Conflicting calendar hours for '+date);
      calendar[date]=h;
    }
    const annual=rootCalendars.get(month().slice(0,4));
    if(annual)Object.assign(calendar,annual.dates);
    epCalendar={dates:calendar,metadata:Object.assign({},...years.map(entry=>entry.metadata),annual?.metadata),errors:[]};
    absences=heads(records);
    const previous=person(),names=new Map(people.map(p=>[nameKey(p.person),p.person]));
    el('teamPerson').replaceChildren(...Array.from(names,([key,label])=>new Option(label,key)));
    if(names.has(previous))el('teamPerson').value=previous;
    updateAssignments();render();
  }
  function updateAssignments(){
    el('teamAssignment').replaceChildren(...people.flatMap((p,i)=>nameKey(p.person)===person()?[new Option([p.ref,p.po].filter(Boolean).join(' · ')||'No contract assigned',String(i))]:[]));
  }
  function availability(p,d){
    const h=calendar[d],entries=absences.get(dayKey(p,d))||[];
    if(entries.length>1)return {kind:'conflict',text:'Review conflict',hours:null};
    const a=entries[0]?.absence;
    if(h===undefined)return {kind:'unknown',text:'Calendar missing',hours:null};
    if(h===0)return {kind:'closed',text:'Closed',hours:0};
    const absent=a?.type==='full'?h:a?.type==='half'?h/2:a?.type==='hours'?a.hours:0;
    return {kind:absent>=h?'absent':absent?'partial':'scheduled',text:absent>=h?'Absent':absent?'Partial':'Scheduled',hours:Math.max(0,h-absent)};
  }
  // Adopted EP plenary calendars. Each range stays within one calendar month.
  const plenaries={
    2026:['01-19/22','01-27/27','02-09/12','03-09/12','03-25/26','04-27/30','05-18/21','06-15/18','07-06/09','09-14/17','10-05/08','10-19/22','11-11/12','11-23/26','12-14/17'],
    2027:['01-18/21','01-27/27','02-15/18','03-08/11','04-12/15','04-28/29','05-24/27','06-14/17','07-05/08','09-13/16','10-04/07','10-18/21','11-10/11','11-22/25','12-13/16']
  };
  const sharedHoliday=['LU + BE','Luxembourg and Belgium'];
  const holidays={
    '01-01':[sharedHoliday,"New Year’s Day"],'05-01':[sharedHoliday,'Labour Day'],
    '05-09':[['LU','Luxembourg'],'Europe Day'],'06-23':[['LU','Luxembourg'],'National Day'],
    '07-21':[['BE','Belgium'],'National Day'],'08-15':[sharedHoliday,'Assumption'],
    '11-01':[sharedHoliday,'All Saints’ Day'],'11-11':[['BE','Belgium'],'Armistice Day'],
    '12-25':[sharedHoliday,'Christmas Day'],'12-26':[['LU','Luxembourg'],'Saint Stephen’s Day']
  };
  const movableHolidays={
    '2026-04-06':'Easter Monday','2026-05-14':'Ascension Day','2026-05-25':'Whit Monday',
    '2027-03-29':'Easter Monday','2027-05-06':'Ascension Day','2027-05-17':'Whit Monday'
  };
  function calendarEvents(day){
    const events=[],date=day.date,year=date.slice(0,4),md=date.slice(5);
    const weekday=new Date(date+'T00:00:00Z').getUTCDay(),meta=epCalendar.metadata?.[date];
    if(weekday===5&&day.hours===5)events.push(['short','Short Friday','Short Friday · 5 h']);
    if(day.hours===0&&weekday>0&&weekday<6){
      const label=meta?.location?'Closed · '+meta.location:'EP closed';
      events.push(['closure',label,[label,meta?.reason].filter(Boolean).join(' · ')]);
    }
    const ranges=plenaries[year];
    if(ranges){
      for(const range of ranges){
        const [start,last]=range.split('/'),end=start.slice(0,3)+last;
        if(start<=md&&md<=end){
          const venue=Number(last)-Number(start.slice(3))===3?'Strasbourg':'Brussels';
          events.push(['session','Plenary','Plenary · '+venue]);
        }
      }
      const holiday=holidays[md]||(movableHolidays[date]&&[sharedHoliday,movableHolidays[date]]);
      if(holiday){
        const [[code,place],name]=holiday;
        events.push(['holiday',code+' holiday',name+' · '+place]);
      }
    }
    return events;
  }
  const monthDays=()=>calendarMonth(epCalendar,month()).days;
  let hoursScan=null;
  async function scanTimesheets(root,period){
    const files=[];
    let dir;
    try{dir=await root.getDirectoryHandle(period.slice(5))}
    catch(error){if(error.name==='NotFoundError')return files;throw error}
    for await(const handle of dir.values()){
      if(handle.kind!=='file'||handle.name.startsWith('~$')||!/[.]xls[xm]$/i.test(handle.name))continue;
      files.push(await parseTS(await handle.getFile(),period));
    }
    return files;
  }
  async function renderHours(dates){
    const owner=selectedRoot,period=month(),member=person();
    const planned=dates.map(day=>availability(member,day.date).hours);
    const total=dates.length&&planned.every(Number.isFinite)?planned.reduce((a,b)=>a+b,0):null;
    const value=el('hoursValue'),detail=el('hoursDetail'),bar=el('hoursBar');
    const format=n=>n.toLocaleString(undefined,{maximumFractionDigits:2});
    const target=total===null?'Monthly target unavailable':format(total)+' h planned for the month';
    bar.hidden=true;value.textContent=member?target:'Select a team member';detail.textContent='';
    if(!owner||!period||!member)return;
    if(!hoursScan||hoursScan.owner!==owner||hoursScan.period!==period){
      hoursScan={owner,period,files:scanTimesheets(owner,period)};
    }
    const scan=hoursScan;
    detail.textContent='Reading monthly timesheets…';
    try{
      const files=await scan.files;
      if(scan!==hoursScan||member!==person()||period!==month())return;
      const matches=files.filter(f=>f.period===period&&norm(f.person)===norm(member));
      const keys=new Set(matches.map(f=>String(f.po)));
      if(!matches.length){
        if(total!==null){
          const today=localDate(new Date());
          const elapsed=dates.reduce((sum,day,i)=>sum+(day.date<=today?planned[i]:0),0);
          value.textContent=format(elapsed)+' h scheduled through today';
          if(total>0){bar.max=total;bar.value=elapsed;bar.hidden=false}
          bar.setAttribute('aria-label','Scheduled hours through today as a share of the monthly target');
        }
        detail.textContent=target+' · '+(files.some(f=>f.status==='error')?'No matching timesheet found. Some files could not be read.':'No timesheet found for this person and month.');
        return;
      }
      if(keys.size!==matches.length){detail.textContent='Multiple timesheets for the same PO. Check the files and refresh.';return}
      if(matches.some(f=>!Number.isFinite(f.total)||f.issues.some(i=>/ore non numeriche|ore negative|formule senza valore salvato|inizio righe stimato/.test(i)))){
        detail.textContent='Hours could not be verified. Check the timesheet and refresh.';return;
      }
      const worked=matches.reduce((sum,f)=>sum+f.total,0);
      bar.setAttribute('aria-label','Recorded hours as a share of planned monthly hours');
      value.textContent=format(worked)+' h recorded (OS + NS)';
      let label=target;
      if(total!==null){
        const difference=total-worked;
        label+=' · '+format(Math.abs(difference))+(difference<0?' h over target':' h remaining');
        if(total>0){bar.max=total;bar.value=Math.min(total,worked);bar.hidden=false}
      }
      if(files.some(f=>f.status==='error'))label+=' · Some files could not be read';
      detail.textContent=label;
    }catch{if(scan===hoursScan&&member===person())detail.textContent='Monthly folder unavailable. Check access and refresh.'}
  }
  function render(){
    const dates=monthDays(),date=el('absenceDate').value,previous=person();
    renderHours(dates);
    el('teamGenerate').disabled=!assignment()?.ref||!assignment()?.po||!calendarMonth(epCalendar,month()).complete;
    const week=el('weekGrid');week.replaceChildren();
    for(const day of ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']){
      const label=document.createElement('b');label.textContent=day;week.append(label);
    }
    el('teamDayEvents').textContent='';
    for(const [i,d] of dates.entries()){
      const a=availability(previous,d.date),button=document.createElement('button');
      if(!i)button.style.gridColumnStart=String((new Date(d.date+'T00:00:00Z').getUTCDay()+6)%7+1);
      button.dataset.state=a.kind;button.setAttribute('aria-pressed',String(d.date===date));
      button.textContent=String(i+1);
      const note=document.createElement('small');note.textContent=a.hours===null?'?':a.hours+' h';button.append(note);
      const events=calendarEvents(d);
      for(const [kind,label,description] of events){
        const badge=document.createElement('span');badge.dataset.event=kind;
        badge.textContent=label;badge.title=description;button.append(badge);
      }
      const details=events.map(event=>event[2]);
      button.dataset.date=d.date;button.title=[d.date,a.text,...details].join(' · ');
      button.setAttribute('aria-label',[d.date,note.textContent,a.text,...details].join(', '));
      if(d.date===date&&details.length)el('teamDayEvents').textContent=[date,...details].join(' · ');
      button.onclick=()=>{el('absenceDate').value=d.date;render()};week.append(button);
    }
    const names=[...el('teamPerson').options];
    const present=[],absent=[],partial=[];
    for(const p of names){const a=availability(p.value,date);if(a.kind==='scheduled')present.push(p.text);if(a.kind==='absent')absent.push(p.text);if(a.kind==='partial')partial.push(p.text)}
    el('daySummary').textContent=date+' · Scheduled: '+(present.join(', ')||'—')+' · Partial: '+(partial.join(', ')||'—')+' · Absent: '+(absent.join(', ')||'—');
    el('attendanceTable').innerHTML='<table><thead><tr><th>Team member</th>'+dates.map(d=>'<th>'+Number(d.date.slice(-2))+'</th>').join('')+'<th>Scheduled hours</th></tr></thead><tbody>'+names.map(p=>{
      let total=0,complete=true;
      const cells=dates.map(d=>{const a=availability(p.value,d.date);if(a.hours===null)complete=false;else total+=a.hours;
        return '<td data-state="'+a.kind+'" title="'+a.text+'">'+(a.hours===null?'?':a.kind==='absent'?'A':a.kind==='closed'?'—':a.hours)+'</td>'}).join('');
      return '<tr><th scope="row">'+esc(p.text)+'</th>'+cells+'<td>'+ (complete?total:'—')+'</td></tr>';
    }).join('')+'</tbody></table>';
  }
  function action(fn){return async event=>{
    event?.preventDefault();if(busy)return;busy=true;root.inert=true;el('teamMessage').textContent='';
    try{await fn()}catch(e){if(e.name!=='AbortError')el('teamMessage').textContent=e.message}
    finally{root.inert=false;busy=false}
  }}
  const teamFolderKey='teamDirectory:'+location.pathname.replace(/index\.html$/, '');
  let rememberedFolder=null;
  async function openTeamFolder(selected,remember=false){
    if([controlFolders.name,'CS-Team-attendance'].includes(selected.name))throw Error('Select the annual timesheet folder.');
    const register=await controlFolders.group(selected,'CS-Team-attendance',true);
    selectedRoot=selected;directory=register;
    el('teamContent').hidden=true;
    await readRootFiles(true);
    if(remember){
      rememberedFolder=selected;
      try{await storedHandle(teamFolderKey,selected)}catch{
        el('teamMessage').textContent+=' · This browser could not remember the folder.';
      }
    }
    el('teamContent').hidden=false;
    el('reloadTeam').disabled=false;el('teamFolder').textContent=selected.name;
    el('restoreTeam').hidden=true;
    el('connectTeam').textContent='Change folder';
  }
  el('connectTeam').onclick=action(async()=>{
    if(!window.showDirectoryPicker)throw Error('Open this workspace in Edge or Chrome to select the shared team folder.');
    const selected=await showDirectoryPicker({mode:'readwrite'});
    await openTeamFolder(selected,true);
  });
  el('restoreTeam').onclick=action(async()=>{
    if(await rememberedFolder.requestPermission({mode:'readwrite'})==='granted'){
      await openTeamFolder(rememberedFolder);
    }else{
      el('teamMessage').textContent='Folder access is required. Restore access or choose another folder.';
    }
  });
  el('reloadTeam').onclick=action(()=>readRootFiles(false));
  el('teamMonth').onchange=action(async()=>{el('absenceDate').value=month()+'-01';await reload()});
  el('teamPerson').onchange=()=>{updateAssignments();render()};
  el('teamAssignment').onchange=render;
  el('absenceDate').onchange=action(async()=>{const m=el('absenceDate').value.slice(0,7);if(m&&m!==month()){el('teamMonth').value=m;await reload()}else render()});
  el('absenceType').onchange=()=>{el('hoursBox').hidden=el('absenceType').value!=='hours';el('absenceHours').disabled=el('hoursBox').hidden;el('absenceHours').required=!el('hoursBox').hidden};
  el('absenceForm').onsubmit=action(async()=>{
    const date=el('absenceDate').value,type=el('absenceType').value,hours=el('absenceHours').valueAsNumber;
    if(!person()||date.slice(0,7)!==month())throw Error('Choose a team member and a date in the selected month.');
    if(type!=='clear'&&!(calendar[date]>0))throw Error('Choose a working day covered by the calendar.');
    if(type==='hours'&&!(hours>0&&hours<=calendar[date]))throw Error('Hours absent exceed the scheduled hours.');
    const key=dayKey(person(),date),parents=(absences.get(key)||[]).map(e=>e.id).sort();
    const group='absences-'+month(),current=(heads(await readEvents(group)).get(key)||[]).map(e=>e.id).sort();
    if(JSON.stringify(parents)!==JSON.stringify(current)){await reload();throw Error('This day changed. Review it and save again.')}
    await append(group,{key,parents,person:person(),date,absence:type==='clear'?null:{type,...(type==='hours'?{hours}:{})}});
    await reload();el('teamMessage').textContent=(absences.get(key)?.length>1?'Concurrent edits: review and save again':'Saved')+' · '+date;
  });
  function cleanMembers(rows){
    const clean=rows.map(p=>{
      if(!p||typeof p.person!=='string'||!p.person.trim())throw Error('A name is required for every row.');
      return Object.fromEntries(['person','ref','po','profile'].map(k=>[k,String(p[k]??'').trim()]));
    });
    if(!clean.length)throw Error('The roster is empty.');
    return clean;
  }
  async function addMembers(rows){
    await append('members',{rows:cleanMembers(rows)});await reload();
  }
  el('memberForm').onsubmit=action(async()=>{await addMembers([{person:el('memberName').value,ref:el('memberRef').value,po:el('memberPO').value,profile:el('memberProfile').value}]);el('memberForm').reset()});
  async function readRoster(file){
    const data=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
    if(data?.format!=='cs-manager-team-v1'||!Array.isArray(data.people))throw Error('Select a team roster exported by CS-Manager.');
    return {people:cleanMembers(data.people),calendar:teamWorkingCalendar(data.calendar)};
  }
  el('teamRosterFile').onchange=action(async()=>{const f=el('teamRosterFile').files[0];if(!f)return;
    const bundle=await readRoster(f);await publishTeamRoster(directory,{format:'cs-manager-team-v1',...bundle});
    await readRootFiles(true);el('teamRosterFile').value='';
  });
  async function readCalendar(file){
    const book=await workbook(file),sheet=book.sheets.find(s=>['working hours','calendar'].includes(s.name.toLowerCase()));
    if(!sheet)throw Error('Expected Working Hours or Calendar worksheet.');
    const c=await loadEPCalendar(book,sheet.name),dates=Object.keys(c.dates).sort(),year=dates[0]?.slice(0,4);
    if(!year||c.errors.length||dates.some(d=>!d.startsWith(year))||!Array.from({length:12},(_,i)=>calendarMonth(c,year+'-'+String(i+1).padStart(2,'0')).complete).every(Boolean))throw Error('A complete calendar for one year is required.');
    return {year,calendar:c};
  }
  el('teamCalendarFile').onchange=action(async()=>{
    const file=el('teamCalendarFile').files[0];if(!file)return;
    const {year,calendar:c}=await readCalendar(file),dates=Object.keys(c.dates);
    const existing=await readEvents('calendar-'+year);
    if(existing.some(e=>dates.some(d=>e.dates[d]!==c.dates[d])))throw Error('A different calendar already exists for '+year+'.');
    if(!existing.some(entry=>entry.metadata))await append('calendar-'+year,{dates:c.dates,metadata:c.metadata});
    el('teamMonth').value=year+month().slice(4);el('absenceDate').value=month()+'-01';
    await reload();el('teamCalendarFile').value='';el('teamMessage').textContent='Calendar ready · '+year;
  });
  async function readRootFiles(opening){
    hoursScan=null;
    const calendars=new Map(),messages=[];
    let members=[],embedded={dates:{},metadata:{}};
    const files=new Map();
    const config=await controlFolders.config(selectedRoot);
    for(const dir of [selectedRoot,config,directory].filter(Boolean))for await(const [name,handle] of dir.entries()){
      if(handle.kind==='file'&&/^(cs-manager-team\.json|working_hours_\d{4}\.xlsx)$/i.test(name))files.set(name.toLowerCase(),handle);
    }
    for(const handle of files.values()){
      const name=handle.name;
      try{
        const file=await handle.getFile();
        if(name.toLowerCase()==='cs-manager-team.json'){
          const bundle=await readRoster(file);members=bundle.people;embedded=bundle.calendar;
        }else{
          const annual=await readCalendar(file);
          if(annual.year!==name.match(/\d{4}/)[0])throw Error('The calendar year differs from the filename.');
          calendars.set(annual.year,annual.calendar);
        }
        messages.push('Loaded '+name);
      }catch(error){messages.push(name+' — '+error.message)}
    }
    for(const [date,hours] of Object.entries(embedded.dates)){
      const year=date.slice(0,4);
      if(!calendars.has(year))calendars.set(year,{dates:{},metadata:{},errors:[]});
      const annual=calendars.get(year);annual.dates[date]=hours;
      annual.metadata[date]=embedded.metadata[date]||{};
    }
    rootMembers=members;rootCalendars=calendars;
    if(opening){
      const year=calendars.has(selectedRoot.name)?selectedRoot.name:
        calendars.size===1?[...calendars.keys()][0]:null;
      if(year&&year!==month().slice(0,4)){
        el('teamMonth').value=year+month().slice(4);el('absenceDate').value=month()+'-01';
      }
    }
    await reload();el('teamMessage').textContent=messages.join(' · ');
  }
  el('teamGenerate').onclick=()=>openTeamTimesheet(assignment(),month());
  el('exportAttendance').onclick=()=>{
    const rows=[['Date','Name','Status','EP hours','Available hours']];
    for(const d of monthDays())for(const p of el('teamPerson').options){
      const a=availability(p.value,d.date);rows.push([d.date,p.text,a.text,calendar[d.date]??'',a.hours??'']);
    }
    downloadWorkbook(new Blob(['\uFEFF'+rows.map(r=>r.map(csvCell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}),'Team-'+month()+'.csv');
  };
  await action(async()=>{
    try{rememberedFolder=await storedHandle(teamFolderKey)}catch{return}
    if(!rememberedFolder)return;
    el('teamFolder').textContent=rememberedFolder.name;
    el('connectTeam').textContent='Change folder';
    el('restoreTeam').hidden=false;
    if(await rememberedFolder.queryPermission({mode:'readwrite'})==='granted'){
      await openTeamFolder(rememberedFolder);
    }
  })();
})();
