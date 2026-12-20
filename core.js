"use strict";
function fit(text) {
  const rows = text
    .trim()
    .split(/\n/)
    .map((line, i) => {
      const cols = line.split(",");
      if (
        cols.length !== 2 ||
        cols.some(
          (x) => !x.trim() || !Number.isFinite(+x) || Math.abs(+x) > 1e7,
        )
      )
        throw Error("Invalid pair on line " + (i + 1));
      return cols.map(Number);
    });
  if (rows.length < 2 || rows.length > 1000)
    throw Error("Enter 2 to 1,000 pairs.");
  const sum = (fn) => rows.reduce((s, [x, y]) => s + fn(x, y), 0);
  const mx = sum((x) => x) / rows.length,
    my = sum((x, y) => y) / rows.length;
  const xx = sum((x) => (x - mx) ** 2),
    yy = sum((x, y) => (y - my) ** 2);
  if (xx < 1e-20) throw Error("Use distinct raw readings.");
  const slope = sum((x, y) => (x - mx) * (y - my)) / xx,
    offset = my - slope * mx;
  const predict = (x) => slope * x + offset;
  const sse = sum((x, y) => (predict(x) - y) ** 2);
  return {
    rows,
    slope,
    offset,
    predict,
    rmse: Math.sqrt(sse / rows.length),
    r2: yy < 1e-20 ? null : 1 - sse / yy,
  };
}
if (typeof module !== "undefined") module.exports = { fit };
