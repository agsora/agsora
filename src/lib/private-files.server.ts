/** Node-only private file access, imported by the server-only storage module. */
import { constants } from "node:fs";
import { mkdir, open, realpath } from "node:fs/promises";
import { dirname, isAbsolute, resolve, sep } from "node:path";

export const privateFilesConfigured = () => Boolean(process.env.PRIVATE_STORAGE_DIR);
function rootPath(): string {
  const root = process.env.PRIVATE_STORAGE_DIR;
  if (!root || !isAbsolute(root)) throw new Error("An absolute private storage directory is required");
  return resolve(root);
}
function safeKey(key: string): void {
  if (!/^(?:quote-[1-9]\d*|applications|content)\/[a-zA-Z0-9._-]+\.(?:pdf|png|jpg|doc|docx)$/.test(key) || key.includes("..")) throw new Error("Invalid private file key");
}
async function filePath(key: string): Promise<string> {
  safeKey(key);
  const root = rootPath();
  await mkdir(root, { recursive: true, mode: 0o700 });
  const realRoot = await realpath(root);
  const target = resolve(realRoot, key);
  await mkdir(dirname(target), { recursive: true, mode: 0o700 });
  const parent = await realpath(dirname(target));
  if (!parent.startsWith(realRoot + sep)) throw new Error("Private storage boundary violation");
  return target;
}
export async function writePrivateFile(key: string, data: Uint8Array): Promise<void> {
  if (!data.byteLength || data.byteLength > 4 * 1024 * 1024) throw new Error("Invalid private file size");
  const file = await open(await filePath(key), constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL | (constants.O_NOFOLLOW ?? 0), 0o600);
  try { await file.writeFile(data); } finally { await file.close(); }
}
export async function readPrivateFile(key: string): Promise<Uint8Array> {
  const file = await open(await filePath(key), constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    const info = await file.stat();
    if (!info.isFile() || info.size > 32 * 1024 * 1024) throw new Error("Invalid private file");
    return new Uint8Array(await file.readFile());
  } finally { await file.close(); }
}
