import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { randomUUID } from "node:crypto";
import { register } from "../registration.js";

test("registration server and Apps Script contract", async t => {
  process.env.REGISTRATION_SCRIPT_URL = "https://script.google.com/macros/s/test/exec";
  process.env.REGISTRATION_SCRIPT_KEY = randomUUID();
  const rows = [];
  const files = [];
  const sheet = {
    getLastRow: () => rows.length + 1,
    getRange: () => ({
      createTextFinder: id => ({ matchEntireCell: () => ({ findNext: () => rows.find(row => row[9] === id) }) }),
    }),
    appendRow: row => rows.push(row),
  };
  const folder = {
    getFilesByName: () => ({ hasNext: () => false }),
    createFile: blob => { files.push(blob); return { getUrl: () => "https://drive.google.com/test" }; },
  };
  const script = runInNewContext(readFileSync(new URL("Code.gs", import.meta.url), "utf8") + "\ndoPost", {
    PropertiesService: { getScriptProperties: () => ({ getProperty: key => process.env[key] }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    SpreadsheetApp: { openById: () => ({ getSheetByName: () => sheet }), flush() {} },
    DriveApp: { getFolderById: () => folder },
    Utilities: { base64Decode: str => Buffer.from(str, "base64"), newBlob: bytes => bytes },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: json => ({ setMimeType: () => JSON.parse(json) }) },
  });
  const fake = t.mock.method(globalThis, "fetch", async (_, { body }) =>
    Response.json(script({ postData: { contents: body } })));
  const open = async () => ({ registrationMode: "open" });
  const data = {
    name: "=test", email: "demo@example.org", whatsapp: "+919999999999", year: "2",
    branch: "CSE", rollNumber: "001", registrationNumber: "002", id: randomUUID(),
    type: "image/png", image: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  };
  assert.equal((await register({ ...data, name: "" }, open))[0], 400);
  assert.equal((await register({ ...data, image: "bad" }, open))[0], 400);
  assert.equal((await register(data, async () => ({ registrationMode: "closed" })))[0], 403);
  assert.equal(fake.mock.callCount(), 0);
  assert.equal(script({ postData: { contents: JSON.stringify(data) } }).saved, false);
  for (let i = 0; i < 2; i++) assert.deepEqual(await register(data, open), [200, { saved: true }]);
  assert.equal(rows.length, 1);
  assert.equal(files.length, 1);
  assert.equal(rows[0][1], "'=test");
  assert.equal(rows[0][6], "'001");
  assert.equal(rows[0][8], "https://drive.google.com/test");
  fake.mock.mockImplementation(async () => new Response("Sign in"));
  assert.equal((await register(data, open))[0], 502);
  delete process.env.REGISTRATION_SCRIPT_KEY;
  assert.equal((await register(data, open))[0], 503);
});
