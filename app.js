"use strict";
const key = "contracts-control-v1";
const sample = [
  {number:"Д-001",partner:"ООО Вектор",owner:"Специалист 1",due:"2026-12-01",status:"В работе"},
  {number:"Д-002",partner:"ООО Сфера",owner:"Специалист 2",due:"2026-12-20",status:"В работе"},
  {number:"Д-003",partner:"ООО Маяк",owner:"Специалист 1",due:"2026-11-25",status:"Исполнен"}
];
let contracts;
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved !== null && (!Array.isArray(saved) || saved.some(row => ContractRules.validate(row, [])))) throw Error();
  contracts = saved === null ? sample : saved;
} catch (_) { contracts = sample; document.getElementById("message").textContent = "Сохранённые данные повреждены. Открыт учебный пример."; }
const today = document.getElementById("today");
const now = new Date();
today.value = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
function save() {
  try { localStorage.setItem(key, JSON.stringify(contracts)); }
  catch (_) { document.getElementById("message").textContent = "Браузер не разрешил сохранение. Записи доступны до закрытия страницы."; }
}
function render() {
  if (!ContractRules.validDate(today.value)) return;
  const rows = document.getElementById("rows"); rows.replaceChildren();
  const late = contracts.filter(row => ContractRules.overdue(row, today.value));
  document.getElementById("summary").textContent = `Всего: ${contracts.length} · Просрочено: ${late.length}`;
  const visible = document.getElementById("only-overdue").checked ? late : contracts;
  visible.forEach(item => {
    const tr = document.createElement("tr");
    [item.number,item.partner,item.owner,item.due].forEach(value => {const td=document.createElement("td");td.textContent=value;tr.append(td);});
    const td=document.createElement("td"),select=document.createElement("select");
    select.setAttribute("aria-label", "Статус договора "+item.number);
    ContractRules.statuses.forEach(value=>{const option=new Option(value,value);option.selected=value===item.status;select.add(option);});
    select.addEventListener("change",()=>{item.status=select.value;save();render();});td.append(select);tr.append(td);
    const control=document.createElement("td");
    const isLate=ContractRules.overdue(item,today.value);control.textContent=isLate?"Просрочен":"—";if(isLate)control.className="late";tr.append(control);rows.append(tr);
  });
}
document.getElementById("contract-form").addEventListener("submit",event=>{
  event.preventDefault();const form=event.currentTarget,data=new FormData(form);
  const item={number:data.get("number").trim(),partner:data.get("partner").trim(),owner:data.get("owner").trim(),due:data.get("due"),status:"В работе"};
  const error=ContractRules.validate(item,contracts);document.getElementById("message").textContent=error;
  if(error)return;contracts.push(item);save();form.reset();render();
});
today.addEventListener("change",render);document.getElementById("only-overdue").addEventListener("change",render);render();
