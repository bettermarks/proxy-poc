# Proxy PoC

This Proof of Concept (PoC) demonstrates a proxy service that acts as a mediator for requests between clients/end users and Bettermarks. The main goals are to enhance data privacy by, avoid IP exposure to CDN, and provide test configurations for _bettermarks.loc_ and _bettermarks.de_ host domains.

This is a cdk8s-based solution that generates Kubernetes manifests for nginx. To deploy, we have two options:

## Workflow:

- Use the workflow with the name [Proxy POC](https://github.com/bettermarks/bm-operations/actions/workflows/deploy-proxy-poc.yml)
- Select one of the options:
  - de_to_ci
  - de_to_pro
- Use [Testing](#Testing) Section below to verify it works

## Manaul Deployment

- Steps to deploy from your local machine.

### Manual Deployment Prerequisites

- Node.js LTS
- Kubernetes cluster (tested with Docker Desktop)
- kubectl
- Terraform (for Cloudflare tunnel and Kubernetes secret deployment)
- AWS credentials for ops account

### Deploying Tunnel config in Cloudflare account & creating secrets for tunnel

- The tunnel is necessary only for testing with bettermarks.de host domain.
- The tunnel can be deployed for one of the proxy configs:
  - de_to_ci
  - de_to_pro
- Initialize cdktf in `cdktf` folder:

```bash
npm ci
npm run get
```

- Check if tunnel already exits with correct parameters:
  - Tunnel for de domain to proxy domains from ci00 environment:
    - `AWS_PROFILE=bm-ops-admin SEGMENT=ci00 PROXY_CONFIG_NAME=de-to-ci npm run cdktf diff de-to-ci-proxy-poc-cloudflare-tunnel`
  - Tunnel for de domain to proxy domains from pro00 environment
    - `AWS_PROFILE=bm-ops-admin SEGMENT=ci00 PROXY_CONFIG_NAME=de-to-pro npm run cdktf diff de-to-pro-proxy-poc-cloudflare-tunnel`
- If it doesn't exist, please deploy the tunnel:
  - Tunnel for de domain to proxy domains from ci00 environment:
    - `AWS_PROFILE=bm-ops-admin SEGMENT=ci00 PROXY_CONFIG_NAME=de-to-ci npm run cdktf deploy de-to-ci-proxy-poc-cloudflare-tunnel -- --ignore-missing-stack-dependencies`
  - Tunnel for de domain to proxy domains from pro00 environment
    - `AWS_PROFILE=bm-ops-admin SEGMENT=ci00 PROXY_CONFIG_NAME=de-to-pro npm run cdktf deploy de-to-pro-proxy-poc-cloudflare-tunnel -- --ignore-missing-stack-dependencies`

### Deploying Proxying tunnel to the target cluster

- Please note that proxy config mapping to clusters for the segments:
  - `de-to-ci`: Should be deployed to ci00 cluster
  - `de-to-pro`: Should be deployed to ci00 cluster

- Initialize cdk8s in `cdk8s` folder:

```bash
npm ci
```

### Options

- PROXY_CONFIG_NAME:
  - `de-to-ci`: For proxy from our bettermarks.de TLD against staging application
  - `de-to-pro`: For proxy from our bettermarks.de TLD against production application
- APP_NAME:
  - `nginx-proxy` (nginx)

- Generate manifests for nginx proxy for `de-to-ci`:

```bash
PROXY_CONFIG_NAME=de-to-ci APP_NAME=nginx-proxy npm run synth
```

```bash
kubectl apply -f dist/nginx-proxy/
```

### Generating nginx config only

- To generate proxy configuration, run command below and provide inputs:
  - `npm run gen-proxy`

# Testing:

## de-to-ci configuration

- When you request https://apps-ci00.bettermarks.de/services.json -> all **bettermarks.com** strings should be replaced with **bettermarks.de**. E.g.

```json
{
  "authx": "https://acc.bettermarks.de/auth",
  "backend": "https://acc.bettermarks.de",
  "contentManager": "https://acc.bettermarks.de/content-manager",
  "glu": "https://glu-ci00.bettermarks.de",
  "licensing": "https://licensing-ci00.bettermarks.de",
  "licensingShop": "https://licensing-shop-ci00.bettermarks.de",
  "sync": "https://acc.bettermarks.de/sync",
  "ucm": "https://acc.bettermarks.de/ucm"
}
```

- When used with an integration, we can always check https://acc.bettermarks.de/config/user route where **bettermarks.com** strings should be replaced with **bettermarks.de** along with the cookie domain in the browser.

## de-to-pro configuration

- When you request https://apps.bettermarks.de/services.json -> all **bettermarks.com** strings should be replaced with **bettermarks.de**. E.g.

```json
{
  "authx": "https://school.bettermarks.de/auth",
  "backend": "https://school.bettermarks.de",
  "contentManager": "https://school.bettermarks.de/content-manager",
  "glu": "https://glu.bettermarks.de",
  "ucm": "https://school.bettermarks.de/ucm",
  "licensing": "https://licensing.bettermarks.de",
  "licensingShop": "https://licensing-shop.bettermarks.de"
}
```

- When used with an integration, we can always check https://school.bettermarks.de/config/user route where all **bettermarks.com** strings should be replaced with **bettermarks.de** along with the cookie domain in the browser.
