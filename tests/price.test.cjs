"use strict";

const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");
const assert = require("node:assert/strict");
const { test } = require("node:test");

// Load the actual browser script's functions without starting the editor.
// Everything after this marker registers browser event listeners.
const source = readFileSync(join(__dirname, "../app.js"), "utf8");
const marker = "const fields = [";
const boundary = source.indexOf(marker);
assert.ok(boundary > 0, "Expected the editor initialization boundary");
const document = { getElementById: () => ({ getContext: () => ({}) }) };
const { parsePrice, calculateDiscount } = runInNewContext(
    source.slice(0, boundary) + "\n({ parsePrice, calculateDiscount })",
    { document }
);

test("accepts plain prices and either decimal separator", () => {
    for (const [input, expected] of [
        ["0", 0], ["0,00", 0], ["15", 15], ["29.99", 29.99],
        ["29,99", 29.99], [" 1.5 ", 1.5], ["001,05", 1.05]
    ]) assert.equal(parsePrice(input), expected, input);
});

test("accepts correctly grouped prices in US, Brazilian and space formats", () => {
    for (const [input, expected] of [
        ["1,234.56", 1234.56], ["1.234,56", 1234.56],
        ["1,234,567.89", 1234567.89], ["1.234.567,89", 1234567.89],
        ["1,234", 1234], ["1.234", 1234],
        ["1 234,56", 1234.56], ["1\u00a0234.56", 1234.56],
        ["1\u202f234\u202f567,89", 1234567.89]
    ]) assert.equal(parsePrice(input), expected, input);
});

test("rejects malformed grouping rather than silently changing the price", () => {
    for (const input of [
        "1,2.34", "1.2,34", "12,34,567.89", "12.34.567,89",
        "1 2", "1 23,45", "1  234", "1\n234", "1,234 567.00"
    ]) assert.equal(parsePrice(input), null, input);
});

test("rejects empty, negative, nonnumeric, malformed and fractional-cent values", () => {
    for (const input of [
        "", " ", "-10", "+10", "NaN", "Infinity", "1e3", "R$ 10",
        ".99", "10.", "1,,00", "00.0001", "12.3456"
    ]) assert.equal(parsePrice(input), null, input);
});

test("rejects values that cannot be represented accurately in integer cents", () => {
    assert.equal(parsePrice("90071992547409.92"), null);
    assert.equal(parsePrice("90071992547409.91"), null);
    assert.equal(parsePrice("1000000000000.01"), 1000000000000.01);
});

test("uses exact cent arithmetic for integer percentage boundaries", () => {
    assert.equal(calculateDiscount(0.14, 0.25), 44);
    assert.equal(calculateDiscount(1.30, 10), 87);
    assert.equal(calculateDiscount(15, 20), 25);
    assert.equal(calculateDiscount(0, 10), 100);
});

test("rounds down genuinely fractional discounts and rejects invalid pairs", () => {
    assert.equal(calculateDiscount(2, 3), 33);
    assert.equal(calculateDiscount(3, 3), 0);
    assert.equal(calculateDiscount(4, 3), 0);
    assert.equal(calculateDiscount(null, 3), 0);
    assert.equal(calculateDiscount(1, null), 0);
    assert.equal(calculateDiscount(0, 0), 0);
    assert.equal(calculateDiscount(-1, 10), 0);
    assert.equal(calculateDiscount(NaN, 10), 0);
});

test("discount matches every integer-cent reference pair up to 200 cents", () => {
    for (let old = 1; old <= 200; old++) {
        for (let current = 0; current <= old; current++) {
            assert.equal(
                calculateDiscount(current / 100, old / 100),
                Math.floor((old - current) * 100 / old),
                `${current} of ${old} cents`
            );
        }
    }
});
