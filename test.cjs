const assert = require("node:assert/strict");
const test = require("node:test");
const { fit } = require("./core.js");
test("negative slope and intercept", () => {
  const f = fit("1,4\n2,2\n3,0");
  assert.equal(f.predict(4), -2);
  assert.equal(f.r2, 1);
  assert.equal(f.rmse, 0);
});
test("constant and malformed data", () => {
  assert.equal(fit("1,2\n2,2").r2, null);
  assert.throws(() => fit("1,2\n1,4"));
  assert.throws(() => fit("1,\n2,4"));
});
