export enum ProxyConfig {
  // For our various proxy tests cases.
  // TODO: Add new config for schulcloud when we know their domain
  LOC_TO_LOC = "loc-to-loc",
  LOC_TO_PRO = "loc-to-pro",
  DE_TO_CI = "de-to-ci",
  DE_TO_PRO = "de-to-pro",
}

export enum SubDomains {
  apm = "apm",
  school = "school",
  apps = "apps",
  events = "events",
  cspReport = "csp-report",
  helpdesk = "helpdesk",
}

export const PROXY_HTTP_PORT = 80;
export const PROXY_HTTPS_PORT = 443;

export type DomainMapping = {
  [key in SubDomains]: { host: string; origin: string };
};

export const domainMapping: { [key in ProxyConfig]: DomainMapping } = {
  [ProxyConfig.LOC_TO_LOC]: {
    // For testing local proxy against locally running bettermarks application
    [SubDomains.apm]: {
      host: "apm.proxy.loc:9443",
      origin: "apm.bettermarks.com",
    },
    [SubDomains.school]: {
      host: "school.proxy.loc:9443",
      origin: "school.bettermarks.loc",
    },
    [SubDomains.apps]: {
      host: "apps.proxy.loc:9443",
      origin: "apps.bettermarks.loc",
    },
    [SubDomains.events]: {
      host: "events.proxy.loc:9443",
      origin: "events-dev00.bettermarks.com",
    },
    [SubDomains.cspReport]: {
      host: "csp-report.proxy.loc:9443",
      origin: "csp-report-dev00.bettermarks.com",
    },
    [SubDomains.helpdesk]: {
      host: "helpdesk.proxy.loc:9443",
      origin: "helpdesk.bettermarks.com",
    },
  },
  [ProxyConfig.LOC_TO_PRO]: {
    // For testing local proxy against production bettermarks application
    [SubDomains.apm]: {
      host: "apm.bettermarks.loc",
      origin: "apm.bettermarks.com",
    },
    [SubDomains.school]: {
      host: "school.bettermarks.loc",
      origin: "school.bettermarks.com",
    },
    [SubDomains.apps]: {
      host: "apps.bettermarks.loc",
      origin: "apps.bettermarks.com",
    },
    [SubDomains.events]: {
      host: "events.bettermarks.loc",
      origin: "events.bettermarks.com",
    },
    [SubDomains.cspReport]: {
      host: "csp-report.bettermarks.loc",
      origin: "csp-report-pro00.bettermarks.com",
    },
    [SubDomains.helpdesk]: {
      host: "helpdesk.bettermarks.loc",
      origin: "helpdesk.bettermarks.com",
    },
  },
  [ProxyConfig.DE_TO_CI]: {
    // For testing proxy from our de against staging/ci bettermarks application
    [SubDomains.apm]: {
      host: "apm-ci00.bettermarks.de",
      origin: "apm-ci00.bettermarks.com",
    },
    [SubDomains.school]: {
      host: "acc.bettermarks.de",
      origin: "acc.bettermarks.com",
    },
    [SubDomains.apps]: {
      host: "apps-ci00.bettermarks.de",
      origin: "apps-ci00.bettermarks.com",
    },
    [SubDomains.events]: {
      host: "events-ci00.bettermarks.de",
      origin: "events-ci00.bettermarks.com",
    },
    [SubDomains.cspReport]: {
      host: "csp-report-ci00.bettermarks.de",
      origin: "csp-report-ci00.bettermarks.com",
    },
    [SubDomains.helpdesk]: {
      host: "helpdesk-ci00.bettermarks.de",
      origin: "helpdesk.bettermarks.com",
    },
  },
  [ProxyConfig.DE_TO_PRO]: {
    // For testing proxy from our de against production bettermarks application
    [SubDomains.apm]: {
      host: "apm.bettermarks.de",
      origin: "apm.bettermarks.com",
    },
    [SubDomains.school]: {
      host: "school.bettermarks.de",
      origin: "school.bettermarks.com",
    },
    [SubDomains.apps]: {
      host: "apps.bettermarks.de",
      origin: "apps.bettermarks.com",
    },
    [SubDomains.events]: {
      host: "events.bettermarks.de",
      origin: "events.bettermarks.com",
    },
    [SubDomains.cspReport]: {
      host: "csp-report-pro00.bettermarks.de",
      origin: "csp-report-pro00.bettermarks.com",
    },
    [SubDomains.helpdesk]: {
      host: "helpdesk.bettermarks.de",
      origin: "helpdesk.bettermarks.com",
    },
  },
};
