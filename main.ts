import { ProxyConfig } from "./lib/proxy-poc/configuration";
import { NginxProxy } from "./lib/proxy-poc/nginx-proxy";
import { App } from "cdk8s";

const nginxProxyApp = new App({ outdir: "dist/nginx-proxy" });
const nginxConfigName = process.env.PROXY_CONFIG_NAME as ProxyConfig;
if (!Object.values(ProxyConfig).includes(nginxConfigName)) {
  console.error(
    `Please provide one of the values ${Object.values(
      ProxyConfig,
    )} in environment variable PROXY_CONFIG_NAME`,
  );
  process.exit(1);
}
new NginxProxy(nginxProxyApp, "nginx-proxy-poc", {
  proxyConfigName: nginxConfigName,
  namespace: "proxy-poc",
});
nginxProxyApp.synth();
