import { copyFileSync, existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const title: string = "Night shift supervisor, inspecting the 3 a.m. snack inventory.";
const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "cat.jpg");

function outputFolder(): string {
  const envDir = process.env.MAKEFUN_OUTPUT_DIR?.trim();
  if (envDir) return envDir;
  try {
    mkdirSync("/output", { recursive: true });
    return "/output";
  } catch {
    return join(process.cwd(), "output");
  }
}

if (!existsSync(source)) throw new Error(`missing source image: ${source}`);
const before = statSync(source);
if (!before.isFile()) throw new Error("cat.jpg is not a regular file");
if (before.size < 1024) throw new Error(`cat.jpg looks truncated: ${before.size} bytes`);

const folder = outputFolder();
mkdirSync(folder, { recursive: true });
const imageOut = join(folder, "entry.jpg");
copyFileSync(source, imageOut);
const after = statSync(imageOut);
if (after.size !== before.size) {
  throw new Error(`copy size mismatch: ${before.size} -> ${after.size}`);
}
if (title.includes("\n") || title.length > 120) {
  throw new Error("title must be one short line");
}
writeFileSync(join(folder, "entry.txt"), title + "\n", "utf8");
console.log(`copied cat.jpg (${before.size} bytes) to ${imageOut}`);
console.log(`title: ${title}`);
