import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db } from "./index";
import { runSeed } from "./seed";

async function deployInit() {
  console.info("Running Drizzle migrations...");
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.info("Migrations applied. Running idempotent seed...");
  await runSeed();
  console.info("Deploy initialization complete.");
  process.exit(0);
}

deployInit().catch((err) => {
  console.error("Deploy initialization failed:", err);
  process.exit(1);
});
