/* PatoSolving 1.0.0 - Layer 1 & Layer 2 Math Kernel (math_core.js)
 * Exact BigInt Rational Arithmetic (Rat) + Unit-Typed Dimensional Analysis (Quantity)
 * Pure ES2020 vanilla JS. Zero floating-point clinical arithmetic. Zero em dashes.
 */
const PatoMath = (typeof globalThis !== "undefined" && globalThis.PatoMath) ? globalThis.PatoMath : {};
if (typeof globalThis !== "undefined") globalThis.PatoMath = PatoMath;

(function (PM) {
  "use strict";

  class DimensionMismatchError extends Error {
    constructor(message, expectedDim, actualDim) {
      super(message);
      this.name = "DimensionMismatchError";
      this.code = "DIMENSION_MISMATCH";
      this.expectedDim = expectedDim || null;
      this.actualDim = actualDim || null;
    }
  }

  class SafetyHaltError extends Error {
    constructor(message, details) {
      super(message);
      this.name = "SafetyHaltError";
      this.code = "SAFETY_HALT";
      this.details = details || null;
    }
  }

  function bigAbs(x) {
    return x < 0n ? -x : x;
  }

  function bigGcd(a, b) {
    let x = bigAbs(a);
    let y = bigAbs(b);
    while (y !== 0n) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x === 0n ? 1n : x;
  }

  function bigPow10(exp) {
    if (exp < 0) throw new RangeError("Negative power of 10");
    return 10n ** BigInt(exp);
  }

  function bigIntSqrt(n) {
    if (n < 0n) throw new RangeError("Square root of negative integer");
    if (n < 2n) return n;
    let x0 = 1n << BigInt((n.toString(2).length + 1) >> 1);
    let x1 = (x0 + n / x0) >> 1n;
    while (x1 < x0) {
      x0 = x1;
      x1 = (x0 + n / x0) >> 1n;
    }
    return x0;
  }

  function addThousandsCommas(intPart) {
    const neg = intPart.startsWith("-");
    const digits = neg ? intPart.slice(1) : intPart;
    if (digits.length <= 3) return intPart;
    const out = [];
    for (let i = digits.length; i > 0; i -= 3) {
      const start = Math.max(0, i - 3);
      out.unshift(digits.slice(start, i));
    }
    return (neg ? "-" : "") + out.join(",");
  }

  class Rat {
    constructor(n, d = 1n) {
      if (typeof n !== "bigint" || typeof d !== "bigint") {
        throw new TypeError("Rat requires BigInt numerator and denominator");
      }
      if (d === 0n) {
        throw new RangeError("Division by zero in Rat");
      }
      if (n === 0n) {
        this.n = 0n;
        this.d = 1n;
      } else {
        let nn = n;
        let dd = d;
        if (dd < 0n) {
          nn = -nn;
          dd = -dd;
        }
        const g = bigGcd(nn, dd);
        this.n = nn / g;
        this.d = dd / g;
      }
      Object.freeze(this);
    }

    static fromString(raw) {
      if (typeof raw !== "string") {
        throw new SyntaxError("Rat.fromString requires a string input");
      }
      const s = raw.trim();
      if (!s) {
        throw new SyntaxError("Empty numeric input");
      }
      // Hard safety gate: reject ANY comma outright (blocks "1,5" -> 15 10x overdose)
      if (s.indexOf(",") !== -1) {
        throw new SyntaxError("Comma is strictly rejected in clinical numeric input: " + s);
      }
      if (/^(?:[+-]?(?:nan|infinity))$/i.test(s)) {
        throw new SyntaxError("Non-finite numeric input: " + s);
      }
      // Fraction form: a/b
      const fracMatch = /^([+-]?\d+)\s*\/\s*([+-]?\d+)$/.exec(s);
      if (fracMatch) {
        const num = BigInt(fracMatch[1]);
        const den = BigInt(fracMatch[2]);
        if (den === 0n) throw new RangeError("Division by zero in fraction string");
        return new Rat(num, den);
      }
      // Decimal / scientific form
      const decMatch = /^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/.exec(s);
      if (!decMatch) {
        throw new SyntaxError("Malformed numeric input: " + s);
      }
      const sign = decMatch[1] === "-" ? -1n : 1n;
      const intPart = decMatch[2] || "0";
      const fracPart = decMatch[3] !== undefined ? decMatch[3] : (decMatch[4] || "");
      const exp = decMatch[5] !== undefined ? parseInt(decMatch[5], 10) : 0;
      if (!Number.isSafeInteger(exp) || Math.abs(exp) > 1000) {
        throw new RangeError("Exponent out of safe clinical range: " + s);
      }
      const digits = intPart + fracPart;
      if (!digits || !/^\d+$/.test(digits)) {
        throw new SyntaxError("Malformed numeric digits: " + s);
      }
      let num = sign * BigInt(digits);
      const netExp = exp - fracPart.length;
      if (netExp >= 0) {
        return new Rat(num * bigPow10(netExp), 1n);
      }
      return new Rat(num, bigPow10(-netExp));
    }

    static of(val) {
      if (val instanceof Rat) return val;
      if (typeof val === "bigint") return new Rat(val, 1n);
      if (typeof val === "string") return Rat.fromString(val);
      if (typeof val === "number") {
        if (!Number.isFinite(val)) {
          throw new SyntaxError("Non-finite number passed to Rat.of");
        }
        return Rat.fromString(String(val));
      }
      throw new SyntaxError("Unsupported value for Rat.of");
    }

    isZero() { return this.n === 0n; }
    isNeg() { return this.n < 0n; }
    isPos() { return this.n > 0n; }

    neg() { return new Rat(-this.n, this.d); }
    abs() { return this.n < 0n ? new Rat(-this.n, this.d) : this; }

    inv() {
      if (this.n === 0n) throw new RangeError("Cannot invert zero");
      return new Rat(this.d, this.n);
    }

    add(other) {
      const b = Rat.of(other);
      return new Rat(this.n * b.d + b.n * this.d, this.d * b.d);
    }

    sub(other) {
      const b = Rat.of(other);
      return new Rat(this.n * b.d - b.n * this.d, this.d * b.d);
    }

    mul(other) {
      const b = Rat.of(other);
      return new Rat(this.n * b.n, this.d * b.d);
    }

    div(other) {
      const b = Rat.of(other);
      if (b.n === 0n) throw new RangeError("Division by zero");
      return new Rat(this.n * b.d, this.d * b.n);
    }

    cmp(other) {
      const b = Rat.of(other);
      const left = this.n * b.d;
      const right = b.n * this.d;
      if (left < right) return -1;
      if (left > right) return 1;
      return 0;
    }

    eq(other) { return this.cmp(other) === 0; }
    lt(other) { return this.cmp(other) < 0; }
    lte(other) { return this.cmp(other) <= 0; }
    gt(other) { return this.cmp(other) > 0; }
    gte(other) { return this.cmp(other) >= 0; }

    floor() {
      if (this.n >= 0n) return this.n / this.d;
      const q = (-this.n) / this.d;
      const r = (-this.n) % this.d;
      return r === 0n ? -q : -(q + 1n);
    }

    ceil() {
      if (this.n <= 0n) return -((-this.n) / this.d);
      const q = this.n / this.d;
      const r = this.n % this.d;
      return r === 0n ? q : q + 1n;
    }

    // Deterministic BigInt square root accurate to scaleDigits decimal places (default 12)
    isqrt(scaleDigits = 12) {
      if (this.n < 0n) {
        throw new RangeError("Cannot take square root of negative rational");
      }
      if (this.n === 0n) return Rat.ZERO;
      if (!Number.isInteger(scaleDigits) || scaleDigits < 0 || scaleDigits > 40) {
        throw new RangeError("Invalid isqrt precision");
      }
      // Compute with 2 extra digits of guard precision, then half-up round to scaleDigits
      const guard = 2;
      const totalScale = scaleDigits + guard;
      const scaledInt = (this.n * bigPow10(2 * totalScale)) / this.d;
      const rootGuard = bigIntSqrt(scaledInt);
      const guardPow = bigPow10(guard);
      const q = rootGuard / guardPow;
      const rem = rootGuard % guardPow;
      const rounded = (rem * 2n >= guardPow) ? (q + 1n) : q;
      return new Rat(rounded, bigPow10(scaleDigits));
    }

    // Half-away-from-zero rounding (clinical half-up)
    roundHalfUp(dp = 0) {
      if (!Number.isInteger(dp) || dp < 0 || dp > 30) {
        throw new RangeError("Invalid decimal places for roundHalfUp: " + dp);
      }
      const scale = bigPow10(dp);
      const neg = this.n < 0n;
      const absN = neg ? -this.n : this.n;
      const scaled = absN * scale;
      let q = scaled / this.d;
      const rem = scaled % this.d;
      if (rem * 2n >= this.d) {
        q += 1n;
      }
      if (q === 0n) return Rat.ZERO;
      return new Rat(neg ? -q : q, scale);
    }

    // Positive-only truncation toward zero (for pediatric SDR_max lock & NICU conservative mode)
    roundDown(dp = 0) {
      if (this.n < 0n) {
        throw new RangeError("roundDown is restricted to non-negative clinical values");
      }
      if (!Number.isInteger(dp) || dp < 0 || dp > 30) {
        throw new RangeError("Invalid decimal places for roundDown: " + dp);
      }
      const scale = bigPow10(dp);
      const q = (this.n * scale) / this.d;
      if (q === 0n) return Rat.ZERO;
      return new Rat(q, scale);
    }

    // Joint Commission IM.02.02.01 compliant formatter:
    // - Mandatory leading zero for |x| < 1 (0.5, never .5)
    // - Zero trailing fractional zeros (5, never 5.0; 0.5, never 0.50)
    // - Never emits negative zero (-0)
    formatSafe(dp = 2, opts = {}) {
      const mode = opts.mode || "halfUp";
      const thousands = Boolean(opts.thousands);
      const rounded = mode === "roundDown" ? this.roundDown(dp) : this.roundHalfUp(dp);
      if (rounded.n === 0n) return "0";
      const neg = rounded.n < 0n;
      const absN = neg ? -rounded.n : rounded.n;
      const scale = bigPow10(dp);
      const scaled = (absN * scale) / rounded.d;
      let intPart = (scaled / scale).toString();
      let fracPart = dp > 0 ? (scaled % scale).toString().padStart(dp, "0") : "";
      if (fracPart) {
        fracPart = fracPart.replace(/0+$/, "");
      }
      if (thousands) {
        intPart = addThousandsCommas(intPart);
      }
      const sign = neg ? "-" : "";
      return fracPart ? (sign + intPart + "." + fracPart) : (sign + intPart);
    }

    // Fixed decimal string ONLY for internal exact preview (still guarantees leading zero & no -0)
    toFixedExact(dp = 4) {
      const rounded = this.roundHalfUp(dp);
      if (rounded.n === 0n) return dp > 0 ? "0." + "0".repeat(dp) : "0";
      const neg = rounded.n < 0n;
      const absN = neg ? -rounded.n : rounded.n;
      const scale = bigPow10(dp);
      const scaled = (absN * scale) / rounded.d;
      const intPart = (scaled / scale).toString();
      const fracPart = dp > 0 ? (scaled % scale).toString().padStart(dp, "0") : "";
      return (neg ? "-" : "") + (dp > 0 ? (intPart + "." + fracPart) : intPart);
    }

    toNumber() {
      const scale = bigPow10(12);
      const q = (this.n * scale) / this.d;
      return Number(q) / 1e12;
    }

    toString() {
      return this.d === 1n ? this.n.toString() : (this.n.toString() + "/" + this.d.toString());
    }

    toJSON() {
      return this.toString();
    }
  }

  Rat.ZERO = new Rat(0n, 1n);
  Rat.ONE = new Rat(1n, 1n);
  Rat.TWO = new Rat(2n, 1n);
  Rat.TEN = new Rat(10n, 1n);
  Rat.SIXTY = new Rat(60n, 1n);
  Rat.HUNDRED = new Rat(100n, 1n);
  Rat.THOUSAND = new Rat(1000n, 1n);
  Rat.NURSING_LB_PER_KG = new Rat(22n, 10n);
  Rat.NIST_LB_PER_KG = new Rat(220462262n, 100000000n);
  Rat.CM_PER_IN = new Rat(254n, 100n);

  // =========================================================================
  // LAYER 2: Unit-Typed Dimensional Analysis (Quantity)
  // Strictly orthogonal dimensions: drugMass vs patientMass cannot mix/cancel!
  // =========================================================================
  const UNIT_DEFS = Object.freeze({
    // drugMass (base: mg)
    mcg: { dim: "drugMass", factor: new Rat(1n, 1000n), label: "mcg" },
    mg: { dim: "drugMass", factor: Rat.ONE, label: "mg" },
    g: { dim: "drugMass", factor: Rat.THOUSAND, label: "g" },
    // patientMass (base: kg) - strictly orthogonal to drugMass!
    kg: { dim: "patientMass", factor: Rat.ONE, label: "kg" },
    lb: { dim: "patientMass", factor: new Rat(10n, 22n), label: "lb" },
    lb_nist: { dim: "patientMass", factor: new Rat(100000000n, 220462262n), label: "lb" },
    // volume (base: mL)
    mL: { dim: "volume", factor: Rat.ONE, label: "mL" },
    L: { dim: "volume", factor: Rat.THOUSAND, label: "L" },
    tsp: { dim: "volume", factor: new Rat(5n, 1n), label: "tsp" },
    tbsp: { dim: "volume", factor: new Rat(15n, 1n), label: "tbsp" },
    oz: { dim: "volume", factor: new Rat(30n, 1n), label: "oz" },
    cup: { dim: "volume", factor: new Rat(240n, 1n), label: "cup" },
    // time (base: min)
    sec: { dim: "time", factor: new Rat(1n, 60n), label: "sec" },
    min: { dim: "time", factor: Rat.ONE, label: "min" },
    hr: { dim: "time", factor: Rat.SIXTY, label: "hr" },
    day: { dim: "time", factor: new Rat(1440n, 1n), label: "day" },
    // length (base: cm)
    cm: { dim: "length", factor: Rat.ONE, label: "cm" },
    in: { dim: "length", factor: Rat.CM_PER_IN, label: "in" },
    m: { dim: "length", factor: Rat.HUNDRED, label: "m" },
    // doseUnit sub-dimensions (orthogonal so tabs cannot add to mEq or gtt!)
    unit: { dim: "bioUnit", factor: Rat.ONE, label: "units" },
    units: { dim: "bioUnit", factor: Rat.ONE, label: "units" },
    mU: { dim: "bioUnit", factor: new Rat(1n, 1000n), label: "mU" },
    mEq: { dim: "electrolyte", factor: Rat.ONE, label: "mEq" },
    mmol: { dim: "molar", factor: Rat.ONE, label: "mmol" },
    tab: { dim: "tablet", factor: Rat.ONE, label: "tablet" },
    cap: { dim: "capsule", factor: Rat.ONE, label: "capsule" },
    gtt: { dim: "drop", factor: Rat.ONE, label: "gtt" },
    dose: { dim: "doseCount", factor: Rat.ONE, label: "dose" },
    m2_bsa: { dim: "bsa", factor: Rat.ONE, label: "m^2" }
  });

  const BASE_UNIT_FOR_DIM = Object.freeze({
    drugMass: "mg",
    patientMass: "kg",
    volume: "mL",
    time: "min",
    length: "cm",
    bioUnit: "unit",
    electrolyte: "mEq",
    molar: "mmol",
    tablet: "tab",
    capsule: "cap",
    drop: "gtt",
    doseCount: "dose",
    bsa: "m2_bsa"
  });

  function canonicalToken(tok) {
    const t = tok.trim();
    if (UNIT_DEFS[t]) return t;
    if (t === "ml") return "mL";
    if (t === "l") return "L";
    if (t === "tabs" || t === "tablet" || t === "tablets") return "tab";
    if (t === "caps" || t === "capsule" || t === "capsules") return "cap";
    if (t === "h") return "hr";
    if (t === "s") return "sec";
    if (t === "m2") return "m2_bsa";
    throw new DimensionMismatchError("Unknown clinical unit: " + tok);
  }

  // Parse compound unit string like "mcg/kg/min", "mg/mL", "mL/hr", "gtt/mL"
  // Convention: "a/b/c" means a / (b * c); "a*b/c" means (a * b) / c.
  function parseUnitExpr(unitStr) {
    if (!unitStr || unitStr === "1" || unitStr === "dimensionless") {
      return { dims: {}, factor: Rat.ONE, numTokens: [], denTokens: [] };
    }
    const parts = unitStr.split("/");
    const numRaw = parts[0].trim();
    const numTokens = (numRaw && numRaw !== "1") ? numRaw.split("*").map(canonicalToken) : [];
    const denTokens = [];
    for (let i = 1; i < parts.length; i++) {
      const p = parts[i].trim();
      if (!p) throw new DimensionMismatchError("Malformed compound unit: " + unitStr);
      p.split("*").forEach(tok => denTokens.push(canonicalToken(tok)));
    }
    const dims = {};
    let factor = Rat.ONE;
    for (const tk of numTokens) {
      const def = UNIT_DEFS[tk];
      dims[def.dim] = (dims[def.dim] || 0) + 1;
      factor = factor.mul(def.factor);
    }
    for (const tk of denTokens) {
      const def = UNIT_DEFS[tk];
      dims[def.dim] = (dims[def.dim] || 0) - 1;
      factor = factor.div(def.factor);
    }
    for (const k of Object.keys(dims)) {
      if (dims[k] === 0) delete dims[k];
    }
    return { dims, factor, numTokens, denTokens };
  }

  function dimsEqual(a, b) {
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (const k of ka) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function dimsToString(dims) {
    const nums = [];
    const dens = [];
    for (const k of Object.keys(dims).sort()) {
      const e = dims[k];
      if (e > 0) nums.push(e === 1 ? k : (k + "^" + e));
      if (e < 0) dens.push(e === -1 ? k : (k + "^" + (-e)));
    }
    if (!nums.length && !dens.length) return "dimensionless";
    if (!dens.length) return nums.join("*");
    return (nums.length ? nums.join("*") : "1") + "/" + dens.join("*");
  }

  function formatTokens(numTokens, denTokens) {
    const numStr = numTokens.length ? numTokens.join("*") : (denTokens.length ? "1" : "");
    if (!denTokens.length) return numStr;
    return numStr + "/" + denTokens.join("/");
  }

  function buildTokensFromDims(dims) {
    const numTokens = [];
    const denTokens = [];
    for (const k of Object.keys(dims)) {
      const e = dims[k];
      const base = BASE_UNIT_FOR_DIM[k] || k;
      for (let i = 0; i < e; i++) numTokens.push(base);
      for (let i = 0; i < -e; i++) denTokens.push(base);
    }
    return { numTokens, denTokens };
  }

  class Quantity {
    constructor(value, unitStr, meta = {}) {
      this.value = Rat.of(value);
      const parsed = parseUnitExpr(unitStr || "");
      this.unit = formatTokens(parsed.numTokens, parsed.denTokens);
      this.dims = Object.freeze(parsed.dims);
      this.factor = parsed.factor;
      this.baseValue = this.value.mul(parsed.factor);
      this.numTokens = Object.freeze(parsed.numTokens.slice());
      this.denTokens = Object.freeze(parsed.denTokens.slice());
      this.cancellationLog = Object.freeze((meta.cancellationLog || []).slice());
      Object.freeze(this);
    }

    static of(value, unitStr) {
      return new Quantity(value, unitStr);
    }

    sameDimension(other) {
      if (!(other instanceof Quantity)) return false;
      return dimsEqual(this.dims, other.dims);
    }

    isDimensionless() {
      return Object.keys(this.dims).length === 0;
    }

    to(targetUnitStr) {
      const target = parseUnitExpr(targetUnitStr);
      if (!dimsEqual(this.dims, target.dims)) {
        throw new DimensionMismatchError(
          "Cannot convert [" + this.unit + "] (" + dimsToString(this.dims) + ") to [" + targetUnitStr + "] (" + dimsToString(target.dims) + ")",
          dimsToString(target.dims),
          dimsToString(this.dims)
        );
      }
      const newVal = this.baseValue.div(target.factor);
      const log = this.cancellationLog.slice();
      if (this.unit !== formatTokens(target.numTokens, target.denTokens)) {
        log.push({
          type: "convert",
          fromUnit: this.unit,
          toUnit: formatTokens(target.numTokens, target.denTokens),
          dimension: dimsToString(this.dims),
          detail: "Convert " + this.unit + " to " + formatTokens(target.numTokens, target.denTokens)
        });
      }
      return new Quantity(newVal, targetUnitStr, { cancellationLog: log });
    }

    add(other) {
      if (!(other instanceof Quantity)) {
        throw new DimensionMismatchError("Quantity.add requires another Quantity");
      }
      if (!this.sameDimension(other)) {
        throw new DimensionMismatchError(
          "Cannot add incompatible dimensions: [" + this.unit + "] (" + dimsToString(this.dims) + ") + [" + other.unit + "] (" + dimsToString(other.dims) + ")",
          dimsToString(this.dims),
          dimsToString(other.dims)
        );
      }
      const otherConverted = other.to(this.unit);
      return new Quantity(this.value.add(otherConverted.value), this.unit, {
        cancellationLog: this.cancellationLog.concat(otherConverted.cancellationLog)
      });
    }

    sub(other) {
      if (!(other instanceof Quantity)) {
        throw new DimensionMismatchError("Quantity.sub requires another Quantity");
      }
      if (!this.sameDimension(other)) {
        throw new DimensionMismatchError(
          "Cannot subtract incompatible dimensions: [" + this.unit + "] (" + dimsToString(this.dims) + ") - [" + other.unit + "] (" + dimsToString(other.dims) + ")",
          dimsToString(this.dims),
          dimsToString(other.dims)
        );
      }
      const otherConverted = other.to(this.unit);
      return new Quantity(this.value.sub(otherConverted.value), this.unit, {
        cancellationLog: this.cancellationLog.concat(otherConverted.cancellationLog)
      });
    }

    mul(other) {
      if (!(other instanceof Quantity)) {
        return new Quantity(this.value.mul(Rat.of(other)), this.unit, {
          cancellationLog: this.cancellationLog
        });
      }
      const newBase = this.baseValue.mul(other.baseValue);
      const newDims = Object.assign({}, this.dims);
      const log = this.cancellationLog.concat(other.cancellationLog);
      // Track unit cancellations whenever opposite-sign exponents share a dimension
      const allNums = this.numTokens.concat(other.numTokens);
      const allDens = this.denTokens.concat(other.denTokens);
      const keptNums = allNums.slice();
      const keptDens = allDens.slice();
      for (let i = keptNums.length - 1; i >= 0; i--) {
        const nDim = UNIT_DEFS[keptNums[i]].dim;
        const matchIdx = keptDens.findIndex(dTok => UNIT_DEFS[dTok].dim === nDim);
        if (matchIdx !== -1) {
          const cancelledNum = keptNums[i];
          const cancelledDen = keptDens[matchIdx];
          log.push({
            type: "cancel",
            dimension: nDim,
            numeratorUnit: cancelledNum,
            denominatorUnit: cancelledDen,
            detail: cancelledNum === cancelledDen
              ? ("Cancel " + cancelledNum + " / " + cancelledDen)
              : ("Convert & cancel " + cancelledNum + " with " + cancelledDen + " (" + nDim + ")")
          });
          keptNums.splice(i, 1);
          keptDens.splice(matchIdx, 1);
        }
      }
      for (const k of Object.keys(other.dims)) {
        newDims[k] = (newDims[k] || 0) + other.dims[k];
        if (newDims[k] === 0) delete newDims[k];
      }
      const resultUnit = formatTokens(keptNums, keptDens) || formatTokens(buildTokensFromDims(newDims).numTokens, buildTokensFromDims(newDims).denTokens);
      const parsedOut = parseUnitExpr(resultUnit);
      const outVal = newBase.div(parsedOut.factor);
      return new Quantity(outVal, resultUnit, { cancellationLog: log });
    }

    div(other) {
      if (!(other instanceof Quantity)) {
        return new Quantity(this.value.div(Rat.of(other)), this.unit, {
          cancellationLog: this.cancellationLog
        });
      }
      if (other.value.isZero()) {
        throw new RangeError("Division by zero Quantity");
      }
      // Invert other and multiply so cancellation log records cleanly
      const invUnit = formatTokens(other.denTokens, other.numTokens);
      const invOther = new Quantity(other.value.inv(), invUnit, {
        cancellationLog: other.cancellationLog
      });
      return this.mul(invOther);
    }

    formatSafe(dp = 2, opts = {}) {
      const numStr = this.value.formatSafe(dp, opts);
      return this.unit ? (numStr + " " + this.unit) : numStr;
    }
  }

  /* Exact BigInt Rat basic arithmetic evaluator for Basic Math calculator mode.
   * Supports +, -, *, /, %, parentheses, unary +/-, and exact decimal tokens.
   * Strictly rejects commas so 1,5 never silently turns into 15. */
  function evalBasicExpr(raw) {
    const s = String(raw == null ? "" : raw).trim();
    if (!s) throw new SyntaxError("Empty expression");
    if (s.indexOf(",") !== -1) throw new SyntaxError("Comma is strictly rejected in clinical numeric input");
    const norm = s.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
    const tokens = [];
    let i = 0;
    while (i < norm.length) {
      const ch = norm[i];
      if (/\s/.test(ch)) { i++; continue; }
      if ("+-*/%()".indexOf(ch) !== -1) { tokens.push({ type: "op", val: ch }); i++; continue; }
      if (/\d|\./.test(ch)) {
        let j = i;
        while (j < norm.length && /[\d.]/.test(norm[j])) j++;
        const numStr = norm.slice(i, j);
        if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(numStr)) throw new SyntaxError("Invalid number: " + numStr);
        tokens.push({ type: "num", val: Rat.fromString(numStr) });
        i = j;
        continue;
      }
      throw new SyntaxError("Unexpected character: " + ch);
    }
    let pos = 0;
    const peek = () => tokens[pos] || null;
    const eat = () => tokens[pos++];

    function parseExpr() {
      let left = parseTerm();
      while (peek() && peek().type === "op" && (peek().val === "+" || peek().val === "-")) {
        const op = eat().val;
        const right = parseTerm();
        left = op === "+" ? left.add(right) : left.sub(right);
      }
      return left;
    }
    function parseTerm() {
      let left = parseUnary();
      while (peek() && peek().type === "op" && (peek().val === "*" || peek().val === "/")) {
        const op = eat().val;
        const right = parseUnary();
        if (op === "/") {
          if (right.isZero()) throw new RangeError("Division by zero");
          left = left.div(right);
        } else {
          left = left.mul(right);
        }
      }
      return left;
    }
    function parseUnary() {
      if (peek() && peek().type === "op" && (peek().val === "+" || peek().val === "-")) {
        const op = eat().val;
        const v = parseUnary();
        return op === "-" ? v.neg() : v;
      }
      return parsePostfix();
    }
    function parsePostfix() {
      let v = parsePrimary();
      while (peek() && peek().type === "op" && peek().val === "%") {
        eat();
        v = v.div(Rat.of(100));
      }
      return v;
    }
    function parsePrimary() {
      const tk = peek();
      if (!tk) throw new SyntaxError("Incomplete expression");
      if (tk.type === "num") { eat(); return tk.val; }
      if (tk.type === "op" && tk.val === "(") {
        eat();
        const v = parseExpr();
        if (!peek() || peek().val !== ")") throw new SyntaxError("Missing closing parenthesis");
        eat();
        return v;
      }
      throw new SyntaxError("Unexpected token: " + tk.val);
    }

    const res = parseExpr();
    if (pos !== tokens.length) throw new SyntaxError("Unexpected trailing input");
    return {
      exact: res,
      display: res.formatSafe(6),
      rounded2: res.formatSafe(2)
    };
  }

  PM.DimensionMismatchError = DimensionMismatchError;
  PM.SafetyHaltError = SafetyHaltError;
  PM.Rat = Rat;
  PM.Quantity = Quantity;
  PM.UNIT_DEFS = UNIT_DEFS;
  PM.addThousandsCommas = addThousandsCommas;
  PM.dimsToString = dimsToString;
  PM.evalBasicExpr = evalBasicExpr;
})(PatoMath);
