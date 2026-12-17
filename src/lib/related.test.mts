import assert from "node:assert/strict";
import { test } from "node:test";

import { pickRelated } from "./related.ts";

const cards = (slugs: string[]) => slugs.map((slug) => ({ slug }));
const pick = (own: string[], incoming: string[]) =>
  pickRelated("octopus", cards(own), cards(incoming)).map((c) => c.slug);

test("no matches gives no suggestions", () => assert.deepEqual(pick([], []), []));
test("fewer than three are not padded", () => assert.deepEqual(pick(["squid"], []), ["squid"]));
test("stops at three, best first", () =>
  assert.deepEqual(pick(["a", "b", "c", "d"], ["e"]), ["a", "b", "c"]));
test("incoming links fill empty slots after own picks", () =>
  assert.deepEqual(pick(["a"], ["b", "c", "d"]), ["a", "b", "c"]));
test("an article linked both ways appears once", () =>
  assert.deepEqual(pick(["a", "b"], ["a", "c"]), ["a", "b", "c"]));
test("never suggests itself", () =>
  assert.deepEqual(pick(["octopus"], ["octopus", "a"]), ["a"]));
