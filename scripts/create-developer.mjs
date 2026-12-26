// Membuat kredensial developer untuk menu "Produk Agsora" di admin.
//   node scripts/create-developer.mjs <email atau username>
// Password diketik sendiri (tidak tampil). Hasilnya ditempel ke environment server, bukan ke repo.
import { randomBytes, scrypt } from "node:crypto";
import { createInterface } from "node:readline";

const username = (process.argv[2] ?? "").trim().toLowerCase();
if (!/^[a-z0-9._-]{3,40}(@[a-z0-9-]+(\.[a-z0-9-]+)+)?$/.test(username)) {
  console.error("Pakai: node scripts/create-developer.mjs <email atau username>  (mis. hello@agsora.tech)");
  process.exit(1);
}

function ask(prompt) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    // sembunyikan ketikan password
    rl._writeToOutput = (s) => rl.output.write(s.startsWith(prompt) ? prompt : "");
    rl.question(prompt, (v) => {
      rl.close();
      process.stdout.write("\n");
      resolve(v);
    });
  });
}

const password = await ask("Password developer (min 12 karakter): ");
if (password.length < 12 || password !== (await ask("Ulangi password: "))) {
  console.error("Password terlalu pendek atau tidak sama.");
  process.exit(1);
}
const salt = randomBytes(16);
const hash = await new Promise((res, rej) => scrypt(password, salt, 64, (e, k) => (e ? rej(e) : res(k))));

const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
let bits = 0;
let value = 0;
let secret = "";
for (const b of randomBytes(20)) {
  value = (value << 8) | b;
  bits += 8;
  while (bits >= 5) {
    secret += A[(value >>> (bits - 5)) & 31];
    bits -= 5;
  }
}

console.log("\nTempel ke environment dashboard (.env.local / server):\n");
console.log(`DEVELOPER_USERNAME=${username}`);
// Next.js expands "$" in .env files, so each "$" is escaped as "\$". In a panel that takes raw values
// (no expansion, e.g. hosting env settings), remove the backslashes.
console.log(`DEVELOPER_PASSWORD_HASH=scrypt\\$${salt.toString("hex")}\\$${hash.toString("hex")}`);
console.log(`DEVELOPER_TOTP_SECRET=${secret}`);
console.log("\nTambahkan ke aplikasi authenticator (kode rahasia di atas, atau URL ini):");
console.log(`otpauth://totp/${encodeURIComponent(`AG·SORA Dashboard:${username}`)}?secret=${secret}&issuer=AG%C2%B7SORA&digits=6&period=30`);
