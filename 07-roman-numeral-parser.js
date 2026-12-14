'use strict';

/**
 * @file 07-roman-numeral-parser.js
 * @description Bidirectional Roman numeral converter (1..3999) with strict
 * validation: non-canonical forms such as IIII, VV, IC, or repeated
 * subtractive pairs are rejected. Run with
 * `node 20-unique-codes/07-roman-numeral-parser.js`.
 */

/** Value of each Roman symbol. @type {Object<string, number>} */
const VALUES = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

/**
 * Canonical-form regular expression: thousands, hundreds, tens, units,
 * each in its only legal shape. Matches the empty string, handled separately.
 * @type {RegExp}
 */
const CANONICAL = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;

/** Greedy decomposition table (descending) for integer -> numeral. @type {Array<[number, string]>} */
const TABLE = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'],
  [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'],
  [5, 'V'], [4, 'IV'], [1, 'I'],
];

/**
 * Convert an integer to a Roman numeral.
 * @param {number} value - Integer in [1, 3999].
 * @returns {string} Canonical Roman numeral.
 */
function toRoman(value) {
  if (!Number.isInteger(value) || value < 1 || value > 3999) {
    throw new RangeError('value must be an integer between 1 and 3999');
  }
  let remaining = value;
  let result = '';
  for (const [amount, symbol] of TABLE) {
    while (remaining >= amount) { result += symbol; remaining -= amount; }
  }
  return result;
}

/**
 * Parse a Roman numeral with strict canonical validation.
 * @param {string} numeral - Numeral such as "MMXXVI" (case-insensitive input is normalised).
 * @returns {number} Integer value in [1, 3999].
 */
function fromRoman(numeral) {
  if (typeof numeral !== 'string') throw new TypeError('numeral must be a string');
  const text = numeral.trim().toUpperCase();
  if (text.length === 0 || !CANONICAL.test(text)) {
    throw new SyntaxError(`invalid or non-canonical Roman numeral: ${JSON.stringify(numeral)}`);
  }
  let total = 0;
  for (let i = 0; i < text.length; i++) {
    const current = VALUES[text[i]];
    const next = i + 1 < text.length ? VALUES[text[i + 1]] : 0;
    total += current < next ? -current : current;
  }
  // Defence in depth: the parsed value must round-trip to the same numeral.
  if (toRoman(total) !== text) {
    throw new SyntaxError(`non-canonical Roman numeral: ${JSON.stringify(numeral)}`);
  }
  return total;
}

/**
 * Demo entry point printed when run directly with Node.js.
 * @returns {void}
 */
function main() {
  const samples = [1, 4, 9, 44, 58, 1994, 2026, 3999];
  console.log('=== Roman numerals ===');
  for (const n of samples) {
    const roman = toRoman(n);
    console.log(`${n} -> ${roman} -> ${fromRoman(roman)}`);
  }
  const invalid = ['IIII', 'VV', 'IC', 'MMMM', 'XLXL', 'ABC', ''];
  console.log('\nRejected as invalid/non-canonical:');
  for (const bad of invalid) {
    try {
      const value = fromRoman(bad);
      console.log(`  ${JSON.stringify(bad)} -> ${value}  (UNEXPECTED)`);
    } catch (err) {
      console.log(`  ${JSON.stringify(bad)} -> rejected (${err.message})`);
    }
  }
}

if (require.main === module) main();

module.exports = { VALUES, toRoman, fromRoman };
