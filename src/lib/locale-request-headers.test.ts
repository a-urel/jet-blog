import { describe, expect, it } from "vitest";

import { localeRequestHeader } from "./interface-locales";
import { localeRequestHeaders } from "./locale-request-headers";

describe("localeRequestHeaders", () => {
  it("leaves page renders untouched so cached pages stay servable", () => {
    const headers = new Headers({ accept: "text/html" });

    expect(localeRequestHeaders("GET", headers, "en")).toBeNull();
    expect(localeRequestHeaders("HEAD", headers, "en")).toBeNull();
  });

  it("removes a client-sent locale header from a page render", () => {
    const headers = new Headers({ [localeRequestHeader]: "de", accept: "text/html" });
    const result = localeRequestHeaders("GET", headers, "en");

    expect(result?.has(localeRequestHeader)).toBe(false);
    expect(result?.get("accept")).toBe("text/html");
  });

  it("sets the resolved locale for Server Action requests", () => {
    const result = localeRequestHeaders("POST", new Headers(), "en");

    expect(result?.get(localeRequestHeader)).toBe("en");
  });

  it("overwrites a client-sent locale header on Server Action requests", () => {
    const headers = new Headers({ [localeRequestHeader]: "de" });

    expect(localeRequestHeaders("POST", headers, "tr")?.get(localeRequestHeader)).toBe("tr");
    expect(headers.get(localeRequestHeader)).toBe("de");
  });
});
