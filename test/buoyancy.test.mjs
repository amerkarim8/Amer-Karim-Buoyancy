import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const B = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

test("the upthrust on a fully submerged body", () => {
  const u = B.upthrust({ volume: 0.002 });
  close(u.upthrust, 1000 * 0.002 * 9.81);
  close(u.upthrust, 19.62);
  close(u.displacedVolume, 0.002);
});

test("a partly submerged body displaces only its immersed part", () => {
  const u = B.upthrust({ volume: 0.002, immersedFraction: 0.5 });
  close(u.upthrust, 9.81);
  close(u.displacedVolume, 0.001);
  const salty = B.upthrust({ volume: 0.001, fluidDensity: 1025 });
  close(salty.upthrust, 1.025 * 9.81, 1e-12);
});

test("the apparent weight of a body in water", () => {
  const a = B.apparentWeight({ mass: 5, volume: 0.001 });
  close(a.weight, 49.05);
  close(a.upthrust, 9.81);
  close(a.apparent, 39.24);
  assert.equal(a.floats, false);
});

test("a body lighter than the water it displaces rises", () => {
  const a = B.apparentWeight({ mass: 0.5, volume: 0.001 });
  assert.equal(a.floats, true);
  assert.ok(a.apparent < 0);
});

test("the fraction of a floating body that stays under the surface", () => {
  const wood = B.floating({ bodyDensity: 600 });
  close(wood.under, 0.6);
  close(wood.above, 0.4);
  const ice = B.floating({ bodyDensity: 917 });
  close(ice.under, 0.917);
  close(B.floating({ bodyDensity: 600, fluidDensity: 1200 }).under, 0.5);
});

test("the density behind a measured floating fraction", () => {
  close(B.densityFromFloat({ under: 0.6 }).bodyDensity, 600);
  close(B.densityFromFloat({ under: 0.917 }).bodyDensity, 917);
});

test("how much a floating body can still carry", () => {
  const c = B.loadCapacity({ volume: 0.5, bodyDensity: 600 });
  close(c.maxMass, 200);
  close(c.maxWeight, 200 * 9.81, 1e-12);
  close(c.bodyMass, 300);
});

test("what it refuses, and the global for a bare page", () => {
  assert.throws(() => B.upthrust({ volume: 0 }), /أكبر من صفر/);
  assert.throws(() => B.upthrust({ volume: 1, immersedFraction: 1.5 }), /بين صفر وواحد/);
  assert.throws(() => B.upthrust({ volume: 1, immersedFraction: 0 }), /بين صفر وواحد/);
  assert.throws(() => B.floating({ bodyDensity: 1000 }), /أقل من كثافة السائل/);
  assert.throws(() => B.loadCapacity({ volume: 1, bodyDensity: 1000 }), /بيغرق/);
  assert.throws(() => B.densityFromFloat({ under: 1 }), /بين صفر وواحد/);
  assert.throws(() => B.apparentWeight({ mass: -1, volume: 1 }), /أكبر من صفر/);

  const code = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const box = { Math: Math, Number: Number, isFinite: isFinite };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(code, box);
  assert.equal(typeof box.Buoyancy.upthrust, "function");
  close(box.Buoyancy.upthrust({ volume: 0.002 }).upthrust, 19.62);
  close(box.Buoyancy.floating({ bodyDensity: 600 }).under, 0.6);
});