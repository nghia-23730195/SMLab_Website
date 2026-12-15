import test from "node:test";
import assert from "node:assert/strict";
import {projects, tracks} from "../src/lib/stem-projects";
import {projectPoster} from "../src/components/ProjectResources";

test("Each project has a unique code and an A3 poster with its own illustration",()=>{
  assert.equal(new Set(projects.map(p=>p.code)).size, projects.length);
  for(const track of Object.keys(tracks)){
    assert.ok(projects.some(p=>p.kind===track));
  }
  for(const p of projects){
    assert.ok(p.code.startsWith(p.kind+"-"));
    const poster=projectPoster(p);
    assert.match(poster, /width="297mm" height="420mm"/);
    assert.ok(poster.includes(p.code) && poster.includes(p.figure));
    assert.match(poster,/Chưa có kết quả thực nghiệm/);
  }
});
