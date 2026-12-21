// Per-deployment Cloudflare settings, read by cloudflare.config.ts. The
// template fixes no Worker name or domain (D5): each deployment names its own
// in the environment, so two sites built from this repository never share a
// Worker or a cache bucket.

export const defaultWorkerName = "jet-blog";

// The cache bucket is named "<worker>-cache". R2 allows 63 characters.
const cacheBucketSuffix = "-cache";
const maxWorkerNameLength = 63 - cacheBucketSuffix.length;

const workerNamePattern = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;
const hostnamePattern =
  /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export type CloudflareDeployment = {
  workerName: string;
  cacheBucket: string;
  domains: string[];
};

export function cloudflareDeployment(
  env: Record<string, string | undefined> = process.env,
): CloudflareDeployment {
  const workerName = env.CLOUDFLARE_WORKER_NAME?.trim() || defaultWorkerName;

  if (
    workerName.length > maxWorkerNameLength ||
    !workerNamePattern.test(workerName)
  ) {
    throw new Error(
      `CLOUDFLARE_WORKER_NAME must be at most ${maxWorkerNameLength} lowercase letters, digits, and inner hyphens.`,
    );
  }

  const domains = (env.CLOUDFLARE_WORKER_DOMAINS ?? "")
    .split(",")
    .map((domain) => domain.trim().toLowerCase())
    .filter(Boolean);

  for (const domain of domains) {
    if (!hostnamePattern.test(domain)) {
      throw new Error(
        "CLOUDFLARE_WORKER_DOMAINS must be a comma-separated list of hostnames without a scheme, port, or path.",
      );
    }
  }

  return {
    workerName,
    cacheBucket: `${workerName}${cacheBucketSuffix}`,
    domains: [...new Set(domains)],
  };
}
