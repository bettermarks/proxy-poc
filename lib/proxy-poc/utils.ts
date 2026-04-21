import {
  ProxyConfig,
  SubDomains,
  domainMapping,
  PROXY_HTTP_PORT,
  PROXY_HTTPS_PORT,
} from "./configuration";

export const getTLD = (subDomain: string) => {
  const parts = subDomain.split(".");
  parts.shift();
  return parts.join(".");
};

export const getSubDomainsForProxyConfig = (
  proxyConfigName: ProxyConfig,
): string[] => {
  return Object.entries(domainMapping[proxyConfigName]).map(([_, value]) => {
    return value.host.split(".")[0];
  });
};

export const generateNginxConfig = ({
  proxyConfigName,
  tlsCertPath,
  tlsKeyPath,
  httpPort = PROXY_HTTP_PORT,
  httpsPort = PROXY_HTTPS_PORT,
  logsBasePath,
}: {
  proxyConfigName: ProxyConfig;
  tlsCertPath: string;
  tlsKeyPath: string;
  httpPort?: number;
  httpsPort?: number;
  logsBasePath: string;
}) => {
  const serverBlocks = [];
  const proxyConfig = domainMapping[proxyConfigName];
  for (const [key, value] of Object.entries(proxyConfig)) {
    let serverBlock = "";
    const cspReportHost = proxyConfig[SubDomains.cspReport].host;
    switch (key) {
      case SubDomains.school:
        serverBlock = `
server {
    server_name ${value.host};
    listen ${httpPort};
    listen ${httpsPort} ssl;

    ssl_certificate ${tlsCertPath};
    ssl_certificate_key ${tlsKeyPath};

    access_log  ${logsBasePath}/${value.host}.access.log;
    error_log   ${logsBasePath}/${value.host}.error.log warn;
    proxy_set_header x-schulcloud-proxy true;

    location /config/user {
        # Hide original header first.
        proxy_hide_header 'Access-Control-Allow-Origin';
        # Re-add the header with calling origin.
        add_header 'Access-Control-Allow-Origin' $http_origin always;
        proxy_hide_header 'Content-Security-Policy';
        proxy_hide_header 'Content-Security-Policy-Report-Only';
        add_header 'Content-Security-Policy-Report-Only' "default-src 'self' 'unsafe-eval' 'unsafe-inline' data: acc.bettermarks.de apm-ci00.bettermarks.de apps-ci00.bettermarks.de events-ci00.bettermarks.de; report-uri https://${cspReportHost}/csp/report-only";
        proxy_hide_header 'Access-Control-Allow-Credentials';
        add_header 'Access-Control-Allow-Credentials' true;
        # Proxy to the origin
        proxy_pass https://${value.origin};
        proxy_ssl_server_name on;
        # Override the cookie domain
        proxy_cookie_domain .${getTLD(value.origin)} .${getTLD(value.host)};
        # Turn off gzip so that we can perform regex replacement
        proxy_set_header Accept-Encoding "";
        # Search for ORIGIN and replace with HOST
        sub_filter ${getTLD(value.origin)} ${getTLD(value.host)};
        sub_filter_once off;
        sub_filter_types application/json;
    }

    location /app/free-betty/content/content_exercises {
        # Hide original header first.
        proxy_hide_header 'Access-Control-Allow-Origin';
        # Re-add the header with calling origin.
        add_header 'Access-Control-Allow-Origin' $http_origin always;
        proxy_hide_header 'Access-Control-Allow-Credentials';
        add_header 'Access-Control-Allow-Credentials' true;
        proxy_hide_header 'Content-Security-Policy';
        proxy_hide_header 'Content-Security-Policy-Report-Only';
        add_header 'Content-Security-Policy-Report-Only' "default-src 'self' 'unsafe-eval' 'unsafe-inline' data: acc.bettermarks.de apm-ci00.bettermarks.de apps-ci00.bettermarks.de events-ci00.bettermarks.de; report-uri https://${cspReportHost}/csp/report-only";
        # Proxy to the origin
        proxy_pass https://${value.origin};
        proxy_ssl_server_name on;
        # Override the cookie domain
        proxy_cookie_domain .${getTLD(value.origin)} .${getTLD(value.host)};
        # Turn off gzip so that we can perform regex replacement
        proxy_set_header Accept-Encoding "";
        # Search for ORIGIN and replace with HOST
        sub_filter media.bettermarks.com ${value.host}/app/free-betty;
        sub_filter_once off;
        sub_filter_types text/html;
    }

    # Replace all responses from backend-api which could contain bettermarks.com domain name.
    location /v {
        # Hide original header first.
        proxy_hide_header 'Access-Control-Allow-Origin';
        # Re-add the header with calling origin.
        add_header 'Access-Control-Allow-Origin' $http_origin always;
        proxy_hide_header 'Access-Control-Allow-Credentials';
        add_header 'Access-Control-Allow-Credentials' true;
        proxy_hide_header 'Content-Security-Policy';
        proxy_hide_header 'Content-Security-Policy-Report-Only';
        add_header 'Content-Security-Policy-Report-Only' "default-src 'self' 'unsafe-eval' 'unsafe-inline' data: acc.bettermarks.de apm-ci00.bettermarks.de apps-ci00.bettermarks.de events-ci00.bettermarks.de; report-uri https://${cspReportHost}/csp/report-only";
        # Proxy to the origin
        proxy_pass https://${value.origin};
        proxy_ssl_server_name on;
        # Override the cookie domain
        proxy_cookie_domain .${getTLD(value.origin)} .${getTLD(value.host)};
        # Search for ORIGIN and replace with HOST
        sub_filter ${getTLD(value.origin)} ${getTLD(value.host)};
        sub_filter_once off;
        sub_filter_types application/json;
    }

    location / {
        # Hide original header first.
        proxy_hide_header 'Access-Control-Allow-Origin';
        # Re-add the header with calling origin.
        add_header 'Access-Control-Allow-Origin' $http_origin always;
        proxy_hide_header 'Access-Control-Allow-Credentials';
        add_header 'Access-Control-Allow-Credentials' true;
        proxy_hide_header 'Content-Security-Policy';
        proxy_hide_header 'Content-Security-Policy-Report-Only';
        add_header 'Content-Security-Policy-Report-Only' "default-src 'self' 'unsafe-eval' 'unsafe-inline' data: acc.bettermarks.de apm-ci00.bettermarks.de apps-ci00.bettermarks.de events-ci00.bettermarks.de; report-uri https://${cspReportHost}/csp/report-only";
        # Proxy to the origin
        proxy_pass https://${value.origin};
        proxy_ssl_server_name on;
        # Override the cookie domain
        proxy_cookie_domain .${getTLD(value.origin)} .${getTLD(value.host)};
    }
}
        `;
        break;
      case SubDomains.apps:
        serverBlock = `
server {
    server_name ${value.host};
    listen ${httpPort};
    listen ${httpsPort} ssl;

    ssl_certificate ${tlsCertPath};
    ssl_certificate_key ${tlsKeyPath};

    access_log  ${logsBasePath}/${value.host}.access.log;
    error_log   ${logsBasePath}/${value.host}.error.log warn;

    proxy_set_header x-schulcloud-proxy true;
    location /services.json {
        # Proxy to the origin
        proxy_pass https://${value.origin};
        proxy_ssl_server_name on;
        proxy_hide_header 'Content-Security-Policy';
        proxy_hide_header 'Content-Security-Policy-Report-Only';
        add_header 'Content-Security-Policy-Report-Only' "default-src 'self' 'unsafe-eval' 'unsafe-inline' data: acc.bettermarks.de apm-ci00.bettermarks.de apps-ci00.bettermarks.de events-ci00.bettermarks.de; report-uri https://${cspReportHost}/csp/report-only";
        # Turn off gzip so that we can perform regex replacement
        proxy_set_header Accept-Encoding "";
        # Search for ORIGIN and replace with HOST
        sub_filter ${getTLD(value.origin)} ${getTLD(value.host)};
        sub_filter_once off;
        sub_filter_types application/json  text/javascript;
    }

    location / {
        # Proxy to the origin
        proxy_pass https://${value.origin};
        proxy_ssl_server_name on;
        proxy_hide_header 'Content-Security-Policy';
        proxy_hide_header 'Content-Security-Policy-Report-Only';
        add_header 'Content-Security-Policy-Report-Only' "default-src 'self' 'unsafe-eval' 'unsafe-inline' data: acc.bettermarks.de apm-ci00.bettermarks.de apps-ci00.bettermarks.de events-ci00.bettermarks.de; report-uri https://${cspReportHost}/csp/report-only";
    }
}
        `;
        break;
      default:
        serverBlock = `
server {
    server_name ${value.host};
    listen ${httpPort};
    listen ${httpsPort} ssl;

    ssl_certificate ${tlsCertPath};
    ssl_certificate_key ${tlsKeyPath};

    access_log  ${logsBasePath}/${value.host}.access.log;
    error_log   ${logsBasePath}/${value.host}.error.log warn;
    proxy_set_header x-schulcloud-proxy true;

    location / {
        # Proxy to the origin
        proxy_pass https://${value.origin};
        proxy_ssl_server_name on;
        proxy_hide_header 'Content-Security-Policy';
        proxy_hide_header 'Content-Security-Policy-Report-Only';
        add_header 'Content-Security-Policy-Report-Only' "default-src 'self' 'unsafe-eval' 'unsafe-inline' data: acc.bettermarks.de apm-ci00.bettermarks.de apps-ci00.bettermarks.de events-ci00.bettermarks.de; report-uri https://${cspReportHost}/csp/report-only";
    }
}
        `;
        break;
    }
    serverBlocks.push(serverBlock);
  }
  return serverBlocks.join("");
};
