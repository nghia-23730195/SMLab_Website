import test from "node:test";
import assert from "node:assert/strict";
import config from "../next.config";
import {POST} from "../src/app/api/csp-report/route";

test("Default security headers use report-only CSP", async () => {
  assert.equal(config.poweredByHeader, false);
  const [rule] = await config.headers!();
  const headers = new Headers();
  for (const {key,value} of rule.headers) headers.set(key,value);
  assert.equal(rule.source, "/:path*");
  assert.equal(headers.get("X-Frame-Options"), "DENY");
  assert.equal(headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(headers.get("Referrer-Policy"), "strict-origin-when-cross-origin");
  assert.ok(headers.get("Strict-Transport-Security")?.includes("max-age="));
  assert.ok(headers.get("Permissions-Policy")?.includes("camera=()"));
  assert.equal(headers.has("Content-Security-Policy"), false);
  assert.match(headers.get("Content-Security-Policy-Report-Only")!, /report-uri \/api\/csp-report/);
});

test("CSP collector limits payload and redacts private URLs", async t => {
  const log=t.mock.method(console,"warn",()=>{});
  const send=(body:string,type="application/csp-report")=>POST(new Request("http://localhost/api/csp-report",{
    method:"POST",headers:{"Content-Type":type},body
  }));
  const body=JSON.stringify({"csp-report":{"effective-directive":"script-src-elem","document-uri":"https://example.test/?token=secret","blocked-uri":"inline"}});
  assert.equal((await send(body)).status,204);
  assert.equal((await send(body)).status,204);
  assert.equal(log.mock.callCount(),1);
  assert.deepEqual(log.mock.calls[0].arguments,["[CSP report-only]","script-src-elem inline"]);
  assert.equal((await send("bad")).status,400);
  assert.equal((await send("x".repeat(17000))).status,413);
  assert.equal((await send(body,"text/plain")).status,415);
});

