(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};

var EMPTY=function(){return {type:'ООО',name:'',inn:'',kpp:'',ifns:'',sign:'',model:'',zav:'',rnm:'',fn:'',addr:'',fmt:'1.1',d_calc:'',sum:'',d_corr:'',fp:'',fd:'',d_fix:'',pred:'',desc:'',reg:false}};
var S={q1:'A',q2:'1.1',q3:'self',tab:'do',step:0,reason:1,chk:1,f:EMPTY(),at:{a1:true,a2:true,a3:false,a4:false},seen:{0:true}};

var R=[
 {id:1,g:'A',t:'Расчёт проведён без ККТ',s:'Чек не пробит, деньги получены'},
 {id:2,g:'B',t:'Неверная сумма в чеке',s:'Пробит чек, но сумма указана неверно'},
 {id:3,g:'B',t:'Неверный признак расчёта или оплаты',s:'Например, приход вместо возврата, не тот способ оплаты'},
 {id:4,g:'B',t:'Неверная ставка НДС или система налогообложения',s:'Реквизиты налога в чеке не совпадают с учётом'},
 {id:5,g:'C',t:'Чек не передан оператору фискальных данных',s:'Данные расчёта не дошли до ОФД и налоговой'},
 {id:6,g:'',t:'ККТ применялась с нарушением требований',s:'Регистрация, перерегистрация, замена ФН и подобное'},
 {id:7,g:'',t:'Инспекция уже запросила пояснения или выдала предписание',s:'Это уже не добровольное заявление'},
 {id:8,g:'',t:'Другое',s:'Опишите нарушение своими словами'}];
var DEF={A:1,B:2,C:5};
var STEPS=['Организация','ККТ','Причина','Расчёт','Заявление'];
var TABS=[['do','Что сделать'],['onec','Как в 1С'],['law','Основание'],['fns','Обращение в ФНС']];

var L={
 koap:'https://www.consultant.ru/document/cons_doc_LAW_34661/3824bbacc6e85f19f12895b0ee20f3bbae92f439/',
 koapNews:'https://www.consultant.ru/law/hotdocs/63666.html',
 msk:'https://www.nalog.gov.ru/rn77/news/smi/7623863/',
 l24899:'https://www.nalog.gov.ru/html/sites/www.rn26.nalog.ru/normativn/FNS24899.docx',
 prim:'https://www.nalog.gov.ru/rn25/ifns/r25_14/info/16128413/',
 bur:'https://www.nalog.gov.ru/rn03/news/activities_fts/12899396/',
 l74:'https://www.nalog.gov.ru/html/sites/www.rn74.nalog.ru/doc74/ed42015240.pdf',
 ffd:'https://www.nalog.gov.ru/rn77/news/activities_fts/16669519/',
 ffd2:'https://www.nalog.gov.ru/rn28/news/activities_fts/15371795/',
 buh:'https://buh.ru/articles/edinyy-format-fiskalnykh-dokumentov-s-2027-goda-chto-pomenyaetsya-i-komu-pridetsya-menyat-kassu.html'
};

function tg(t){return '<span class="tg">'+t+'</span>'}
function ffdNote(){
 if(S.q2==='1.2')return '';
 return '<div class="bx w"><b>Формат ФД '+S.q2+' отменяется. </b>По сообщению ФНС, с 1 сентября 2027 года форматы 1.05 и 1.1 исключаются из оборота, а с 1 марта 2027 года действуют новые реквизиты чека и чек коррекции приводится к единому стандарту с обычным чеком. Планируйте переход кассы на 1.2. '+tg('ФНС')+' <a href="'+L.ffd+'" target="_blank" rel="noopener">Источник</a></div>';
}

function scen(){
 var q1=S.q1,old=S.q2==='1.05';
 if(S.q3==='fns')return {
  head:'Налоговый орган уже знает о нарушении',
  chain:['Предписание или запрос','Чек коррекции «По предписанию»','Пояснения инспекции'],
  steps:[['Взять текст предписания или запроса, проверить срок ответа','помощник'],
   ['В 1С сформировать чек коррекции: тип «По предписанию», указать номер предписания','1С'],
   ['На запрос инспекции ответить письменно: вкладка «Обращение в ФНС» подготовит текст пояснений','ФНС'],
   ['Заявление по примечанию к ст. 14.5 здесь не подходит: освобождение рассчитано на случай, когда инспекция не располагала сведениями','КоАП']],
  acc:'Сверить сумму чека коррекции с корректировкой в учёте и приложить к ответу справку бухгалтера.',
  warn:'Условие освобождения не выполняется, если инспекция уже располагала сведениями. Решение по ответственности принимать вместе с юристом.'};
 if(q1==='A')return {
  head:'Расчёт без ККТ: чек коррекции на каждую операцию и заявление',
  chain:['Служебная записка','Чек коррекции «Неприменение ККТ»','ОФД и ФНС','Заявление по ст. 14.5'],
  steps:[['Составить служебную записку или акт: дата, время, причина, сумма','практика'],
   ['Открыть смену и пробить кассовый чек коррекции: вид «Неприменение ККТ», тип «Самостоятельно»','1С'],
   ['Формировать чек коррекции по каждой операции. Один чек на общую сумму ФНС допускает только при массовом техническом сбое ККТ','ФНС'],
   ['Сообщить в налоговый орган подробную информацию о корректировке, включая реквизиты чеков коррекции. По рекомендации ФНС это делают в течение 3 рабочих дней со дня формирования чека','ФНС']],
  acc:'Проверить, что выручка попала в учёт и в кассовые отчёты. Если нет, отразить; сверить итог смены с остатком в кассе.',
  warn:'Тег 1234 и суммы штрафов в инструмент не вшиты: нужна сверка с актуальными актами.'};
 if(q1==='B'&&old)return {
  head:'Ошибка в чеке при ФФД 1.05: два обычных чека, не чек коррекции',
  chain:['Чек 1: возврат прихода','Чек 2: новый приход','Заявление по ст. 14.5'],
  steps:[['Пробить чек «возврат прихода» на сумму и признаки ошибочного чека','ФНС'],
   ['Пробить новый чек «приход» с верными данными','ФНС'],
   ['Сообщить в налоговый орган о нарушении через кабинет ККТ: чек коррекции здесь не формируется','ФНС'],
   ['Если формат ФД кассы станет 1.1 или 1.2, исправление идёт двумя чеками коррекции','ФНС']],
  acc:'Сверить: возврат и новый приход не должны исказить выручку за период и НДС в учёте.',
  warn:'Региональный материал о возвратном чеке при покупателе на месте не сверен с первоисточником.'};
 if(q1==='B')return {
  head:'Ошибка в чеке при ФФД 1.1 и 1.2: два чека коррекции',
  chain:['Чек коррекции 1: возврат прихода','Чек коррекции 2: приход','Заявление по ст. 14.5'],
  steps:[['Первым чеком коррекции вернуть приход по ошибочному чеку: вид «Исправление ошибки»','ФНС'],
   ['Вторым чеком коррекции провести правильный приход','ФНС'],
   ['Подать заявление о нарушении: ФНС советует заявлять и при чеке коррекции','ФНС'],
   ['Если ошибка допущена уже в чеке коррекции, порядок исправления брать из FAQ ФНС','ФНС']],
  acc:'Сверить итоговую выручку по чекам с учётом; исправление не должно задвоить продажу.',
  warn:'Порядок «ошибка в чеке коррекции» не сверен с FAQ ФНС.'};
 return {
  head:'Чек не ушёл в ОФД и налоговую: сначала выяснить причину',
  chain:['Проверка ФН и связи с ОФД','Чек коррекции, если данные не уйдут','Заявление по ст. 14.5'],
  steps:[['Проверить в кассе очередь непереданных документов и связь с ОФД','помощник'],
   ['Если документы не передаются, сформировать чек коррекции по расчёту','ФНС'],
   ['Заявить в налоговый орган о нарушении','ФНС']],
  acc:'Сверить реестр чеков 1С с данными ОФД за период и закрыть расхождения до сдачи отчётности.',
  warn:'Шаги проверки очереди ФН составлены помощником и в актах напрямую не указаны.'};
}

function fields(){
 var b=S.q1==='B',fns=S.q3==='fns',rows=[];
 rows.push(['Организация, касса ККМ','ваша организация, смена открыта','ok']);
 rows.push(['Вид коррекции',fns?'по ситуации':(S.q1==='A'?'Неприменение ККТ':(S.q1==='B'?'Исправление ошибки':'по результату проверки')),S.q1==='C'&&!fns?'ch':'ok']);
 rows.push(['Тип коррекции',fns?'По предписанию':'Самостоятельно','ok']);
 if(fns)rows.push(['Номер предписания','из текста предписания','ok']);
 rows.push(['Дата корректируемого расчёта',b?'дата ошибочного чека':'дата расчёта','ok']);
 rows.push(['Основание, описание',b?'ошибка в чеке: что неверно':'служебная записка N … от …','ok']);
 rows.push(['Признак расчёта',b?(S.chk===1?'Возврат прихода':'Приход'):'Приход','ch']);
 rows.push(['Сумма и способ оплаты',b?'как в ошибочном чеке':'по каждому расчёту отдельно','ch']);
 return rows;
}

function railH(){
 var o=function(k,v,l){return '<button class="opt'+(S[k]===v?' on':'')+'" aria-pressed="'+(S[k]===v)+'" data-k="'+k+'" data-v="'+v+'">'+l+'</button>'};
 var s=scen();
 $('#rail').innerHTML='<div class="q">Что случилось</div>'+o('q1','A','Расчёт без ККТ')+o('q1','B','Ошибка в пробитом чеке')+o('q1','C','Чек не ушёл в ФНС')+
 '<div class="q">Формат ФД кассы</div>'+o('q2','1.05','ФФД 1.05')+o('q2','1.1','ФФД 1.1')+o('q2','1.2','ФФД 1.2')+
 '<div class="q">Кто выявил</div>'+o('q3','self','Мы сами')+o('q3','fns','Налоговый орган')+
 '<div class="sum"><b>Ваш сценарий</b>'+s.head+'</div>';
 [].forEach.call(document.querySelectorAll('#rail .opt'),function(b){b.onclick=function(){setQ(b.getAttribute('data-k'),b.getAttribute('data-v'))}});
}
function setQ(k,v){
 S[k]=v;
 if(k==='q1'&&S.q3!=='fns')S.reason=DEF[v];
 if(k==='q3'){S.reason=v==='fns'?7:DEF[S.q1]}
 if(k==='q2'){S.f.fmt=v}
 render();
}
function tabsH(){
 $('#tabs').innerHTML=TABS.map(function(t){return '<button role="tab" aria-selected="'+(S.tab===t[0])+'" class="tab'+(S.tab===t[0]?' on':'')+'" data-t="'+t[0]+'">'+t[1]+'</button>'}).join('');
 [].forEach.call(document.querySelectorAll('#tabs .tab'),function(b){b.onclick=function(){S.tab=b.getAttribute('data-t');render()}});
 var on=$('#tabs .tab.on');if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest',inline:'center'});
}

function doH(){
 var s=scen();
 return '<h2>'+s.head+'</h2><div class="chain">'+s.chain.map(function(c,i){return (i?'<span class="ar">→</span>':'')+'<span class="chip">'+c+'</span>'}).join('')+'</div>'+
 '<ol class="st">'+s.steps.map(function(x){return '<li>'+x[0]+tg(x[1])+'</li>'}).join('')+'</ol>'+
 '<div class="bx g"><b>Для бухгалтера. </b>'+s.acc+tg('помощник')+'</div>'+
 '<div class="bx w">'+s.warn+'</div>'+ffdNote()+
 '<div class="nv"><span class="lg">Следующий шаг: подготовить текст заявления</span><button class="btn pr" id="goF">К обращению в ФНС</button></div>';
}

function onecH(){
 var b=S.q1==='B',old=S.q2==='1.05';
 var h='<h2>Схема формы в 1С:Бухгалтерии 8, ред. 3.0</h2><p class="lg">Путь: Банк и касса, документ «Кассовый чек коррекции» (с версии 3.0.45), смена открыта.</p>';
 if(b&&old&&S.q3!=='fns')return h+'<div class="bx w"><b>При ФФД 1.05 форма коррекции не нужна.</b> Исправление идёт обычными чеками возврата и прихода. Схема формы не приведена: сначала проверить на демо-базе.</div>';
 if(b&&S.q3!=='fns')h+='<div class="sw"><button class="btn'+(S.chk===1?' pr':'')+'" data-c="1">Чек коррекции 1</button><button class="btn'+(S.chk===2?' pr':'')+'" data-c="2">Чек коррекции 2</button></div>';
 h+='<div class="fm"><div class="tt">Кассовый чек коррекции</div>';
 fields().forEach(function(r,i){h+='<div class="fr"><span class="nm">'+(i+1)+'</span><span class="fl1">'+r[0]+'</span><span class="fv'+(r[2]==='ch'?' ch':'')+'">'+r[1]+'</span></div>'});
 h+='<div class="fr"><span class="nm" style="visibility:hidden"></span><span class="fv btn-i">Пробить чек</span></div></div>';
 h+='<p class="lg">Это схема, а не снимок экрана. Сплошная рамка: поле подтверждено справкой 1С. Пунктир: требует проверки на демо-базе.</p>';
 h+='<div class="bx g"><b>Для бухгалтера. </b>После пробития сохранить дату и фискальный признак чека: они нужны во вкладке «Обращение в ФНС».</div>';
 return h;
}

function card(t,s,g,u){return '<div class="cd"><b>'+t+'</b>'+tg(g)+'<p>'+s+'</p>'+(u?'<a href="'+u+'" target="_blank" rel="noopener">'+u.replace(/^https?:\/\//,'').slice(0,70)+(u.length>78?'…':'')+'</a>':'')+'</div>'}
function lawH(){
 return '<h2>На чём держится сценарий</h2><p class="lg">Дата проверки источников: 11.12.2026 (закон), 08.12.2026 (материалы ФНС).</p>'+
 '<h3>По требованиям законодательства</h3>'+
 card('Примечание к статье 14.5 КоАП РФ','От ответственности по частям 2, 4 или 6 освобождается лицо, добровольно письменно заявившее в налоговый орган о неприменении ККТ (либо об ином нарушении порядка применения) и исполнившее обязанность до вынесения постановления, а также лицо, направившее в налоговый орган кассовый чек коррекции. Условия: на момент обращения или направления чека налоговый орган не располагал сведениями, а представленные сведения или чек достаточны для установления события нарушения.','закон',L.koap)+
 '<h3>Разъяснения ФНС</h3>'+
 card('ФНС, Москва: срок и порядок','Рекомендация заявить в течение трёх рабочих дней со дня формирования чека коррекции. Чек коррекции оформлять отдельно по каждой операции; один чек на общую сумму допускается только при массовом техническом сбое ККТ. Материал опубликован 13.07.2018.','ФНС',L.msk)+
 card('Письмо ФНС от 07.12.2017 N ЕД-4-20/24899','Расчёты без ККТ, в том числе из-за поломки: чек коррекции по каждой операции и сообщение в налоговый орган подробной информации о корректировке с реквизитами чеков коррекции.','ФНС',L.l24899)+
 card('ФНС, Приморский край','Чек коррекции направить; в остальных случаях добровольно исполнить обязанность и сообщить через кабинет ККТ в течение трёх рабочих дней.','ФНС',L.prim)+
 card('ФНС, Республика Бурятия','Одного чека недостаточно: нужно заявление и достаточность сведений в чеке для идентификации расчёта. Материалы ФНС по этому вопросу расходятся, поэтому инструмент рекомендует заявлять.','ФНС',L.bur)+
 card('Письмо ФНС о формировании чека коррекции','Каждая сумма отдельной строкой; при корректировке общей суммой и ФФД 1.05 и ниже нужны сведения по каждому событию.','ФНС',L.l74)+
 card('ФНС: изменение форматов фискальных документов','С 1 марта 2027 года новые реквизиты чека и приведение чека коррекции к единому стандарту; с 1 сентября 2027 года из оборота исключаются форматы 1.05 и 1.1.','ФНС',L.ffd)+
 '<h3>Практика и 1С</h3>'+
 card('Ошибка в чеке','ФФД 1.05: два обычных чека; ФФД 1.1 и 1.2: два чека коррекции.','практика',L.buh)+
 card('Документ 1С «Кассовый чек коррекции»','Путь Банк и касса, версия 3.0.45 и выше. Часть полей формы подтверждена справками 1С не полностью и помечена пунктиром.','1С','')+
 card('Форма заявления','Утверждённая форма в найденных материалах не указана, текст произвольный. Название формы в кабинете ККТ взято из практики.','практика','')+
 '<div class="bx w"><b>Требует проверки. </b>Срок в три рабочих дня — рекомендация ФНС, в тексте примечания его нет. Название формы заявления в кабинете ККТ. Порядок исправления ошибки в самом чеке коррекции. Шаги проверки очереди ФН. Тег 1234 и суммы штрафов не вшиты.</div>';
}

function inp(k,l,o){
 o=o||{};var v=S.f[k]||'';
 if(o.sel)return '<label class="fd'+(o.w?' w':'')+'"><span>'+l+'</span><select data-k="'+k+'">'+o.sel.map(function(x){return '<option'+(x===v?' selected':'')+'>'+x+'</option>'}).join('')+'</select></label>';
 if(o.ta)return '<label class="fd w"><span>'+l+'</span><textarea data-k="'+k+'" placeholder="'+(o.ph||'')+'">'+esc(v)+'</textarea></label>';
 return '<label class="fd'+(o.w?' w':'')+'"><span>'+l+'</span><input data-k="'+k+'"'+(o.type?' type="'+o.type+'"':'')+(o.dis?' disabled':'')+' value="'+esc(v)+'" placeholder="'+(o.ph||'')+'" autocomplete="off"><em data-h="'+k+'"></em></label>';
}
function innOk(v){
 if(!/^\d+$/.test(v))return false;var d=v.split('').map(Number),c;
 var s=function(w){var t=0;for(var i=0;i<w.length;i++)t+=w[i]*d[i];return t%11%10};
 if(v.length===10)return s([2,4,10,3,5,9,4,6,8])===d[9];
 if(v.length===12)return s([7,2,4,10,3,5,9,4,6,8])===d[10]&&s([3,7,2,4,10,3,5,9,4,6,8])===d[11];
 return false;
}
var CHK={
 inn:function(v){if(!/^(\d{10}|\d{12})$/.test(v))return {m:'Нужно 10 цифр (организация) или 12 (ИП), сейчас '+v.length};return innOk(v)?{m:'Контрольное число сходится',ok:1}:{m:'Контрольное число ИНН не сходится: проверьте цифры'}},
 kpp:function(v){return /^[0-9A-Z]{9}$/.test(v)?null:{m:'Нужно 9 знаков'}},
 ifns:function(v){return /^\d{4}$/.test(v)?null:{m:'Нужно 4 цифры'}},
 rnm:function(v){return /^\d{16}$/.test(v)?null:{m:'Нужно 16 цифр, сейчас '+v.length}},
 fn:function(v){return /^\d{16}$/.test(v)?null:{m:'Нужно 16 цифр, сейчас '+v.length}},
 fp:function(v){return /^\d{1,10}$/.test(v)?null:{m:'До 10 цифр'}}};
function showH(el,k,v){var h=el.querySelector('[data-h="'+k+'"]');if(!h)return;var r=v&&CHK[k]?CHK[k](v):null;h.textContent=r?r.m:'';h.className=r&&r.ok?'okm':''}

function stepH(){
 var f=S.f,old=S.q2==='1.05',h='';
 h+='<div class="stp">'+STEPS.map(function(t,i){return '<button class="sp'+(S.step===i?' on':'')+(S.seen[i]&&i<S.step?' dn':'')+'" data-s="'+i+'">'+(i+1)+'. '+t+'</button>'}).join('')+'</div>';
 if(S.step===0){
  h+='<div class="gr">'+inp('type','Тип заявителя',{sel:['ООО','АО','Иная организация','ИП']})+inp('ifns','Код налогового органа',{ph:'4 цифры'})+
  inp('name','Наименование организации или ФИО ИП',{w:1})+inp('inn','ИНН',{ph:'10 или 12 цифр'})+inp('kpp','КПП',{ph:'для организации',dis:f.type==='ИП'})+
  inp('sign','Подписант: должность и ФИО',{w:1})+'</div><p class="lg">Данные остаются только в этом окне браузера. Для знакомства с инструментом используйте кнопку «Заполнить условными данными».</p>';
 }else if(S.step===1){
  h+='<div class="gr">'+inp('model','Модель ККТ',{})+inp('zav','Заводской номер ККТ',{})+inp('rnm','Регистрационный номер ККТ',{ph:'16 цифр'})+inp('fn','Номер ФН',{ph:'16 цифр'})+
  inp('fmt','Формат фискальных документов',{sel:['1.05','1.1','1.2']})+inp('addr','Адрес или место расчётов',{w:1})+'</div>';
 }else if(S.step===2){
  h+=R.map(function(r){return '<button class="rs'+(S.reason===r.id?' on':'')+'" data-r="'+r.id+'"><i></i><span><b>'+r.t+'</b><small>'+r.s+'</small></span></button>'}).join('');
 }else if(S.step===3){
  var r=S.reason,fpl=(old&&(r>=2&&r<=4))?'ФП возвратного и нового чека':(r===6||r===8?'ФП чека коррекции, если формировался':'ФП чека коррекции');
  h+='<div class="gr">'+inp('d_calc','Дата корректируемого расчёта',{type:'date'})+inp('sum','Сумма расчёта, руб.',{ph:'12500,00'})+
  inp('d_corr','Дата исправляющего чека',{type:'date'})+inp('fp',fpl,{ph:'до 10 цифр'})+inp('d_fix','Дата устранения нарушения',{type:'date'})+
  (r===7?inp('pred','Номер предписания или запроса',{}):inp('fd','Номер ФД чека коррекции, необязательно',{}))+
  inp('desc','Обстоятельства: что произошло и почему',{ta:1,ph:'Одной-двумя фразами'})+'</div>'+
  '<label class="ck"><input type="checkbox" id="reg"'+(f.reg?' checked':'')+'><span>Корректирую несколько расчётов общей суммой, потребуется реестр. ФНС допускает это при массовом техническом сбое ККТ</span></label>';
 }else{h+=finalH()}
 h+='<div class="nv" id="nv"></div>';
 return h;
}

function fmtD(v){if(!v)return '__.__.____';var p=v.split('-');return p[2]+'.'+p[1]+'.'+p[0]}
function addWd(v,n){if(!v)return '';var p=v.split('-'),d=new Date(+p[0],+p[1]-1,+p[2]);for(var i=0;i<n;){d.setDate(d.getDate()+1);var w=d.getDay();if(w!==0&&w!==6)i++}return ('0'+d.getDate()).slice(-2)+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+d.getFullYear()}
function V(k){var x=(S.f[k]||'').trim();return x||'____'}
function recom(){
 var r=S.reason,old=S.q2==='1.05';
 if(r===7)return {c:'n',t:'Это ответ на запрос, а не добровольное заявление.',d:'Условие примечания к ст. 14.5 может не выполняться: инспекция уже располагает сведениями. Текст ниже можно взять за основу для пояснений.'};
 if(r===6)return {c:'w',t:'Заявление нужно: чек коррекции его не заменит.',d:'Нарушение нужно устранить до постановления и заявить о нём в письменной форме.'};
 if(r===8)return {c:'w',t:'Сначала определите нарушение.',d:'От вида нарушения зависит, нужен ли чек коррекции. Заявление можно подать в свободной форме.'};
 if(old&&r>=2&&r<=4)return {c:'w',t:'Заявление нужно: исправление идёт не чеком коррекции.',d:'По разъяснению ФНС в таких случаях о нарушении сообщают через кабинет ККТ.'};
 return {c:'g',t:'Заявление рекомендуем подать.',d:'По тексту примечания достаточно либо заявления, либо направления чека коррекции, но материалы ФНС расходятся: в одних сказано, что одного чека недостаточно. Безопаснее заявить.'};
}
function need(){
 var f=S.f,r=S.reason,m=[];
 if(!f.name.trim())m.push('наименование');if(!f.inn.trim())m.push('ИНН');if(!f.ifns.trim())m.push('код инспекции');
 if(!f.rnm.trim())m.push('рег. номер ККТ');if(!f.fn.trim())m.push('номер ФН');
 if(!f.d_calc)m.push('дата расчёта');if(!f.sum.trim())m.push('сумма');if(!f.d_fix)m.push('дата устранения');
 if(r<=5&&!f.fp.trim())m.push('ФП чека');if(r===7&&!f.pred.trim())m.push('номер предписания');
 return m;
}
function bad(){
 var f=S.f,o=[];
 [['inn','ИНН'],['kpp','КПП'],['ifns','код инспекции'],['rnm','рег. номер ККТ'],['fn','номер ФН'],['fp','ФП']].forEach(function(p){
  var v=(f[p[0]]||'').trim();if(!v||(p[0]==='kpp'&&f.type==='ИП'))return;var r=CHK[p[0]](v);if(r&&!r.ok)o.push(p[1]);});
 return o;
}
function draft(){
 var f=S.f,r=S.reason,old=S.q2==='1.05',L=[],org=(f.type==='ИП'?'ИП ':'')+V('name'),fmt=f.fmt||S.q2;
 var T={1:'расчёт на сумму '+V('sum')+' руб. был проведён без применения ККТ',2:'в кассовом чеке допущена ошибка: неверно указана сумма расчёта ('+V('sum')+' руб.)',3:'в кассовом чеке допущена ошибка: неверно указан признак расчёта или способ оплаты',4:'в кассовом чеке допущена ошибка: неверно указана ставка НДС или система налогообложения',5:'данные расчёта на сумму '+V('sum')+' руб. не были переданы оператору фискальных данных',6:'ККТ применялась с нарушением установленных требований или порядка регистрации (перерегистрации)',8:'допущено нарушение при применении ККТ'};
 L.push('В налоговый орган (код '+V('ifns')+')');
 L.push('От: '+org+', ИНН '+V('inn')+(f.type!=='ИП'&&f.kpp.trim()?', КПП '+f.kpp.trim():''));
 L.push('');
 L.push(r===7?'ПОЯСНЕНИЯ по предписанию (запросу) N '+V('pred'):'ЗАЯВЛЕНИЕ о допущенном нарушении (примечание к статье 14.5 КоАП РФ)');
 L.push('');
 if(r===7)L.push('В ответ на предписание (запрос) N '+V('pred')+' сообщаем: расчёт от '+fmtD(f.d_calc)+' на сумму '+V('sum')+' руб. скорректирован.');
 else L.push(org+' добровольно заявляет, что '+fmtD(f.d_calc)+' '+T[r]+'.');
 L.push('Сведения о ККТ: модель '+V('model')+', заводской номер '+V('zav')+', регистрационный номер '+V('rnm')+', номер ФН '+V('fn')+', формат ФД '+fmt+', место расчётов: '+V('addr')+'.');
 if(f.desc.trim())L.push('Обстоятельства: '+f.desc.trim());
 if(r>=2&&r<=4&&old)L.push('Нарушение устранено '+fmtD(f.d_fix)+': ошибка исправлена обычными кассовыми чеками (возврат прихода и новый приход), ФП: '+V('fp')+'.');
 else if(r<=5||r===7)L.push('Нарушение устранено '+fmtD(f.d_fix)+': сформирован кассовый чек коррекции от '+fmtD(f.d_corr)+', ФП '+V('fp')+(f.fd.trim()?', ФД N '+f.fd.trim():'')+(f.reg?' (корректировка общей суммой, реестр расчётов прилагается)':'')+'.');
 else L.push('Нарушение устранено '+fmtD(f.d_fix)+(f.fp.trim()?'; сформирован кассовый чек коррекции, ФП '+f.fp.trim():'')+'.');
 L.push('');
 L.push(r===7?'Прошу учесть представленные сведения.':'Прошу учесть настоящее заявление в целях применения примечания к статье 14.5 КоАП РФ.');
 var ap=[];
 if(S.at.a1)ap.push('служебная записка или акт');if(S.at.a2)ap.push('реквизиты чека коррекции (ФП, дата, сумма)');
 if(f.reg||S.at.a3)ap.push('реестр корректируемых расчётов');if(r===7||S.at.a4)ap.push('копия предписания (запроса)');
 L.push('Приложения: '+(ap.length?ap.join('; '):'нет')+'.');
 L.push('');L.push(V('sign')+'     Дата: __.__.____');
 return L.join('\n');
}
function finalH(){
 var r=recom(),m=need(),b=bad(),f=S.f,base=f.d_corr||f.d_fix,dl=addWd(base,3);
 var h='<div class="bx '+r.c+'"><b>'+r.t+'</b> '+r.d+'</div>';
 if(r.c!=='n')h+='<p class="lg">Срок по рекомендации ФНС: 3 рабочих дня со дня формирования чека коррекции'+(dl?', то есть до <b>'+dl+'</b> (без учёта праздничных дней)':'')+'. В тексте примечания срока нет.</p>';
 h+=(m.length?'<div class="bx w"><b>Не заполнено: </b>'+m.join(', ')+'. В тексте они выглядят как «____».</div>':'<div class="bx g">Все ключевые поля заполнены.</div>');
 if(b.length)h+='<div class="bx w"><b>Проверьте формат: </b>'+b.join(', ')+'.</div>';
 h+='<div class="dr" id="dr"></div><div class="sw"><button class="btn pr" id="cp">Скопировать текст</button><button class="btn" id="dl">Скачать .txt</button><button class="btn" id="clr">Очистить форму</button><span class="lg" id="cm" style="align-self:center" role="status"></span></div>';
 h+='<h3>Приложения</h3>'+
 '<label class="ck"><input type="checkbox" data-a="a1"'+(S.at.a1?' checked':'')+'><span>Служебная записка или акт '+tg('практика')+'</span></label>'+
 '<label class="ck"><input type="checkbox" data-a="a2"'+(S.at.a2?' checked':'')+'><span>Реквизиты чека коррекции: ФП, дата, сумма '+tg('ФНС')+'</span></label>'+
 '<label class="ck"><input type="checkbox" data-a="a3"'+(f.reg||S.at.a3?' checked':'')+'><span>Реестр расчётов, если корректировка общей суммой '+tg('ФНС')+'</span></label>'+
 '<label class="ck"><input type="checkbox" data-a="a4"'+(S.reason===7||S.at.a4?' checked':'')+'><span>Копия предписания или запроса</span></label>';
 h+='<h3>Куда подать</h3><div class="dest"><span class="chip">Кабинет ККТ на сайте ФНС</span><span class="chip">Письменно в инспекцию</span><span class="chip">Сервис «Обратиться в ФНС России»</span></div>'+
 '<div class="bx w">Перед подачей проверьте текст и договорную схему с юристом или профильным специалистом. Название формы в кабинете ККТ сверьте на сайте ФНС.</div>';
 return h;
}

function bind(){
 var sc=$('#sc');
 [].forEach.call(sc.querySelectorAll('[data-k]'),function(e){
  var k=e.getAttribute('data-k');
  var fn=function(){
   S.f[k]=e.value;
   if(k==='type'||k==='fmt'){if(k==='fmt'){S.q2=e.value;railH()}stepRender();return}
   showH(sc,k,e.value.trim());
  };
  e.addEventListener('input',fn);e.addEventListener('change',fn);
  if(e.value)showH(sc,k,e.value.trim());
 });
 [].forEach.call(sc.querySelectorAll('.sp'),function(b){b.onclick=function(){go(+b.getAttribute('data-s'))}});
 [].forEach.call(sc.querySelectorAll('.rs'),function(b){b.onclick=function(){
  S.reason=+b.getAttribute('data-r');var g=R[S.reason-1].g;
  if(S.reason===7)S.q3='fns';else{if(S.q3==='fns')S.q3='self';if(g)S.q1=g}
  railH();render()}});
 [].forEach.call(sc.querySelectorAll('[data-c]'),function(b){b.onclick=function(){S.chk=+b.getAttribute('data-c');render()}});
 var rg=$('#reg');if(rg)rg.onchange=function(){S.f.reg=rg.checked};
 [].forEach.call(sc.querySelectorAll('[data-a]'),function(e){e.onchange=function(){S.at[e.getAttribute('data-a')]=e.checked;var d=$('#dr');if(d)d.textContent=draft()}});
 var d=$('#dr');
 if(d){d.textContent=draft();
  var cm=$('#cm');
  $('#cp').onclick=function(){
   var done=function(){cm.textContent='Текст скопирован'};
   var fb=function(){var rg=document.createRange();rg.selectNodeContents(d);var s=window.getSelection();s.removeAllRanges();s.addRange(rg);cm.textContent='Текст выделен, нажмите Ctrl+C'};
   try{navigator.clipboard.writeText(d.textContent).then(done,fb)}catch(e){fb()}};
  $('#dl').onclick=function(){
   try{var a=document.createElement('a'),u=URL.createObjectURL(new Blob([d.textContent],{type:'text/plain;charset=utf-8'}));a.href=u;a.download='zayavlenie-fns.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},500);cm.textContent='Файл сформирован'}catch(e){cm.textContent='Скачивание недоступно, используйте копирование'}};
  $('#clr').onclick=function(){S.f=EMPTY();S.f.fmt=S.q2;S.at={a1:true,a2:true,a3:false,a4:false};S.step=0;S.seen={0:true};render()};
 }
 var goF=$('#goF');if(goF)goF.onclick=function(){S.tab='fns';render();window.scrollTo({top:0,behavior:'smooth'})};
 nvH();
}
function go(i){S.step=i;S.seen[i]=true;render()}
function stepRender(){var y=window.scrollY;$('#sc').innerHTML=stepH();bind();window.scrollTo(0,y)}
function nvH(){
 var nv=$('#nv');if(!nv)return;
 nv.innerHTML='<button class="btn" id="bk"'+(S.step===0?' disabled':'')+'>Назад</button>'+
 (S.step===0?'<button class="btn" id="demo">Заполнить условными данными</button>':'<span class="lg">Шаг '+(S.step+1)+' из 5</span>')+
 '<button class="btn pr" id="nx"'+(S.step===4?' disabled':'')+'>Далее</button>';
 $('#bk').onclick=function(){if(S.step>0)go(S.step-1)};
 $('#nx').onclick=function(){if(S.step<4)go(S.step+1)};
 var dm=$('#demo');if(dm)dm.onclick=function(){fillDemo();render()};
}
function fillDemo(){
 var a=S.f;a.type='ООО';a.name='Ромашка (условное)';a.inn='5001001006';a.kpp='500101001';a.ifns='0000';a.sign='Директор, Иванов И. И.';
 a.model='Условная модель';a.zav='ZAV-0001';a.rnm='0000000000000001';a.fn='9999000000000001';a.addr='г. Москва, ул. Условная, д. 1';
 a.d_calc='2026-12-03';a.sum='12500,00';a.d_corr='2026-12-07';a.fp='1234567890';a.d_fix='2026-12-07';a.desc='Кассир не пробил чек при оплате наличными, выявлено при сверке смены';
}
function render(){
 railH();tabsH();
 var sc=$('#sc');
 if(S.tab==='do'){sc.innerHTML=doH();bind()}
 else if(S.tab==='onec'){sc.innerHTML=onecH();[].forEach.call(sc.querySelectorAll('[data-c]'),function(b){b.onclick=function(){S.chk=+b.getAttribute('data-c');render()}})}
 else if(S.tab==='law')sc.innerHTML=lawH();
 else{sc.innerHTML=stepH();bind()}
}
var h=(location.hash||'').replace('#','').split(',');
if(h[0]){S.tab=h[0];if(h[1])S.step=+h[1];if(h[2]==='demo')fillDemo();if(h[3])setQ('q1',h[3]);if(h[4]==='fns')setQ('q3','fns')}
S.f.fmt=S.q2;
render();
})();
