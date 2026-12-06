import { defineRailway, github, postgres, project, service, volume } from "railway/iac";

export default defineRailway(() => {
  const buzhibanOpsDb = postgres("buzhiban-ops-db", { region: "iad", volume: { allowOnlineResize: true, region: "iad", sizeMB: 500 } });
  buzhibanOpsDb.deploy = { multiRegionConfig: { iad: { numReplicas: 1 } } };
  const buzhibanOpsDbVolume = volume("buzhiban-ops-db-volume", { alerts: { usage: { "100": {}, "80": {}, "95": {} } }, allowOnlineResize: true, region: "iad", sizeMB: 500 });
  const buzhibanOpsBackend = service("buzhiban-ops-backend", {
    source: github("Laoolu815/buzhiban-ops", { branch: "main", checkSuites: false, rootDirectory: "/backend" }),
    build: { buildCommand: "npm install", buildEnvironment: "V3", builder: "RAILPACK" },
    start: "npm start",
    replicas: { "iad": 1 },
  });

  return project("capable-mercy", {
    variables: { managed: false },
    resources: [buzhibanOpsDb, buzhibanOpsBackend, buzhibanOpsDbVolume],
  });
});
