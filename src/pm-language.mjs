const phrases=[
  ["Attendance calendar","Calendario presenze","Calendrier des présences"],
  ["Attendance calendar discrepancy","Anomalia calendario presenze","Écart avec le calendrier des présences"],
  ["Monthly total","Totale mensile","Total mensuel"],
  ["Timesheet total","Totale nel timesheet","Total de la feuille de temps"],
  ["Check calendar or absence","calendario o assenza da verificare","vérifier le calendrier ou l’absence"],
  ["Cannot read attendance records. Check the shared folder.","Registro presenze non leggibile. Verificare la cartella condivisa.","Registre des présences illisible. Vérifiez le dossier partagé."],
["Language", "Lingua", "Langue"],
  ["PM timesheet review", "Revisione timesheet PM", "Révision des feuilles de temps PM"],
  ["Team attendance and timesheets →", "Presenze e timesheet del team →", "Présences et feuilles de temps de l’équipe →"],
  ["Open shared folder", "Apri cartella condivisa", "Ouvrir le dossier partagé"],
  ["Refresh", "Aggiorna", "Actualiser"],
  ["Open the shared timesheet folder to see the checks published by your manager.", "Apri la cartella condivisa dei timesheet per vedere i controlli pubblicati dal responsabile.", "Ouvrez le dossier partagé des feuilles de temps pour consulter les contrôles publiés par votre responsable."],
  ["Review month", "Mese da verificare", "Mois à vérifier"],
  ["Filter by PM", "Filtra per PM", "Filtrer par PM"],
  ["All PMs", "Tutti i PM", "Tous les PM"],
  ["Unknown", "Sconosciuto", "Inconnu"],
  ["Review", "Verifica", "Examiner"],
  ["Timesheet checks", "Controlli del timesheet", "Contrôles de la feuille de temps"],
  ["Show automatic issues only", "Mostra solo le anomalie automatiche", "Afficher uniquement les anomalies automatiques"],
  ["Reviewed by", "Verificato da", "Vérifié par"],
  ["Save decision", "Salva decisione", "Enregistrer la décision"],
  ["Monthly calendar", "Calendario mensile", "Calendrier mensuel"],
  ["Timesheet preview", "Anteprima timesheet", "Aperçu de la feuille de temps"],
  ["Worksheet", "Foglio di lavoro", "Feuille de calcul"],
  ["Previous rows", "Righe precedenti", "Lignes précédentes"],
  ["Next rows", "Righe successive", "Lignes suivantes"],
  ["Automatic", "Automatico", "Automatique"],
  ["Passed", "Superato", "Réussi"],
  ["Needs review", "Da verificare", "À vérifier"],
  ["Review outcome", "Esito verifica", "Résultat du contrôle"],
  ["Comment", "Commento", "Commentaire"],
  ["Accepted with comment", "Accettato con commento", "Accepté avec commentaire"],
  ["Rejected", "Rifiutato", "Rejeté"],
  ["pending", "in attesa", "en attente"],
  ["validated", "validato", "validé"],
  ["stale", "da aggiornare", "à actualiser"],
  ["review", "da verificare", "à vérifier"],
  ["conflict", "conflitto", "conflit"],
  ["rejected", "rifiutato", "rejeté"],
  ["Decision saved", "Decisione salvata", "Décision enregistrée"],
  ["Conflicting reviews require a manager decision.", "Le revisioni sono in conflitto. Serve una decisione del responsabile.", "Les révisions sont contradictoires. Une décision du responsable est nécessaire."],
  ["Source correction or re-analysis required.", "Correggi il file originale o ripeti l’analisi.", "Corrigez le fichier source ou relancez l’analyse."],
  ["Enter your name.", "Inserisci il tuo nome.", "Saisissez votre nom."],
  ["Open this page in Edge or Chrome to select a shared folder.", "Apri questa pagina in Edge o Chrome per selezionare la cartella condivisa.", "Ouvrez cette page dans Edge ou Chrome pour sélectionner le dossier partagé."],
  ["Select the annual timesheet folder that contains PM-Review.", "Seleziona la cartella annuale dei timesheet che contiene PM-Review.", "Sélectionnez le dossier annuel des feuilles de temps contenant PM-Review."],
  ["PM-Review/checks.json is missing. Ask your manager to publish checks for this folder, then refresh.", "Manca PM-Review/checks.json. Chiedi al responsabile di pubblicare i controlli per questa cartella, poi aggiorna.", "PM-Review/checks.json est introuvable. Demandez au responsable de publier les contrôles pour ce dossier, puis actualisez."],
  ["Unsupported review package.", "Formato dei controlli non supportato.", "Format de contrôles non pris en charge."],
  ["Timesheet changed. Ask the manager to analyse and publish it again.", "Il timesheet è cambiato. Chiedi al responsabile di ripetere l’analisi e la pubblicazione.", "La feuille de temps a changé. Demandez au responsable de relancer l’analyse et la publication."],
  ["Reading worksheet…", "Lettura del foglio…", "Lecture de la feuille…"],
  ["Reading daily hours from the verified timesheet…", "Lettura delle ore giornaliere dal timesheet verificato…", "Lecture des heures journalières de la feuille vérifiée…"],
  ["Could not read the calendar from this worksheet.", "Impossibile leggere il calendario da questo foglio.", "Impossible de lire le calendrier dans cette feuille."],
  ["The timesheet period or daily hour columns could not be identified. Review the worksheet below.", "Periodo o colonne delle ore non riconosciuti. Verifica il foglio in anteprima.", "Période ou colonnes des heures non reconnues. Vérifiez la feuille dans l’aperçu."],
  ["Worksheet hours", "Ore del foglio", "Heures de la feuille"],
  ["Within limit", "Entro il limite", "Limite respectée"],
  ["Below limit", "Sotto il limite", "Sous la limite"],
  ["Missing date", "Data mancante", "Date manquante"],
  ["Day off", "Giorno non lavorativo", "Jour non travaillé"],
  ["Empty hours", "Ore non compilate", "Heures non renseignées"],
  ["Unverified", "Non verificabile", "Non vérifiable"],
  ["Additional", "Ore aggiuntive", "Heures supplémentaires"],
  ["EP limit", "Limite PE", "Limite PE"],
  ["Mon", "Lun", "Lun"],
  ["Tue", "Mar", "Mar"],
  ["Wed", "Mer", "Mer"],
  ["Thu", "Gio", "Jeu"],
  ["Fri", "Ven", "Ven"],
  ["Sat", "Sab", "Sam"],
  ["Sun", "Dom", "Dim"],
  ["EP Calendar", "Calendario EP", "Calendrier PE"],
  ["Person", "Persona", "Personne"],
  ["NS hours", "Ore NS", "Heures NS"],
  ["Month", "Mese", "Mois"],
  ["None", "Nessuna", "Aucune"],
  ["File", "File", "Fichier"],
  ["The sheet contains no saved values.", "Il foglio non contiene valori salvati.", "La feuille ne contient aucune valeur enregistrée."],
  ["Preview limited to the first 60 columns.", "Anteprima limitata alle prime 60 colonne.", "Aperçu limité aux 60 premières colonnes."],
  ["Anomalous", "Anomalo", "Anomalie"],
  ["Correct PO", "PO corretto", "PO correct"],
  ["Correct CS", "CS corretto", "CS correct"],
  ["Correct NS and OS hours", "Ore NS e OS corrette", "Heures NS et OS correctes"],
  ["Correct total", "Somma totale corretta", "Total correct"],
  ["No weekend hours", "Nessuna ora nel weekend", "Aucune heure le week-end"],
  ["Correct month", "Mese corretto", "Mois correct"],
  ["No formula errors", "Nessun errore nelle formule", "Aucune erreur de formule"],
  ["No hour anomalies", "Nessuna anomalia nelle ore", "Aucune anomalie d’heures"],
  ["No possible duplicate", "Nessun possibile duplicato", "Aucun doublon possible"],
  ["Scroll horizontally to see all columns; ◇ marks a formula with no saved value.", "Scorri orizzontalmente per vedere tutte le colonne; ◇ indica una formula senza valore salvato.", "Faites défiler horizontalement pour voir toutes les colonnes ; ◇ indique une formule sans valeur enregistrée."],
  ["No value saved for this formula.", "Nessun valore salvato per questa formula.", "Aucune valeur enregistrée pour cette formule."],
  ["formula value unavailable", "valore formula non disponibile", "valeur de formule non disponible"],
  ["Person associated with contract", "Persona associata al contratto", "Personne associée au contrat"],
  ["One matching person, PO and CS association found.", "Una sola associazione persona, PO e CS trovata.", "Une seule association personne, PO et CS trouvée."],
  ["No matching person, PO and CS association found in the roster.", "Nessuna associazione persona, PO e CS trovata nell’anagrafica.", "Aucune association personne, PO et CS trouvée dans le référentiel."],
  ["Multiple person, PO and CS associations found: check for duplicates.", "Più associazioni persona, PO e CS trovate: verifica i duplicati.", "Plusieurs associations personne, PO et CS trouvées : vérifiez les doublons."],
  ["Person, PO and CS association could not be verified.", "Associazione persona, PO e CS non verificabile.", "Association personne, PO et CS impossible à vérifier."],
  ["Validation check", "Controllo", "Contrôle"],
  ["Preview", "Anteprima", "Aperçu"],
  ["Error", "Error", "Erreur"],
  ["8.5 h", "8,5 h", "8,5 h"],
  ["read error", "errore di lettura", "erreur de lecture"],
  ["EP Calendar — daily limits", "EP Calendar — limiti giornalieri", "Calendrier du PE — limites journalières"],
  ["EP Calendar — monthly limit", "EP Calendar — limite mensile", "Calendrier du PE — limite mensuelle"],
  ["The PO could not be verified or does not match.", "PO non verificato o non corrispondente.", "PO non vérifié ou non concordant."],
  ["The PO exists in the contracts workbook.", "PO presente nei contratti.", "PO présent dans les contrats."],
  ["The CS is linked to the PO.", "CS associato al PO.", "CS associé au PO."],
  ["The CS could not be verified or is not linked to the PO.", "CS non verificato o non associato al PO.", "CS non vérifié ou non associé au PO."],
  ["Daily hours are missing or the OS/NS headers are unrecognized.", "Ore giornaliere mancanti o intestazioni OS/NS non riconosciute.", "Heures journalières manquantes ou en-têtes OS/NS non reconnus."],
  ["Daily hours are numeric and nonnegative.", "Ore giornaliere numeriche e non negative.", "Les heures journalières sont numériques et non négatives."],
  ["Reported totals are missing or the hours could not be verified.", "Totali riportati non disponibili o ore non verificabili.", "Totaux déclarés indisponibles ou heures non vérifiables."],
  ["No weekend hours.", "Nessuna ora nel weekend.", "Aucune heure le week-end."],
  ["The month is missing or differs from the expected month.", "Mese mancante o diverso da quello atteso.", "Mois manquant ou différent du mois attendu."],
  ["Month verified.", "Mese verificato.", "Mois vérifié."],
  ["No errors in saved formula results. Excel formulas were not recalculated.", "Nessun errore nei valori formula salvati; Excel non è stato ricalcolato.", "Aucune erreur dans les résultats de formule enregistrés. Excel n’a pas été recalculé."],
  ["Formula check unavailable.", "Verifica formule non disponibile.", "Vérification des formules indisponible."],
  ["Hour anomaly check unavailable.", "Controllo anomalie non disponibile.", "Contrôle des anomalies indisponible."],
  ["No anomalies found.", "Nessuna anomalia rilevata.", "Aucune anomalie détectée."],
  ["No potential duplicate found.", "Nessun possibile duplicato rilevato.", "Aucun doublon potentiel détecté."],
  ["Potential duplicate within this analysis.", "Possibile duplicato nello stesso controllo.", "Doublon potentiel dans le même contrôle."],
  ["Duplicate check unavailable.", "Verifica duplicati non disponibile.", "Recherche de doublons indisponible."],
  ["Daily limits met.", "Limiti giornalieri rispettati.", "Limites journalières respectées."],
  ["Hours could not be verified.", "Ore non verificabili.", "Heures non vérifiables."],
  ["The EP Calendar is incomplete or invalid.", "Calendario EP incompleto o non valido.", "Calendrier du PE incomplet ou invalide."],
  ["Invalid Excel archive", "Archivio Excel non valido", "Archive Excel invalide"],
  ["Invalid ZIP index", "Indice ZIP non valido", "Index ZIP invalide"],
  ["Invalid Excel XML", "XML Excel non valido", "XML Excel invalide"],
  ["Unsupported ZIP compression", "Compressione ZIP non supportata", "Compression ZIP non prise en charge"],
  ["Unsupported browser. Use a recent version of Edge or Chrome.", "Browser non supportato: usa una versione recente di Edge o Chrome", "Navigateur non pris en charge. Utilisez une version récente d’Edge ou de Chrome."],
  ["Excel compression is unsupported. Update Edge or Chrome.", "Compressione Excel non supportata dal browser: aggiorna Edge o Chrome", "Compression Excel non prise en charge. Mettez à jour Edge ou Chrome."],
  ["Negative NS hours", "NS negativo", "NS négatif"],
  ["Negative OS hours", "OS negativo", "OS négatif"],
  ["Non-numeric NS hours", "NS non numerico", "NS non numérique"],
  ["Non-numeric OS hours", "OS non numerico", "OS non numérique"],
  ["non-numeric additional hours", "ore aggiuntive non numeriche", "heures supplémentaires non numériques"],
  ["invalid date", "data non valida", "date invalide"],
  ["more than 8.5 hours", "oltre 8,5 ore", "plus de 8,5 heures"],
  ["unusual daily total", "totale giornaliero insolito", "total journalier inhabituel"],
  ["Task description", "Descrizione delle attività", "Description des tâches"],
  ["Missing description in cells", "Descrizione mancante nelle celle", "Description manquante dans les cellules"],
  ["Task column not recognized or could not be checked.", "Colonna delle attività non riconosciuta o non verificabile.", "Colonne des tâches non reconnue ou invérifiable."],
  ["Rows with recorded hours have a task description.", "Le righe con ore dichiarate hanno una descrizione.", "Les lignes avec des heures déclarées comportent une description."],
  ["Preview unavailable:", "Anteprima non disponibile:", "Aperçu indisponible :"],
  ["Missing Excel part:", "Parte Excel mancante:", "Élément Excel manquant :"],
  ["Check the values:", "Verifica i valori:", "Vérifiez les valeurs :"],
  ["Weekend hours:", "Ore nel weekend:", "Heures le week-end :"],
  ["Formula errors or missing results:", "Errori o valori formula mancanti:", "Erreurs ou résultats de formule manquants :"]];

phrases.push(
  ['Weekend hours','ore nel fine settimana','heures le week-end'],
  ['Non-numeric hours','ore non numeriche','heures non numériques'],
  ['Negative hours','ore negative','heures négatives'],
  ['On-site and near-site on the same day','ore OS e NS nello stesso giorno','heures sur site et près du site le même jour'],
  ['Short Friday exceeds 5 hours','short Friday oltre 5 ore','vendredi court au-delà de 5 heures'],
  ['Hours on a configured holiday','ore in festività configurata','heures un jour férié configuré'],
  ['Invalid PM revision','Revisione PM non valida','Révision PM invalide'],
  ['Conflicting revision ID','Identificativo revisione in conflitto','Identifiant de révision en conflit'],
  ['Invalid revision history','Cronologia revisioni non valida','Historique de révision invalide'],
  ['Invalid Excel archive','Archivio Excel non valido','Archive Excel invalide'],
  ['Invalid ZIP index','Indice ZIP non valido','Index ZIP invalide'],
  ['Unsupported ZIP compression','Compressione ZIP non supportata','Compression ZIP non prise en charge'],
  ['Unsupported browser','Browser non supportato','Navigateur non pris en charge'],
  ['Invalid Excel XML','XML Excel non valido','XML Excel invalide'],
  ['Preview limited to the first 60 columns.','Anteprima limitata alle prime 60 colonne.','Aperçu limité aux 60 premières colonnes.'],
  ['Reading worksheet…','Lettura del foglio…','Lecture de la feuille…'],
  ['The worksheet contains no saved values.','Il foglio non contiene valori salvati.','La feuille ne contient aucune valeur enregistrée.']
)
const lookup=new Map()
for(const phrase of phrases)for(const source of [phrase[0],phrase[1]])lookup.set(source,phrase)
const patterns=[
  [/^attese ([\d.?]+) h, dichiarate ([\d.?]+) h$/, 'expected $1 h, declared $2 h','attese $1 h, dichiarate $2 h','attendues $1 h, déclarées $2 h'],
  [/^task in giorno di assenza personale (\(.+\))$/, 'task during personal leave $1','task in giorno di assenza personale $1','tâche pendant une absence personnelle $1'],
  [/^task in giorno di assenza o chiusura (\(.+\))$/, 'task on a day off $1','task in giorno di assenza o chiusura $1','tâche pendant une absence ou fermeture $1'],

  [/^Giorno (\d+) duplicato nel timesheet\.$/, 'Day $1 is duplicated in the timesheet.','$&','Jour $1 en double dans la feuille de temps.'],
  [/^Giorno (\d+): ore aggiuntive nelle celle (.+) fuori dalla classificazione OS\/NS ordinaria: verificare manualmente\.$/, 'Day $1: additional hours outside the standard OS/NS categories in cells $2. Review manually.','$&','Jour $1 : heures supplémentaires hors classification OS/NS dans les cellules $2. Vérifiez manuellement.'],
  [/^Giorni del mese mancanti o non riconosciuti: (\d+) di (\d+)\.$/, 'Days missing or unrecognized: $1 of $2.','$&','Jours du mois manquants ou non reconnus : $1 sur $2.'],

  [/^(\d+) timesheets$/, '$1 timesheets','$1 timesheet','$1 feuilles de temps'],
  [/^(\d+) passed$/, '$1 passed','$1 superati','$1 réussis'],
  [/^(\d+) to review$/, '$1 to review','$1 da verificare','$1 à vérifier'],
  [/^Righe (\d+)–(\d+) di (\d+)$/, 'Rows $1–$2 of $3','Righe $1–$2 di $3','Lignes $1–$2 sur $3'],
  [/^Massimo (.+) h; dichiarate (.+) h; riportate (.+) h\.$/, 'Maximum $1 h; declared $2 h; reported $3 h.','Massimo $1 h; dichiarate $2 h; riportate $3 h.','Maximum $1 h ; déclarées $2 h ; indiquées $3 h.'],
  [/^Calcolato NS (.+), OS (.+), totale (.+); riportato NS (.+), OS (.+), totale ([\d.,-]+)(?: \(ricostruito dalle colonne\))?\.$/, 'Calculated NS $1, OS $2, total $3; reported NS $4, OS $5, total $6.','Calcolato NS $1, OS $2, totale $3; riportato NS $4, OS $5, totale $6.','Calculé NS $1, OS $2, total $3 ; indiqué NS $4, OS $5, total $6.'],
  [/^No PM-Review folder found in (.+)\. Choose the annual timesheet folder or ask your manager to publish checks\.$/, '$&','Cartella PM-Review assente in $1. Seleziona la cartella annuale o chiedi al responsabile di pubblicare i controlli.','Dossier PM-Review introuvable dans $1. Sélectionnez le dossier annuel ou demandez au responsable de publier les contrôles.'],
  [/^Timesheet not found: (.+)\. Check the path with your manager\. If the file moved, analyse again and publish updated checks\.$/, '$&','Timesheet non trovato: $1. Verifica il percorso con il responsabile. Se il file è stato spostato, ripeti l’analisi e pubblica i controlli aggiornati.','Feuille introuvable : $1. Vérifiez le chemin avec le responsable. Si le fichier a été déplacé, relancez l’analyse et publiez les contrôles.'],
  [/^Invalid decision file: (.+)$/, '$&','File di decisione non valido: $1','Fichier de décision invalide : $1'],
  [/^Parte Excel mancante: (.+)$/, 'Missing Excel part: $1','$&','Élément Excel manquant : $1'],
  [/^(.+): valore formula non disponibile$/, '$1: saved formula value unavailable','$&','$1 : valeur de formule indisponible']
]
function translate(value,lang){
  const column={en:0,it:1,fr:2}[lang]
  const phrase=lookup.get(value)
  if(phrase)return phrase[column]
  for(const [pattern,...choices] of patterns)if(pattern.test(value))return value.replace(pattern,choices[column])
  const day=value.match(/^Giorno (\d+): (.+)$/)
  if(day)return ['Day ','Giorno ','Jour '][column]+day[1]+': '+day[2].split(', ').map(s=>translate(s,lang)).join(', ')
  for(const separator of [' · ','; '])if(value.includes(separator))return value.split(separator).map(s=>translate(s,lang)).join(separator)
  for(const prefix of ['Additional','EP limit','Comment —','Enter a comment for','Anteprima non disponibile:']){
    if(value.startsWith(prefix+' ')){
      const labels={'Comment —':['Comment —','Commento —','Commentaire —'],'Enter a comment for':['Enter a comment for','Inserisci un commento per','Saisissez un commentaire pour'],'Anteprima non disponibile:':['Preview unavailable:','Anteprima non disponibile:','Aperçu indisponible :']}
      return (labels[prefix]||lookup.get(prefix))[column]+' '+translate(value.slice(prefix.length+1),lang)
    }
  }
  const split=value.indexOf(': ')
  if(split!==-1){
    const key=value.slice(0,split),words=lookup.get(key+':')||lookup.get(key)
    if(words)return words[column].replace(/\s*:$/,'')+': '+translate(value.slice(split+2),lang)
  }
  return value
}

export function enablePMLanguages(main,picker){
  let lang='en'
  try{const saved=localStorage.getItem('ts-checker-language');if(['it','fr','en'].includes(saved))lang=saved}catch{}
  const originals=new WeakMap()
  // Keep the original label on its DOM node. Updating labels in place preserves
  // unsaved form values, focus, worksheet navigation and calendar selection.
  function localize(root){
    if(root.nodeType===Node.TEXT_NODE){
      const parent=root.parentElement
      if(!parent||parent.closest('#heading,#source,#previewGrid,#previewSheet,#pmLanguage option,#filter option:not([value=""]),#month option:not([value="Unknown"])')||parent.id==='history'||parent.parentElement?.id==='history'||parent.classList.contains('line'))return
      const source=originals.get(root)??root.data
      if(!source.trim())return
      originals.set(root,source)
      const displayed=source.replace(/\S(?:[\s\S]*\S)?/,text=>translate(text,lang))
      if(root.data!==displayed)root.data=displayed
      return
    }
    if(root.nodeType!==Node.ELEMENT_NODE)return
    for(const attr of ['aria-label','placeholder','title']){
      if(!root.hasAttribute(attr))continue
      const attrs=originals.get(root)||{}
      const source=attrs[attr]??root.getAttribute(attr);attrs[attr]=source;originals.set(root,attrs)
      root.setAttribute(attr,translate(source,lang))
    }
    if(root.matches('#previewGrid')){for(const cell of root.querySelectorAll('[title]'))localize(cell);return}
    for(const child of root.childNodes)localize(child)
  }
  function apply(){picker.value=lang;document.documentElement.lang=lang;document.title=translate('PM timesheet review',lang)+' · CS-Manager';localize(main)}
  apply()
  new MutationObserver(records=>{for(const record of records)for(const child of record.addedNodes)localize(child)}).observe(main,{childList:true,subtree:true})
  picker.onchange=()=>{lang=picker.value;try{localStorage.setItem('ts-checker-language',lang)}catch{}apply()}
}
