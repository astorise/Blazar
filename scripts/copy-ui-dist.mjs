import { cp, mkdir, rm } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const uiDist = resolve(root, "ui", "dist");
const faasStatic = resolve(root, "faas", "static");

await rm(faasStatic, { recursive: true, force: true });
await mkdir(faasStatic, { recursive: true });
await cp(uiDist, faasStatic, { recursive: true });

console.log(`Copied ${uiDist} to ${faasStatic}`);
