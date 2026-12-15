import { build } from "esbuild"
import { copyFile, mkdir } from "node:fs/promises"

const dir = "public/print-worker"
await mkdir(dir, {recursive:true})
await build({
  entryPoints:["src/workers/print.ts"], bundle:true, minify:true,
  platform:"browser", target:"es2022", outfile:dir+"/model.js"
})
for (const name of ["occt-import-js.js","occt-import-js.wasm","license.occt.txt","license.occt-import-js.txt"]) {
  await copyFile("node_modules/occt-import-js/dist/"+name, dir+"/"+name)
}
