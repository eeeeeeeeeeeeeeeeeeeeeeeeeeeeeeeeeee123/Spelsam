// Turns Blender output into the scripts the game loads.
//   node pack.mjs tex rock grass ...          tiling textures  -> assets/ch7/tex_<name>.js
//   node pack.mjs models <pack> <glb> [json] [--img name=file ...]
import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { execFileSync } from "child_process";
const req = createRequire(process.env.JSBUILD || "/home/user/jsbuild/");
const { NodeIO } = await import(req.resolve("@gltf-transform/core"));
const { ALL_EXTENSIONS, EXTMeshoptCompression } = await import(req.resolve("@gltf-transform/extensions"));
const { dedup, weld, quantize, reorder, prune } = await import(req.resolve("@gltf-transform/functions"));
const { MeshoptEncoder, MeshoptDecoder } = await import(req.resolve("meshoptimizer"));
const OUT = process.env.C7_OUT || "/home/user/blend/out";
const DST = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../assets");
const PY = process.env.BPY || "/home/user/blend/v3.13/bin/python";
const dir = (n) => path.join(DST, /^(tex_|sky_)?b_/.test(n) ? "ch10" : /^(tex_|sky_)?z_/.test(n) ? "ch8" : /^(tex_|sky_)?r_/.test(n) ? "ch9" : "ch7");

function webp(src, q, size) {
  const t = `/tmp/c7_${process.pid}_${Math.random().toString(36).slice(2)}.webp`;
  const code = `from PIL import Image\nim=Image.open(${JSON.stringify(src)})\nim=im.convert('RGBA' if 'A' in im.getbands() else 'RGB')\nim=im.resize((${size || 0} or im.width, int(im.height*(${size || 0} or im.width)/im.width)), Image.LANCZOS)\nim.save(${JSON.stringify(t)},quality=${q},method=6,use_sharp_yuv=True,exact=True)`;
  execFileSync(PY, ["-I", "-c", code]);
  const b = fs.readFileSync(t);
  fs.unlinkSync(t);
  return b.toString("base64");
}
const write = (name, o) => {
  const s = `C7PACK(${JSON.stringify(name)},${JSON.stringify(o)});\n`;
  fs.writeFileSync(path.join(dir(name), name + ".js"), s);
  console.log("PACK", name, Math.round(s.length / 1024), "KB");
};

const [kind, ...a] = process.argv.slice(2);
if (kind === "tex") {
  for (const n of a) write("tex_" + n, { img: { c: webp(`${OUT}/tex/${n}_c.png`, 80), n: webp(`${OUT}/tex/${n}_n.png`, 84) } });
} else if (kind === "models") {
  const [pack, glb, ...rest] = a;
  const o = {};
  if (glb && glb !== "-") {
    await MeshoptEncoder.ready;
    const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });
    const doc = await io.read(glb.includes("/") ? glb : `${OUT}/${glb}.glb`);
    doc.setLogger({ debug() {}, info() {}, warn() {}, error: console.error });
    // positions stay floats, so that every object keeps its own origin
    await doc.transform(dedup(), weld(), reorder({ encoder: MeshoptEncoder, target: "size" }), quantize({ pattern: /^(COLOR|NORMAL|_)/, quantizeColor: 8, quantizeNormal: 10 }));
    doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
    o.glb = Buffer.from(await io.writeBinary(doc)).toString("base64");
  }
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === "--img") {
      while (rest[i + 1]) {
        const [n, f, q, s] = rest[++i].split("=")[1] ? [rest[i].split("=")[0], ...rest[i].split("=")[1].split(":")] : [];
        (o.img ||= {})[n] = webp(f.includes("/") ? f : `${OUT}/img/${f}`, +q || 82, +s || 0);
      }
    } else o.json = { ...(o.json || {}), ...JSON.parse(fs.readFileSync(rest[i].includes("/") ? rest[i] : `${OUT}/${rest[i]}`, "utf8")) };
  }
  write(pack, o);
}
