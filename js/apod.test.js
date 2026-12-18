// Run: node --test js/apod.test.js
import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchApodImages } from "./apod.js";

globalThis.DOMParser = class {
  parseFromString = (html) => ({ body: { textContent: html.replace(/<[^>]*>/g, "") } });
};

const reply = (body, status = 200) => ({ status, ok: status < 400, json: async () => body });
const day = { date: "2020-01-01", title: "<b>Title</b>", media_type: "image", hdurl: "https://x/a.jpg?w=1", explanation: "Explanation: Text .", permalink: "p" };

test("returns cleaned images, at most count", async () => {
  globalThis.fetch = async () => reply(day);
  const images = await fetchApodImages(3);
  assert.equal(images.length, 3);
  assert.equal(images[0].title, "Title");
  assert.equal(images[0].explanation, "Text.");
  assert.equal(images[0].hdurl, "https://x/a.jpg");
});

test("skips days with no APOD or no image", async () => {
  let n = 0;
  globalThis.fetch = async () => (n++ % 2 ? reply({}, 404) : reply({ ...day, hdurl: "https://x/news-thumbnail.png" }));
  assert.deepEqual(await fetchApodImages(3), []);
});

test("returns an empty list when requests fail", async (t) => {
  t.mock.method(console, "error", () => {});
  globalThis.fetch = async () => reply({}, 500);
  assert.deepEqual(await fetchApodImages(3), []);
});
