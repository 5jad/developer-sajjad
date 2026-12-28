import { missingContent } from "../lib/content.ts";

const missing = missingContent();
if (missing.length > 0) {
  console.error(`Not ready to deploy. Fill in lib/content.ts: ${missing.join(", ")}`);
  process.exit(1);
}
console.log("Content is complete.");
