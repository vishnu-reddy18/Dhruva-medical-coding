import { UAParser } from "ua-parser-js";

export function parseUserAgent(userAgent: string | undefined) {
  const parser = new UAParser(userAgent);

  const browser = parser.getBrowser();
  const os = parser.getOS();
  const device = parser.getDevice();

  return {
    browser:
      browser.name && browser.version
        ? `${browser.name} ${browser.version}`
        : browser.name || "Unknown",

    device: device.type
      ? `${device.vendor || ""} ${device.model || ""} ${device.type}`.trim()
      : "Desktop",

    os:
      os.name && os.version ? `${os.name} ${os.version}` : os.name || "Unknown",
  };
}
