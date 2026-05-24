import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    Accept: "application/json"
  }
});

const DEBUG_API = process.env.REACT_APP_DEBUG_API !== "false";

const unwrap = (response) => {
  const data = response.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.results)) return data.results;
  if (data?.data && typeof data.data === "object") return data.data;
  return data;
};

const friendlyError = (error) => {
  if (error.response) {
    return `API error ${error.response.status}: ${error.response.statusText || "request failed"}`;
  }
  if (error.request) {
    return "Unable to reach the backend API. Confirm Django is running on the configured URL.";
  }
  return error.message || "Unexpected dashboard error.";
};

const get = async (path) => {
  try {
    const response = await client.get(path);
    const unwrapped = unwrap(response);
    if (DEBUG_API) {
      console.log("API response:", path, {
        status: response.status,
        raw: response.data,
        data: unwrapped
      });
    }
    return unwrapped;
  } catch (error) {
    if (DEBUG_API) {
      console.log("API response:", path, {
        status: error.response?.status || "network-error",
        raw: error.response?.data || error.message
      });
    }
    throw new Error(friendlyError(error));
  }
};

export const apiConfig = {
  baseURL: API_BASE_URL,
  appName: process.env.REACT_APP_APP_NAME || "Central Pipeline Dashboard"
};

export const api = {
  getProjects: () => get("/api/projects/"),
  getProject: (id) => get(`/api/projects/${id}/`),
  getPipelineRuns: () => get("/api/pipeline-runs/"),
  getAgentStatuses: () => get("/api/agent-status/"),
  getIntelligenceScores: () => get("/api/intelligence-scores/"),
  
  // New metric endpoints
  getOrgSummary: () => get("/api/org-summary/"),
  getDuplicationScores: () => get("/api/duplication-scores/"),
  getQualityScores: () => get("/api/quality-scores/"),
  getQADocsStatus: () => get("/api/qa-docs-status/"),
  getWorkflowEvents: () => get("/api/workflow-events/"),
  getSimilarityClusters: () => get("/api/similarity-clusters/"),
  
  testConnection: () => get("/api/projects/")
};

const listFromKeys = (value, keys) => {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return [];

  for (const key of keys) {
    if (Array.isArray(value[key])) return value[key];
  }

  return [];
};

export function normalizeList(value) {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return [];

  const listKeys = [
    "data",
    "results",
    "items",
    "projects",
    "runs",
    "pipeline_runs",
    "agent_status",
    "agent_statuses",
    "scores",
    "intelligence_scores",
    "duplication_scores",
    "quality_scores",
    "qa_docs_status",
    "workflow_events",
    "events"
  ];

  for (const key of listKeys) {
    if (Array.isArray(value[key])) return value[key];
  }

  return [];
}

export function getRowProjectId(row) {
  if (!row || typeof row !== "object") return row;
  return row.project?.id ?? row.project_id ?? row.projectId ?? row.project;
}

export function normalizeDuplicationData(value) {
  const source = Array.isArray(value) ? { duplication_scores: value } : value || {};

  return {
    scores: listFromKeys(source, [
      "duplication_scores",
      "duplicationScores",
      "scores",
      "project_scores",
      "projectScores",
      "items",
      "results",
      "data"
    ]),
    clusters: listFromKeys(source, [
      "duplication_clusters",
      "duplicationClusters",
      "similarity_clusters",
      "similarityClusters",
      "clusters"
    ]),
    similarProjects: listFromKeys(source, [
      "similar_projects",
      "similarProjects",
      "project_pairs",
      "projectPairs",
      "matches"
    ]),
    productOpportunities: listFromKeys(source, [
      "ip_product_opportunities",
      "ipProductOpportunities",
      "product_opportunities",
      "productOpportunities",
      "opportunities"
    ]),
    summary:
      source.summary ||
      source.duplication_summary ||
      source.duplicationSummary ||
      source
  };
}

export async function optionalList(fetcher) {
  try {
    const result = await fetcher();
    return normalizeList(result);
  } catch (error) {
    if (String(error.message || "").includes("404")) return [];
    throw error;
  }
}

export async function optionalData(fetcher, fallback = null) {
  try {
    const result = await fetcher();
    return result ?? fallback;
  } catch (error) {
    if (String(error.message || "").includes("404")) return fallback;
    throw error;
  }
}

export async function getDashboardData() {
  const projectsRaw = normalizeList(await api.getProjects());
  const [pipelineRuns, agentStatuses, intelligenceScoresRaw, orgSummary, duplicationPayload, qualityScoresRaw, qaDocsStatus, workflowEvents, similarityClusters] = await Promise.all([
    optionalList(api.getPipelineRuns),
    optionalList(api.getAgentStatuses),
    optionalList(api.getIntelligenceScores),
    optionalData(api.getOrgSummary, {}),
    optionalData(api.getDuplicationScores, {}),
    optionalList(api.getQualityScores),
    optionalList(api.getQADocsStatus),
    optionalList(api.getWorkflowEvents),
    optionalList(api.getSimilarityClusters)
  ]);

  // Deduplicate projects - keep unique by id/gitlab_id
  const projects = uniqueProjects(projectsRaw);

  // Deduplicate intelligence scores - keep latest per project
  const intelligenceScores = getLatestByProject(intelligenceScoresRaw);

  // Deduplicate quality scores - keep latest per project
  const qualityScores = getLatestByProject(qualityScoresRaw);

  // Deduplicate agent statuses - keep latest per project
  const latestAgentStatuses = getLatestByProject(agentStatuses);

  // No need for separate fallback - getLatestByProject tries multiple timestamp fields
  const intelligenceScoresFinal = intelligenceScores;
  const qualityScoresFinal = qualityScores;

  const duplicationData = normalizeDuplicationData(duplicationPayload);

  return {
    projects,
    pipelineRuns,
    agentStatuses: latestAgentStatuses,
    intelligenceScores: intelligenceScoresFinal,
    orgSummary,
    duplicationScores: duplicationData.scores,
    duplicationClusters: duplicationData.clusters,
    similarProjects: duplicationData.similarProjects,
    ipProductOpportunities: duplicationData.productOpportunities,
    duplicationSummary: duplicationData.summary,
    qualityScores: qualityScoresFinal,
    qaDocsStatus,
    workflowEvents,
    similarityClusters
  };
}

export function indexByProjectId(rows = []) {
  return rows.reduce((acc, row) => {
    const id = getRowProjectId(row);
    if (id !== undefined && id !== null) acc[String(id)] = row;
    return acc;
  }, {});
}

export function getLatestByProject(rows = []) {
  const latest = new Map();
  rows.forEach(row => {
    const id = getRowProjectId(row);
    if (!id) return;
    // Try multiple common timestamp fields
    const currentTime = row.timestamp ?? row.last_run_at ?? row.started_at ?? row.created_at ?? row.updated_at ?? row.completed_at ?? '';
    const existing = latest.get(id);
    if (!existing) {
      latest.set(id, row);
    } else {
      const existingTime = existing.timestamp ?? existing.last_run_at ?? existing.started_at ?? existing.created_at ?? existing.updated_at ?? existing.completed_at ?? '';
      if (currentTime && new Date(currentTime) > new Date(existingTime)) {
        latest.set(id, row);
      }
    }
  });
  return Array.from(latest.values());
}

export function uniqueProjects(projects = []) {
  const seen = new Set();
  return projects.filter(p => {
    const id = String(p.id ?? p.gitlab_id ?? p.project_id ?? '');
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

export function projectLabel(project) {
  if (!project) return "Unknown project";
  if (typeof project === "string") return project;
  if (typeof project === "number") return `Project ${project}`;
  return project.name || project.path || project.url || `Project ${project.id}`;
}
