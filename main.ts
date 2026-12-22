// Cat on the night shift — make.fun one-image entry.
// Copies the bundled 1024x1024 JPEG to $MAKEFUN_OUTPUT_DIR/entry.jpg,
// then reads it back and asserts magic bytes, size and exact equality.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(here, "cat.jpg");

function assertJpeg(buf: Buffer, label: string): void {
  if (buf.length < 10_000) {
    throw new Error(`${label} is suspiciously small: ${buf.length} bytes`);
  }
  const soi = buf[0] === 0xff && buf[1] === 0xd8;
  const eoi = buf[buf.length - 2] === 0xff && buf[buf.length - 1] === 0xd9;
  if (!soi || !eoi) {
    throw new Error(`${label} is not a well-formed JPEG (SOI=${soi}, EOI=${eoi})`);
  }
}

function main(): void {
  let outDir =
    process.env.MAKEFUN_OUTPUT_DIR && process.env.MAKEFUN_OUTPUT_DIR.length > 0
      ? process.env.MAKEFUN_OUTPUT_DIR
      : "/output";
  try {
    mkdirSync(outDir, { recursive: true });
  } catch {
    outDir = process.cwd();
  }

  const image = readFileSync(SOURCE);
  assertJpeg(image, "cat.jpg");

  const target = join(outDir, "entry.jpg");
  writeFileSync(target, image);

  // Read-back verification: bytes on disk must match the source exactly.
  const back = readFileSync(target);
  assertJpeg(back, "entry.jpg");
  if (!back.equals(image)) {
    throw new Error("read-back mismatch: entry.jpg differs from cat.jpg");
  }
  console.log(`wrote ${target} (${back.length} bytes, JPEG verified)`);
}

main();
