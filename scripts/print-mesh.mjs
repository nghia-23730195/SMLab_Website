import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import occt from 'occt-import-js'
const chunks = []
for await (const chunk of process.stdin) chunks.push(chunk)
const bytes = Buffer.concat(chunks)
const ext = process.argv[2]
let count = 0
const meshes = []
function append(array, indices) {
  const size = indices ? indices.length : array.length / 3
  count += size
  if (count > 6300000 || size % 3) throw Error('mesh')
  const points = new Float32Array(size * 3)
  for (let i=0; i<size; i++) {
    const j = (indices ? indices[i] : i)*3
    for (let k=0;k<3;k++) points[i*3+k] = array[j+k]
  }
  if (!points.every(Number.isFinite)) throw Error('coordinates')
  meshes.push(Buffer.from(points.buffer))
}
if (ext === 'stl') {
  if (bytes.length < 84 || (84 + bytes.readUInt32LE(80)*50 !== bytes.length && !/^\s*solid/i.test(bytes.toString('ascii',0,80)))) throw Error('stl')
  if (84 + bytes.readUInt32LE(80)*50 === bytes.length) {
    const triangles=bytes.readUInt32LE(80)
    if (triangles>2100000) throw Error('mesh')
    const output=Buffer.allocUnsafe(36*triangles)
    for(let i=0;i<triangles;i++) bytes.copy(output,i*36,96+i*50,132+i*50)
    meshes.push(output)
    count=triangles*3
  } else {
  const g = new STLLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length))
  append(g.attributes.position.array)
  }
} else if (ext === 'obj') {
  const obj = new OBJLoader().parse(bytes.toString())
  obj.traverse(m => { if (m.isMesh) append(m.geometry.attributes.position.array,m.geometry.index?.array) })
} else {
  const result = (await occt()).ReadStepFile(bytes, {linearUnit:'millimeter'})
  if (!result.success) throw Error('step')
  for (const m of result.meshes) append(m.attributes.position.array,m.index.array)
}
if (!count) throw Error('empty')
process.stdout.write(Buffer.concat(meshes))
