// The team register is append-only. A later edit supersedes exactly the revisions it saw.
const attendanceChecks=(()=>{
  const personKey=name=>String(name||'').trim().normalize('NFC').toLowerCase();
  async function optionalDirectory(open){
    try{return await open()}catch(error){if(error.name==='NotFoundError')return null;throw error}
  }
  async function events(store,group){
    const directory=store&&await optionalDirectory(()=>store.getDirectoryHandle(group)),rows=[];
    if(directory)for await(const [name,handle] of directory.entries()){
      if(handle.kind!=='file'||!/^[a-f0-9-]{36}\.json$/.test(name))continue;
      const content=await (await handle.getFile()).text();
      if(!content)continue;
      const row=JSON.parse(content);
      if(row.version!==1||name!==row.id+'.json')throw Error('Invalid register entry');
      rows.push(row);
    }
    return rows;
  }
  async function load(root,months){
    const store=await optionalDirectory(()=>controlFolders.group(root,'CS-Team-attendance'));
    const files=new Map(),people=new Set(),dates={},embedded={};
    for(const dir of [root,await controlFolders.config(root),store].filter(Boolean)){
      for await(const [name,file] of dir.entries())if(file.kind==='file')files.set(name.toLowerCase(),file);
    }
    const roster=files.get('cs-manager-team.json');
    if(roster){
      const bundle=JSON.parse((await (await roster.getFile()).text()).replace(/^\uFEFF/,''));
      if(bundle.format!=='cs-manager-team-v1')throw Error('Invalid team roster');
      for(const row of bundle.people)people.add(personKey(row.person));
      Object.assign(embedded,teamWorkingCalendar(bundle.calendar).dates);
    }
    for(const entry of await events(store,'members'))for(const row of entry.rows)people.add(personKey(row.person));
    for(const year of new Set(months.map(m=>m.slice(0,4)))){
      for(const entry of await events(store,'calendar-'+year))for(const [date,h] of Object.entries(entry.dates)){
        if(date in dates&&dates[date]!==h)throw Error('Conflicting calendar hours');
        dates[date]=h;
      }
      const handle=files.get('working_hours_'+year+'.xlsx');
      if(handle&&(store||roster)){
        const book=await workbook(await handle.getFile());
        const sheet=book.sheets.find(s=>['working hours','calendar'].includes(s.name.toLowerCase()));
        if(!sheet)throw Error('Missing calendar sheet');
        const calendar=await loadEPCalendar(book,sheet.name);
        if(calendar.errors.length||!Object.keys(calendar.dates).every(d=>d.startsWith(year+'-')))throw Error('Invalid calendar');
        Object.assign(dates,calendar.dates);
      }
    }
    Object.assign(dates,embedded);
    const revisions=new Map();
    for(const month of months){
      const records=await events(store,'absences-'+month);
      const replaced=new Set(records.flatMap(r=>r.parents||[]));
      for(const r of records)if(!replaced.has(r.id)){
        const key=JSON.stringify([personKey(r.person),r.date]);
        if(r.key!==key||!r.date.startsWith(month+'-'))throw Error('Invalid absence');
        people.add(personKey(r.person));
        if(!revisions.has(key))revisions.set(key,[]);
        revisions.get(key).push(r.absence);
      }
    }
    return {people,dates,revisions};
  }
  function reconcile(person,month,items,register){
    const tracked=register?.people.has(person),issues=[],problemDates=[],actual=new Map();
    let expectedTotal=0,actualTotal=0,complete=true;
    for(const f of items)for(const r of f.calendarRows){
      if(!actual.has(r.date))actual.set(r.date,{hours:0,tasks:[]});
      const day=actual.get(r.date);
      day.hours+=[r.os,r.ns,r.extra].every(v=>Number.isFinite(v)&&v>=0)&&!r.extraInvalid?r.os+r.ns+r.extra:NaN;
      if(r.taskCell)day.tasks.push(r.taskCell);
    }
    for(const {date,hours} of calendarMonth(items[0].calendar,month).days){
      const weekday=new Date(date+'T00:00:00Z').getUTCDay();
      const closed=weekday===0||weekday===6||hours===0||items.some(f=>f.holidaysConfigured&&f.holidays?.includes(date));
      const scheduled=closed?0:register?.dates[date]??hours;
      const entries=register?.revisions.get(JSON.stringify([person,date]))||[];
      const a=entries[0],day=actual.get(date)||{hours:0,tasks:[]},details=[];
      const valid=[0,4.25,5,8.5].includes(scheduled)&&entries.length<=1&&(!a||['full','half'].includes(a.type)||(a.type==='hours'&&Number.isFinite(a.hours)&&a.hours>0));
      if(!valid){if(tracked){details.push('calendario o assenza da verificare');complete=false}}
      else{
        const expected=a?.type==='full'?0:a?.type==='half'?scheduled/2:Math.max(0,scheduled-(a?.hours||0));
        expectedTotal+=expected;actualTotal+=day.hours;
        if((tracked||expected===0)&&!(Math.abs(day.hours-expected)<0.001))details.push('attese '+expected+' h, dichiarate '+(Number.isFinite(day.hours)?day.hours:'?')+' h');
        if(scheduled>0&&expected===0&&day.tasks.length)details.push('task in giorno di assenza personale ('+day.tasks.join(', ')+')');
      }
      if(details.length){issues.push(date+' · '+details.join(', '));problemDates.push(date)}
    }
    if(!tracked&&!issues.length)return null;
    if(tracked&&complete&&items.every(f=>Number.isFinite(f.reportedTotal))){
      const reported=items.reduce((sum,f)=>sum+f.reportedTotal,0);
      if(Math.abs(reported-expectedTotal)>=0.001)issues.push('Totale nel timesheet · attese '+expectedTotal+' h, dichiarate '+reported+' h');
    }
    const ok=!issues.length;
    if(tracked)issues.unshift('Totale mensile · attese '+(complete?expectedTotal:'?')+' h, dichiarate '+(Number.isFinite(actualTotal)&&complete?actualTotal:'?')+' h');
    return {ok,detail:issues.join('; '),dates:problemDates};
  }
  async function apply(root,results,inputs,exclusions){
    const groups=new Map(),months=new Set();
    results.forEach((r,i)=>{
      const f=inputs[i]?.parsed?.facts;
      if(!f?.calendarRows||!r.person||exclusions[r.controlPath]?.active)return;
      const person=personKey(r.person),key=JSON.stringify([person,f.actualMonth]);
      if(!groups.has(key))groups.set(key,{person,month:f.actualMonth,items:[]});
      groups.get(key).items.push(f);months.add(f.actualMonth);
    });
    let register=null,failed=false;
    try{if(root&&groups.size)register=await load(root,[...months])}catch{failed=true}
    for(const {person,month,items} of groups.values()){
      const check=failed?{ok:false,unavailable:true,detail:'Registro presenze non leggibile. Verificare la cartella condivisa.',dates:[]}:reconcile(person,month,items,register);
      if(check)for(const f of items)f.attendanceCheck=check;
    }
  }
  return {apply,reconcile};
})();
