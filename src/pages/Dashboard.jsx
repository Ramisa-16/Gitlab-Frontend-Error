import { useEffect, useMemo, useState } from "react";
import AdminControls from "../components/AdminControls";
import DuplicationPanel from "../components/DuplicationPanel";
import LoadingSpinner from "../components/LoadingSpinner";
import OrgOverviewPanel from "../components/OrgOverviewPanel";
import QADocsPanel from "../components/QADocsPanel";
import QualityBoard from "../components/QualityBoard";
import WorkflowFeed from "../components/WorkflowFeed";
import { getDashboardData, getRowProjectId, normalizeList } from "../services/api";

export default function Dashboard() {
  const [data, setData] = useState({
    projects: [],
    pipelineRuns: [],
    agentStatuses: [],
    intelligenceScores: [],
    orgSummary: {},
    duplicationScores: [],
    duplicationClusters: [],
    similarProjects: [],
    ipProductOpportunities: [],
    duplicationSummary: {},
    qualityScores: [],
    qaDocsStatus: [],
    workflowEvents: [],
    similarityClusters: []
  });
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getDashboardData()
      .then((result) => {
        if (mounted) {
          const firstProject = result.projects?.[0];
          if (firstProject && process.env.REACT_APP_DEBUG_API !== "false") {
            const projectId = String(firstProject.id);
            console.log("Project trace:", {
              project: firstProject,
              pipelineRuns: result.pipelineRuns.filter((run) => String(getRowProjectId(run)) === projectId),
              agentStatuses: result.agentStatuses.filter((agent) => String(getRowProjectId(agent)) === projectId),
              intelligenceScore: result.intelligenceScores.find((score) => String(getRowProjectId(score)) === projectId),
              duplicationScore: result.duplicationScores.find((score) => String(getRowProjectId(score)) === projectId),
              duplicationClusters: result.duplicationClusters.filter((cluster) =>
                normalizeList(cluster.projects || cluster.project_ids || cluster.projectIds).some((project) =>
                  String(project?.id ?? project) === projectId
                )
              ),
              qualityScore: result.qualityScores.find((score) => String(getRowProjectId(score)) === projectId),
              qaDocsStatus: result.qaDocsStatus.find((row) => String(getRowProjectId(row)) === projectId),
              workflowEvents: result.workflowEvents.filter((event) => String(getRowProjectId(event)) === projectId)
            });
          }
          setData(result);
          setError("");
        }
      })
      .catch((err) => mounted && setError(err.message))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  const filteredProjects = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return data.projects;
    return data.projects.filter((project) =>
      [project.name, project.path, project.url].some((value) =>
        String(value || "").toLowerCase().includes(normalized)
      )
    );
  }, [data.projects, query]);
  const visibleProjectIds = useMemo(
    () => new Set(filteredProjects.map((project) => String(project.id))),
    [filteredProjects]
  );
  const filteredScores = useMemo(() => {
    if (!query.trim()) return data.intelligenceScores;
    return data.intelligenceScores.filter((score) =>
      visibleProjectIds.has(String(getRowProjectId(score)))
    );
  }, [data.intelligenceScores, query, visibleProjectIds]);
  const filteredDuplicationScores = useMemo(() => {
    const rows = normalizeList(data.duplicationScores);
    if (!query.trim()) return rows;
    return rows.filter((score) => visibleProjectIds.has(String(getRowProjectId(score))));
  }, [data.duplicationScores, query, visibleProjectIds]);
  const filteredDuplicationClusters = useMemo(() => {
    const clusters = normalizeList(data.duplicationClusters);
    if (!query.trim()) return clusters;
    return clusters.filter((cluster) => {
      const clusterProjects = normalizeList(cluster.projects || cluster.project_ids || cluster.projectIds);
      return clusterProjects.some((project) =>
        visibleProjectIds.has(String(project?.id ?? project?.project_id ?? project))
      );
    });
  }, [data.duplicationClusters, query, visibleProjectIds]);
  const filteredSimilarProjects = useMemo(() => {
    const rows = normalizeList(data.similarProjects);
    if (!query.trim()) return rows;
    return rows.filter((row) =>
      [row.source_project, row.target_project, row.project_a, row.project_b, row.project, row.project_id]
        .some((project) => visibleProjectIds.has(String(project?.id ?? project)))
    );
  }, [data.similarProjects, query, visibleProjectIds]);
  const filteredIpProductOpportunities = useMemo(() => {
    const rows = normalizeList(data.ipProductOpportunities);
    if (!query.trim()) return rows;
    return rows.filter((row) => {
      const clusterId = row.cluster_id ?? row.clusterId ?? row.cluster;
      return filteredDuplicationClusters.some((cluster) =>
        String(cluster.id ?? cluster.cluster_id ?? cluster.clusterId ?? cluster.name) === String(clusterId)
      );
    });
  }, [data.ipProductOpportunities, query, filteredDuplicationClusters]);
  const filteredQualityScores = useMemo(() => {
    const rows = normalizeList(data.qualityScores);
    if (!query.trim()) return rows;
    return rows.filter((score) => visibleProjectIds.has(String(getRowProjectId(score))));
  }, [data.qualityScores, query, visibleProjectIds]);
  const filteredQaDocsStatus = useMemo(() => {
    const rows = normalizeList(data.qaDocsStatus);
    if (!query.trim()) return rows;
    return rows.filter((row) => visibleProjectIds.has(String(getRowProjectId(row))));
  }, [data.qaDocsStatus, query, visibleProjectIds]);
  const filteredAgents = useMemo(() => {
    if (!query.trim()) return data.agentStatuses;
    return data.agentStatuses.filter((agent) =>
      visibleProjectIds.has(String(getRowProjectId(agent)))
    );
  }, [data.agentStatuses, query, visibleProjectIds]);
  const filteredRuns = useMemo(() => {
    if (!query.trim()) return data.pipelineRuns;
    return data.pipelineRuns.filter((run) =>
      visibleProjectIds.has(String(getRowProjectId(run)))
    );
  }, [data.pipelineRuns, query, visibleProjectIds]);
  const filteredWorkflowEvents = useMemo(() => {
    const rows = normalizeList(data.workflowEvents);
    if (!query.trim()) return rows;
    return rows.filter((event) => visibleProjectIds.has(String(getRowProjectId(event))));
  }, [data.workflowEvents, query, visibleProjectIds]);

  const exportReport = () => {
    const report = {
      generated_at: new Date().toISOString(),
      projects: data.projects,
      pipeline_runs: data.pipelineRuns,
      agent_statuses: data.agentStatuses,
      intelligence_scores: data.intelligenceScores,
      org_summary: data.orgSummary,
      duplication_scores: data.duplicationScores,
      duplication_clusters: data.duplicationClusters,
      similar_projects: data.similarProjects,
      ip_product_opportunities: data.ipProductOpportunities,
      duplication_summary: data.duplicationSummary,
      quality_scores: data.qualityScores,
      qa_docs_status: data.qaDocsStatus,
      workflow_events: data.workflowEvents,
      similarity_clusters: data.similarityClusters
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `central-pipeline-report-${Date.now()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <p className="panel-title">Central pipeline</p>
        <h2 className="text-2xl font-bold text-slate-950">Metrics Dashboard</h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Comprehensive visualization of project metrics and pipeline intelligence from independent agents.
        </p>
      </div>
      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
          {error}
        </div>
      ) : null}
      <AdminControls
        query={query}
        onQueryChange={setQuery}
        projectCount={filteredProjects.length}
        onExport={exportReport}
      />
      
      {/* Org Overview - Full Width */}
      <OrgOverviewPanel
        projects={filteredProjects}
        pipelineRuns={filteredRuns}
        orgSummary={data.orgSummary}
        duplicationSummary={data.duplicationSummary}
        duplicationClusters={filteredDuplicationClusters}
        productOpportunities={filteredIpProductOpportunities}
        similarityClusters={data.similarityClusters}
      />
      
      {/* Duplication Intelligence - Full Width Priority */}
      <DuplicationPanel
        projects={filteredProjects}
        scores={filteredDuplicationScores.length ? filteredDuplicationScores : filteredScores}
        clusters={filteredDuplicationClusters}
        similarProjects={filteredSimilarProjects}
        productOpportunities={filteredIpProductOpportunities}
        duplicationSummary={data.duplicationSummary}
        similarityClusters={data.similarityClusters}
      />

      {/* Existing Metrics - Preserved */}
      <div className="grid gap-6 lg:grid-cols-2">
        <QualityBoard
          projects={filteredProjects}
          scores={filteredQualityScores.length ? filteredQualityScores : filteredScores}
        />
      </div>
      
      {/* QA & Docs and Workflow Feed - Responsive Grid */}
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <QADocsPanel
          agentStatuses={filteredAgents}
          scores={filteredScores}
          qaDocsStatus={filteredQaDocsStatus}
        />
        <WorkflowFeed
          pipelineRuns={filteredWorkflowEvents.length ? filteredWorkflowEvents : filteredRuns}
        />
      </div>
    </div>
  );
}
