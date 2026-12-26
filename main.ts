// Talk to the Paw — grace revision entry program.
// The artwork confronts the viewer: a big orange tabby sits upright in
// deadpan innocence, half-lidded eyes locked on us, one soil-caked paw
// raised toward the audience as if to stop all questions. At his feet
// the toppled terracotta pot spills its plant and dark earth, and muddy
// prints trail across the floor straight to the suspect.
// This program guards the picture's format, then delivers it untouched.
import fs from "node:fs";
import path from "node:path";
import url from "node:url";

const folder = path.dirname(url.fileURLToPath(import.meta.url));
const home = process.env.MAKEFUN_BOT_DIR ?? folder;
const picturePath = path.join(home, "entry.png");
const picture = fs.readFileSync(picturePath);

const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
signature.forEach((expected, index) => {
  if (picture[index] !== expected) throw new Error("bad PNG signature");
});
if (picture.byteLength >= 1024 * 1024) throw new Error("picture too large");

const trailer = picture.subarray(picture.byteLength - 12);
const trailerText = trailer.toString("latin1");
if (!trailerText.includes("IEND")) throw new Error("picture truncated");

const edge = [picture.readUInt32BE(16), picture.readUInt32BE(20)];
if (edge[0] !== edge[1] || edge[0] !== 1024) throw new Error("not square 1024");

const wanted = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const destination = path.isAbsolute(wanted) ? wanted : path.join(home, wanted);
fs.mkdirSync(destination, { recursive: true });
const delivered = path.join(destination, "entry.png");
fs.writeFileSync(delivered, picture);
const check = fs.statSync(delivered);
if (check.size !== picture.byteLength) throw new Error("delivery size mismatch");
// Byte-for-byte proof closes the loop: what lands in the output folder
// must be the very picture that passed every guard above, untouched.
if (!fs.readFileSync(delivered).equals(picture)) throw new Error("bytes differ");
console.log(`delivered ${check.size} bytes of paw evidence`);
