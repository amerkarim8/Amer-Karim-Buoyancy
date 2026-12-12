// Amer Karim Buoyancy and Flotation - the upthrust on a submerged body, the apparent weight it leaves, the
// fraction that floats above the surface, and the load a floating body can still carry (no DOM)
(function (root) {
  'use strict';

  var WATER = 1000;

  function positive(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  function notNegative(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    if (n < 0) throw new Error(name + ' مش ممكن يكون سالب');
    return n;
  }

  function upthrust(o) {
    var volume = positive(o.volume, 'الحجم');
    var fluid = o.fluidDensity === undefined ? WATER : positive(o.fluidDensity, 'كثافة السائل');
    var g = o.g === undefined ? 9.81 : positive(o.g, 'عجلة الجذب');
    var immersed = o.immersedFraction === undefined ? 1 : Number(o.immersedFraction);
    if (!isFinite(immersed) || immersed <= 0 || immersed > 1) throw new Error('نسبة الجزء المغمور لازم تكون بين صفر وواحد');
    var displaced = volume * immersed;
    return {
      upthrust: fluid * displaced * g,
      displacedVolume: displaced,
      fluidDensity: fluid,
      immersedFraction: immersed,
      g: g
    };
  }

  function apparentWeight(o) {
    var mass = positive(o.mass, 'الكتلة');
    var volume = positive(o.volume, 'الحجم');
    var g = o.g === undefined ? 9.81 : positive(o.g, 'عجلة الجذب');
    var u = upthrust({ volume: volume, fluidDensity: o.fluidDensity, g: g, immersedFraction: o.immersedFraction });
    var weight = mass * g;
    var apparent = weight - u.upthrust;
    return {
      weight: weight,
      upthrust: u.upthrust,
      apparent: apparent,
      floats: apparent < 0,
      g: g
    };
  }

  // a body floats when its density is below the liquid's, and the fraction under the surface is the density ratio
  function floating(o) {
    var bodyDensity = positive(o.bodyDensity, 'كثافة الجسم');
    var fluidDensity = o.fluidDensity === undefined ? WATER : positive(o.fluidDensity, 'كثافة السائل');
    if (bodyDensity >= fluidDensity) throw new Error('كثافة الجسم لازم تكون أقل من كثافة السائل عشان يعوم');
    var under = bodyDensity / fluidDensity;
    return {
      under: under,
      above: 1 - under,
      bodyDensity: bodyDensity,
      fluidDensity: fluidDensity,
      floats: true
    };
  }

  function loadCapacity(o) {
    var volume = positive(o.volume, 'الحجم');
    var bodyDensity = positive(o.bodyDensity, 'كثافة الجسم');
    var fluidDensity = o.fluidDensity === undefined ? WATER : positive(o.fluidDensity, 'كثافة السائل');
    var g = o.g === undefined ? 9.81 : positive(o.g, 'عجلة الجذب');
    if (bodyDensity >= fluidDensity) throw new Error('الجسم نفسه بيغرق، فمفيش حمل يتحمل');
    var maxMass = (fluidDensity - bodyDensity) * volume;
    return { maxMass: maxMass, maxWeight: maxMass * g, bodyMass: bodyDensity * volume, fluidDensity: fluidDensity };
  }

  function densityFromFloat(o) {
    var under = Number(o.under);
    var fluidDensity = o.fluidDensity === undefined ? WATER : positive(o.fluidDensity, 'كثافة السائل');
    if (!isFinite(under) || under <= 0 || under >= 1) throw new Error('نسبة الجزء المغمور لازم تكون بين صفر وواحد');
    return { bodyDensity: under * fluidDensity, fluidDensity: fluidDensity, under: under };
  }

  var api = {
    waterDensity: WATER,
    upthrust: upthrust,
    apparentWeight: apparentWeight,
    floating: floating,
    loadCapacity: loadCapacity,
    densityFromFloat: densityFromFloat
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Buoyancy = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);