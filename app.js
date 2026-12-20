"use strict";
const form = document.querySelector("form"),
  view = document.querySelector("#view");
const warning = document.querySelector("#warning");
function esc(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function fmt(x, digits = 3) {
  return Number(x.toFixed(digits)).toString();
}
function metrics(items) {
  return (
    "<dl>" +
    items
      .map(
        ([label, value]) =>
          `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`,
      )
      .join("") +
    "</dl>"
  );
}
function table(head, rows) {
  return (
    '<div class="scroll"><table><thead><tr>' +
    head.map((s) => "<th>" + esc(s) + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows
      .map(
        (row) =>
          "<tr>" + row.map((s) => "<td>" + esc(s) + "</td>").join("") + "</tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
function diagram(title, body, height = 258) {
  return `<svg role="img" aria-label="${esc(title)}" viewBox="0 0 640 ${height}" style="background:#102433;color:white;font:15px monospace">${body}</svg>`;
}
function save(name, data) {
  const url = URL.createObjectURL(
    new Blob([data], { type: "text/plain;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
let download = null;
function refresh() {
  const out = document.querySelector("#download");
  download = null;
  try {
    const inputs = {};
    for (const field of form.elements) {
      if (!field.name) continue;
      if (!field.validity.valid)
        throw Error(
          field.labels[0].firstChild.textContent.trim() +
            " — " +
            field.validationMessage,
        );
      inputs[field.name] =
        field.type === "number" ? field.valueAsNumber : field.value;
    }
    view.innerHTML = render(inputs);
    warning.textContent = "";
  } catch (error) {
    warning.textContent = error.message;
    view.replaceChildren();
  }
  out.hidden = !download;
  if (download)
    out.textContent = "Save " + download[0].split(".").pop().toUpperCase();
}
form.addEventListener("input", refresh);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  refresh();
});
form.addEventListener("reset", () => setTimeout(refresh, 0));
document.querySelector("#download").onclick = () => {
  if (download) save(...download);
};
document.querySelector("#print").onclick = () => window.print();

function render({ data, probe }) {
  const { rows, slope, offset, predict, rmse, r2 } = fit(data);
  const xs = rows.map((r) => r[0]),
    a = Math.min(...xs),
    b = Math.max(...xs);
  const ys = [...rows.map((r) => r[1]), predict(a), predict(b)],
    c = Math.min(...ys),
    d = Math.max(...ys);
  const x = (v) => 36 + (568 * (v - a)) / (b - a),
    y = (v) => (d === c ? 125 : 210 - (174 * (v - c)) / (d - c));
  const short = (v) => Number(v.toPrecision(5));
  let graph = `<path d="M36 15V220H615" stroke="#a9c3ca" fill="none"/><path stroke="#74dfcb" stroke-width="3" d="M36 ${y(predict(a))}L604 ${y(predict(b))}"/>`;
  for (const [raw, ref] of rows)
    graph += `<circle cx="${x(raw)}" cy="${y(ref)}" r="5" fill="#ffbd5b"/>`;
  graph += `<text x="34" y="243" fill="white">${short(a)}</text><text x="602" y="243" fill="white" text-anchor="end">${short(b)}</text>`;
  const code = `static inline double calibrate(double raw) {\n  return ${slope.toPrecision(12)} * raw + (${offset.toPrecision(12)});\n}\n`;
  download = ["calibrate.h", code];
  return (
    metrics([
      ["Prediction", short(predict(probe))],
      ["RMSE", short(rmse)],
      ["R²", r2 === null ? "Undefined" : fmt(r2, 6)],
    ]) +
    (probe < a || probe > b ? "<p>Outside the calibration range.</p>" : "") +
    diagram("Reference vs raw readings with fitted line", graph) +
    '<p class="note">Raw reading → · Reference ↑ · Amber points are observations.</p><pre>' +
    esc(code) +
    "</pre>" +
    table(
      ["Raw", "Reference", "Residual"],
      rows.map(([u, v]) => [u, v, short(v - predict(u))]),
    )
  );
}
refresh();
