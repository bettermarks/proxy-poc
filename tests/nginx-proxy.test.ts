import { ProxyConfig } from "../lib/proxy-poc/configuration";
import { NginxProxy } from "../lib/proxy-poc/nginx-proxy";
import { Testing } from "cdk8s";

describe("NginxProxy", () => {
  test("should match with snapshot for DE_TO_CI", () => {
    const app = Testing.app();
    const chart = new NginxProxy(app, "test-chart", {
      proxyConfigName: ProxyConfig.DE_TO_CI,
      namespace: "proxy-poc",
    });
    const results = Testing.synth(chart);
    expect(results).toMatchSnapshot();
  });
  test("should match with snapshot for DE_TO_PRO", () => {
    const app = Testing.app();
    const chart = new NginxProxy(app, "test-chart", {
      proxyConfigName: ProxyConfig.DE_TO_PRO,
      namespace: "proxy-poc",
    });
    const results = Testing.synth(chart);
    expect(results).toMatchSnapshot();
  });
});
