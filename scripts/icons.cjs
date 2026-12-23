// Regenerates favicon.ico and PNG icons from public/brand/monogram.svg
const sharp = require("sharp"), fs = require("fs");
(async () => {
  const src = "public/brand/monogram.svg", at = (z) => sharp(src, { density: 400 }).resize(z).png().toBuffer();
  const sizes = [16, 32, 48], pngs = await Promise.all(sizes.map(at));
  const head = Buffer.alloc(6); head.writeUInt16LE(1, 2); head.writeUInt16LE(3, 4);
  let off = 6 + 48;
  const dir = pngs.map((p, k) => { const e = Buffer.alloc(16); e[0] = e[1] = sizes[k]; e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(p.length, 8); e.writeUInt32LE(off, 12); off += p.length; return e; });
  fs.writeFileSync("src/app/favicon.ico", Buffer.concat([head, ...dir, ...pngs]));
  fs.writeFileSync("src/app/apple-icon.png", await at(180));
  for (const z of [192, 512]) fs.writeFileSync(`public/brand/icon-${z}.png`, await at(z));
})();
