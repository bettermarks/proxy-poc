import { ResourceRequirements } from "../imports/k8s";

export type DeploymentConfig = {
  /**
   * Number of replicas
   */
  replicas: number;
  /**
   * Pod resources
   */
  resources: ResourceRequirements;
};
