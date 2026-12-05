(function (root) {
  "use strict";
  const statuses = ["В работе", "Исполнен", "Расторгнут"];
  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T00:00:00Z");
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
  function validate(item, existing) {
    if (![item.number, item.partner, item.owner].every(v => typeof v === "string" && v.trim()))
      return "Заполните номер, контрагента и ответственного.";
    if (!validDate(item.due)) return "Укажите корректную дату окончания.";
    if (!statuses.includes(item.status)) return "Выберите допустимый статус.";
    if (existing.some(row => row.number.toLowerCase() === item.number.trim().toLowerCase()))
      return "Договор с таким номером уже есть.";
    return "";
  }
  function overdue(item, today) {
    return item.status === "В работе" && item.due < today;
  }
  const api = { statuses, validDate, validate, overdue };
  if (typeof module !== "undefined") module.exports = api;
  else root.ContractRules = api;
})(typeof window !== "undefined" ? window : globalThis);
