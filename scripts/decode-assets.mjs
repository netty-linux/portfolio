// As imagens vivem no repo como texto base64 (o push pelo conector só
// aceita UTF-8). Este script restaura os .webp antes do build.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const srcDir = "src/assets-b64";
for (const name of readdirSync(srcDir)) {
  if (!name.endsWith(".b64")) continue;
  const rel = name.slice(0, -4).replaceAll("__", "/");
  const dest = join("src/assets", rel);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, Buffer.from(readFileSync(join(srcDir, name), "utf8"), "base64"));
  console.log("asset restaurado:", dest);
}
