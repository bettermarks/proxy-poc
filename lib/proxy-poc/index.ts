import { ProxyConfig } from "../proxy-poc/configuration";
import { generateNginxConfig } from "../proxy-poc/utils";
import * as fs from "fs";
import * as readline from "readline-sync";

const nginxOutputPath = readline.question("Output-path for nginx config [.]", {
  defaultInput: ".",
});
const configs = [
  ProxyConfig.LOC_TO_LOC,
  ProxyConfig.LOC_TO_PRO,
  ProxyConfig.DE_TO_CI,
  ProxyConfig.DE_TO_PRO,
];

const configIndex = readline.keyInSelect(configs, "Which Proxy Configuration?");

const nginxConfig = generateNginxConfig({
  proxyConfigName: configs[configIndex],
  tlsKeyPath: `${nginxOutputPath}/proxy.loc.key`,
  tlsCertPath: `${nginxOutputPath}/proxy.loc.crt`,
  logsBasePath: `${nginxOutputPath}/log`,
});
!fs.existsSync(`${nginxOutputPath}/log`) &&
  fs.mkdirSync(`${nginxOutputPath}/log`);
fs.writeFileSync(`${nginxOutputPath}/bm-proxy.conf`, nginxConfig);
fs.cpSync("./lib/proxy-poc/proxy.loc.crt", `${nginxOutputPath}/proxy.loc.crt`);
fs.cpSync("./lib/proxy-poc/proxy.loc.key", `${nginxOutputPath}/proxy.loc.key`);
