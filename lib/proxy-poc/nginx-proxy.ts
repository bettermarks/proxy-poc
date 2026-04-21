import {
  IntOrString,
  KubeConfigMap,
  KubeDeployment,
  KubeService,
  Quantity,
} from "../../imports/k8s";
import {
  PROXY_HTTP_PORT,
  PROXY_HTTPS_PORT,
  ProxyConfig,
} from "./configuration";
import { generateNginxConfig } from "./utils";
import { Chart, ChartProps } from "cdk8s";
import { ServiceType } from "cdk8s-plus-34";
import { Construct } from "constructs";
import { readFileSync } from "node:fs";

interface NginxProxyProps extends ChartProps {
  proxyConfigName: ProxyConfig;
}

export class NginxProxy extends Chart {
  constructor(scope: Construct, id: string, props: NginxProxyProps) {
    super(scope, id, props);
    const { proxyConfigName, namespace } = props;
    const serverBlock = generateNginxConfig({
      proxyConfigName,
      logsBasePath: "/var/log/nginx",
      tlsCertPath: "/etc/nginx/conf.d/server.crt",
      tlsKeyPath: "/etc/nginx/conf.d/server.key",
    });
    const labels = { app: proxyConfigName };

    const nginxConfigMap = new KubeConfigMap(this, "nginx-config", {
      data: {
        "default.conf": serverBlock,
        "server.crt": readFileSync(
          "./lib/proxy-poc/proxy.loc.crt",
          "utf-8",
        ).toString(),
        "server.key": readFileSync(
          "./lib/proxy-poc/proxy.loc.key",
          "utf-8",
        ).toString(),
      },
      metadata: {
        labels,
        namespace,
        name: proxyConfigName,
      },
    });

    new KubeDeployment(this, "nginx-proxy", {
      metadata: {
        namespace,
        labels,
        name: proxyConfigName,
      },
      spec: {
        selector: {
          matchLabels: labels,
        },
        strategy: {
          rollingUpdate: {
            maxSurge: IntOrString.fromNumber(1),
            maxUnavailable: IntOrString.fromNumber(0),
          },
        },
        template: {
          metadata: {
            labels,
            namespace,
          },
          spec: {
            volumes: [
              {
                name: nginxConfigMap.name,
                configMap: {
                  name: nginxConfigMap.name,
                },
              },
            ],
            containers: [
              {
                image: "nginx:1.28.2",
                name: "nginx",
                resources: {
                  requests: {
                    cpu: Quantity.fromNumber(0.01),
                    memory: Quantity.fromString("256Mi"),
                  },
                  limits: {
                    cpu: Quantity.fromNumber(0.1),
                    memory: Quantity.fromString("256Mi"),
                  },
                },
                env: [
                  {
                    name: "NGINX_ENTRYPOINT_WORKER_PROCESSES_AUTOTUNE",
                    value: "1",
                  },
                ],
                ports: [
                  {
                    containerPort: PROXY_HTTP_PORT,
                    name: "http",
                  },
                  {
                    containerPort: PROXY_HTTPS_PORT,
                    name: "https",
                  },
                ],
                volumeMounts: [
                  {
                    name: nginxConfigMap.name,
                    mountPath: "/etc/nginx/conf.d",
                  },
                ],
              },
            ],
          },
        },
      },
    });
    new KubeService(this, "nginx", {
      metadata: {
        labels,
        namespace,
        name: proxyConfigName,
      },
      spec: {
        selector: labels,
        type: ServiceType.CLUSTER_IP,
        ports: [
          {
            name: "http",
            port: PROXY_HTTP_PORT,
            targetPort: IntOrString.fromNumber(PROXY_HTTP_PORT),
          },
          {
            name: "https",
            port: PROXY_HTTPS_PORT,
            targetPort: IntOrString.fromNumber(PROXY_HTTPS_PORT),
          },
        ],
      },
    });
  }
}
