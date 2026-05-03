import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    Accept: "application/json"
  }
});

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
    return unwrap(await client.get(path));
  } catch (error) {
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
  testConnection: () => get("/api/projects/")
};

export async function optionalList(fetcher) {
  try {
    const result = await fetcher();
    return Array.isArray(result) ? result : [];
  } catch (error) {
    if (String(error.message || "").includes("404")) return [];
    throw error;
  }
}

export async function getDashboardData() {
  const projects = await api.getProjects();
  const [pipelineRuns, agentStatuses, intelligenceScores] = await Promise.all([
    optionalList(api.getPipelineRuns),
    optionalList(api.getAgentStatuses),
    optionalList(api.getIntelligenceScores)
  ]);

  return {
    projects: Array.isArray(projects) ? projects : [],
    pipelineRuns,
    agentStatuses,
    intelligenceScores
  };
}

export function indexByProjectId(rows = []) {
  return rows.reduce((acc, row) => {
    const id =
      typeof row.project === "object" && row.project !== null
        ? row.project.id
        : row.project;
    if (id !== undefined && id !== null) acc[String(id)] = row;
    return acc;
  }, {});
}

export function projectLabel(project) {
  if (!project) return "Unknown project";
  if (typeof project === "string") return project;
  if (typeof project === "number") return `Project ${project}`;
  return project.name || project.path || project.url || `Project ${project.id}`;
}
