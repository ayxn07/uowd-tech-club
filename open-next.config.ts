import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// The site is static: every page is prerendered at build time and nothing
// revalidates, so the read-only Workers Static Assets cache is all it needs
// (no R2 bucket, queue or tag cache). Cache interception is left off, as it
// does not work with PPR, which `cacheComponents` turns on.
// See https://opennext.js.org/cloudflare/caching
export default defineCloudflareConfig({
	incrementalCache: staticAssetsIncrementalCache,
});
