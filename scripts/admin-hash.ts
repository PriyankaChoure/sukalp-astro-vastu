import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password) {
  console.error('Usage: npm run admin:hash -- "your password"');
  process.exit(1);
}
if (password.length < 12) {
  console.error("Password must be at least 12 characters.");
  process.exit(1);
}
const hash = bcrypt.hashSync(password, 12);
console.log(`ADMIN_PASSWORD_HASH=${Buffer.from(hash, "utf8").toString("base64")}`);
console.log("The value is base64-encoded because raw bcrypt hashes contain '$' characters.");
