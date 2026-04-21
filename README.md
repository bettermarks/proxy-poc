# Prerequisites

- Must have `nvm`: https://github.com/nvm-sh/nvm#installing-and-updating
- Must have `cdk8s-cli` installed:
  ```sh
  npm install -g cdk8s-cli
  ```
- You need a `kubeconfig` file to access the target cluster.

  The `kubeconfig` is stored in STACKIT Secrets Manager in the target segment with following name:

  `stackit/<segment>-k8s-cluster/kubeconfig`

  See also: [STACKIT scripts](./stackit/scripts/README.md)

# Prepare the Kubernetes cluster for an application deployment

Once you have created the Kubernetes cluster using the commands described [here](../cdktf/README.md), you need to create and deploy the K8s manifests required for an application deployment by following the steps below.

- Change to directory `cdk8s`:
  ```sh
  cd cdk8s
  ```
- Use correct Node version:
  ```sh
  nvm use
  ```
- Install node version if you don't have one defined in `.nvmrc`:
  ```sh
  nvm install
  ```
- Install dependencies:
  ```sh
  npm install
  ```
- Generate K8s manifests (yaml files) for the target segment and application:
  ```sh
  PROXY_CONFIG_NAME=de-to-ci npm run synth
  ```
  The manifests will be created in the `dist` folder.
- Deploy the K8s manifests in alphabetical order:

  ```sh
  kubectl create ns proxy-poc
  kubectl apply -f dist/nginx-proxy/nginx-proxy-poc.k8s.yaml
  ```
