import { describe, expect, it } from "vitest";

import { cloudflareDeployment } from "./cloudflare-deployment";

describe("cloudflareDeployment", () => {
  it("falls back to the template name and no custom domain", () => {
    expect(cloudflareDeployment({})).toEqual({
      workerName: "jet-blog",
      cacheBucket: "jet-blog-cache",
      domains: [],
    });
    expect(
      cloudflareDeployment({
        CLOUDFLARE_WORKER_NAME: "  ",
        CLOUDFLARE_WORKER_DOMAINS: " ",
      }).workerName,
    ).toBe("jet-blog");
  });

  it("derives the cache bucket from the Worker name", () => {
    expect(
      cloudflareDeployment({ CLOUDFLARE_WORKER_NAME: " example-blog " }),
    ).toMatchObject({
      workerName: "example-blog",
      cacheBucket: "example-blog-cache",
    });
  });

  it("rejects names Cloudflare or R2 would not accept", () => {
    for (const name of [
      "Example",
      "-blog",
      "blog-",
      "my_blog",
      "my blog",
      "a".repeat(58),
    ]) {
      expect(() =>
        cloudflareDeployment({ CLOUDFLARE_WORKER_NAME: name }),
      ).toThrow("CLOUDFLARE_WORKER_NAME");
    }
    expect(
      cloudflareDeployment({ CLOUDFLARE_WORKER_NAME: "a".repeat(57) })
        .cacheBucket,
    ).toHaveLength(63);
  });

  it("normalizes and deduplicates the domain list", () => {
    expect(
      cloudflareDeployment({
        CLOUDFLARE_WORKER_DOMAINS:
          "Example.org, www.example.org,,example.org",
      }).domains,
    ).toEqual(["example.org", "www.example.org"]);
  });

  it("rejects anything that is not a bare hostname", () => {
    for (const domain of [
      "https://example.org",
      "example.org/blog",
      "example.org:8443",
      "localhost",
      "*.example.org",
      "exa mple.org",
    ]) {
      expect(() =>
        cloudflareDeployment({ CLOUDFLARE_WORKER_DOMAINS: domain }),
      ).toThrow("CLOUDFLARE_WORKER_DOMAINS");
    }
  });
});
