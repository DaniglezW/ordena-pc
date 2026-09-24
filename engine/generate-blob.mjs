import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const start = "<<<ORGANIZADOR_CONFIG_V1>>>";
const end = "<<<END_ORGANIZADOR_CONFIG_V1>>>";
const pad = " ".repeat(8192);
const value = start + pad + end;

const cs = [
  "public static class ConfigBlob",
  "{",
  '    public const string Value = "' + value + '";',
  "}",
  "",
].join("\n");

const target = join(dirname(fileURLToPath(import.meta.url)), "ConfigBlob.cs");
writeFileSync(target, cs, "utf8");
console.log("ConfigBlob.cs listo (" + value.length + " caracteres)");
