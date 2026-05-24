import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { CopyCheck, Lightbulb, Network, PackagePlus, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { getRowProjectId, projectLabel } from "../services/api";
import { scoreTone } from "./ScoreCard";

const firstValue = (source, keys) => {
  if (!source || typeof source !== "object") return undefined;
  for (const key of keys) {
    const val = source[key];
    if (val !== undefined && val !== null && String(val).trim() !== "") return val;
  }
  return undefined;
};

const listValue = (source, keys) => {
  for (const key of keys) {
    const val = source?.[key];
    if (Array.isArray(val)) return val;
  }
  return [];
};

const numberValue = (source, keys, fallback = 0) => {
  const raw = firstValue(source, keys);
  if (raw === undefined) return fallback;
  // Handle string percentages like "85%"
  const str = String(raw).replace('%', '').trim();
  const value = Number(str);
  return Number.isFinite(value) ? value : fallback;
};

const percentValue = (source, keys, fallback = 0) => {
  const value = numberValue(source, keys, fallback);
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  // Handle both decimal (0.85) and percentage (85) formats
  if (num <= 1 && num > 0) return Math.round(num * 100);
  return Math.round(num);
};

const similarityTone = (similarity) => {
  if (similarity > 80) return "border-rose-300 bg-rose-50 text-rose-800";
  if (similarity >= 50) return "border-amber-300 bg-amber-50 text-amber-800";
  return "border-slate-200 bg-slate-50 text-slate-700";
};

const clusterId = (cluster) => {
  const id = firstValue(cluster, ["id", "cluster_id", "clusterId"]);
  if (id) return String(id);
  // Generate a deterministic ID from projects
  const projects = listValue(cluster, ["projects", "repos", "repositories", "project_ids", "projectIds"]);
  if (projects.length > 0) {
    const ids = projects.map(p => String(p?.id ?? p?.project_id ?? p)).sort().join('-');
    return `cluster-${ids}`;
  }
  return `cluster-${Math.random().toString(36).substr(2, 9)}`;
};

const clusterName = (cluster, index) => {
  // Try suggested IP product name first (most important)
  const suggested = firstValue(cluster, [
    "suggested_ip_product_name",
    "suggestedIpProductName",
    "suggested_product_name",
    "suggestedProductName",
    "product_name",
    "productName",
    "suggested_product",
    "suggestedProduct",
    "ip_product_name",
    "ipProductName"
  ]);
  if (suggested && String(suggested).trim() !== "") {
    const suggestedStr = String(suggested).trim();
    // Filter out generic/placeholder names
    const generic = ["general software", "content platform", "software platform", "application platform", "generic"];
    const isGeneric = generic.some(term => suggestedStr.toLowerCase().includes(term));
    if (!isGeneric && suggestedStr.length > 3) {
      return suggestedStr;
    }
  }
  
  // Try direct cluster name, but skip generic placeholders
  let name = firstValue(cluster, ["cluster_name", "clusterName", "name", "title", "cluster_display_name", "clusterDisplayName"]);
  if (name && String(name).trim() !== "" && String(name).length > 3) {
    const nameStr = String(name).trim();
    const generic = ["general software", "content platform", "software platform", "application platform", "generic", "untitled", "unknown"];
    const isGeneric = generic.some(term => nameStr.toLowerCase().includes(term));
    if (!isGeneric) {
      return nameStr;
    }
  }
  
  // Generate intelligent name from projects in cluster
  const clusterProjects = listValue(cluster, ["projects", "repos", "repositories", "project_ids", "projectIds", "project_list", "projectList", "members", "items"]);
  if (clusterProjects.length > 0) {
    // Extract meaningful names
    const projectNames = clusterProjects.slice(0, 2).map(p => {
      const n = String(p?.name ?? p?.path ?? p?.project_name ?? p?.title ?? `Project ${p?.id ?? ''}`).trim();
      // Remove common prefixes/suffixes that are generic
      return n.replace(/(project|app|service|platform|module|component|_|-)/gi, '').trim();
    }).filter(n => n && n.length > 3);
    
    if (projectNames.length === 2) {
      return `${projectNames[0]} + ${projectNames[1]} Integration`;
    } else if (projectNames.length === 1) {
      return `${projectNames[0]} Cluster`;
    }
  }
  
  // Last resort - use cluster ID or index
  const clusterIdVal = firstValue(cluster, ["id", "cluster_id", "clusterId"]);
  if (clusterIdVal) {
    return `Cluster ${clusterIdVal}`;
  }
  
  return `Similarity Cluster #${index + 1}`;
};

const projectName = (project, byProject) => {
  const id = project?.id ?? project?.project_id ?? project;
  return projectLabel(byProject.get(String(id)) || project);
};

const projectId = (project) => project?.id ?? project?.project_id ?? project;

const productForCluster = (cluster, opportunities = []) => {
  const id = clusterId(cluster);
  return (
    opportunities.find((opportunity) => {
      const opportunityClusterId = firstValue(opportunity, ["cluster_id", "clusterId", "cluster"]);
      return opportunityClusterId !== undefined && String(opportunityClusterId) === String(id);
    }) || {}
  );
};

export default function DuplicationPanel({
  scores = [],
  projects = [],
  clusters = [],
  similarProjects = [],
  productOpportunities = [],
  duplicationSummary = {},
  similarityClusters = []
}) {
  const byProject = new Map(projects.map((project) => [String(project.id), project]));
  const chartData = scores.slice(0, 8).map((score, index) => ({
    name: String(
      firstValue(score, ["project_name", "projectName", "name"]) ||
        projectLabel(byProject.get(String(getRowProjectId(score))) || getRowProjectId(score))
    ),
    duplication: Math.round(
      numberValue(score, ["duplication_score", "duplicationScore", "score", "health_score", "healthScore"])
    ),
    duplicatePercent: Math.round(
      numberValue(
        score,
        [
          "duplicate_percentage",
          "duplicatePercent",
          "duplicate_files_percentage",
          "duplicate_code_percentage",
          "duplication_percentage",
          "duplicationPercent"
        ],
        Math.max(0, 100 - numberValue(score, ["duplication_score", "duplicationScore", "score"]))
      )
    ),
    index: index + 1
  }));
  const similarProjectCount =
    numberValue(duplicationSummary, ["similar_projects_count", "similarProjectsCount"], 0) ||
    similarProjects.length ||
    scores.reduce(
      (sum, row) =>
        sum +
        numberValue(row, ["similar_projects", "similarProjects", "similar_projects_count", "similarProjectsCount"], 0),
      0
    ) ||
    chartData.filter((item) => item.duplication < 70).length;
   const highSimilarityClusters = similarityClusters.filter(
     (cluster) =>
       percentValue(cluster, [
         "similarity_percentage", "similarityPercent", "highest_similarity", "highestSimilarity",
         "avg_similarity", "avgSimilarity", "similarity_score", "similarityScore",
         "similarity", "similarityPct", "similarity_pct", "match_percentage", "matchPercentage"
       ]) > 80
   ).length;
   const insights = similarityClusters.slice(0, 10);
  
  // Use similarityClusters as the primary source for the hero section
  // For each cluster, also look up corresponding regular cluster data
  const allClusters = similarityClusters.length > 0 ? similarityClusters : clusters.slice(0, 6);

   return (
     <section className="panel overflow-hidden">
       <div className="border-b border-slate-100 bg-gradient-to-r from-orange-50 via-orange-50/30 to-amber-50 px-5 py-5">
         <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
           <div className="flex-1">
             <div className="flex items-center gap-2">
               <span className="rounded-lg bg-gradient-to-br from-orange-500 to-red-600 p-2 text-white shadow-md">
                 <Network size={20} />
               </span>
               <p className="panel-title text-orange-700">⭐ Core Intelligence</p>
             </div>
             <h2 className="mt-3 text-2xl font-bold text-slate-950">
               Similar Project Clusters & IP Opportunities
             </h2>
             <p className="mt-2 max-w-3xl text-sm text-slate-600 leading-relaxed">
               AI-detected project clusters with high similarity scores and potential for IP product development.
             </p>
           </div>
           <div className="grid grid-cols-3 gap-3 text-center">
             <div className="rounded-xl border-2 border-red-200 bg-white px-4 py-3 shadow-sm hover:shadow-md transition-shadow">
               <p className="text-2xl font-bold text-red-700">{allClusters.length}</p>
               <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Clusters</p>
             </div>
             <div className="rounded-xl border-2 border-orange-200 bg-white px-4 py-3 shadow-sm hover:shadow-md transition-shadow">
               <p className="text-2xl font-bold text-orange-700">{highSimilarityClusters}</p>
               <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">High value</p>
             </div>
             <div className="rounded-xl border-2 border-amber-200 bg-white px-4 py-3 shadow-sm hover:shadow-md transition-shadow">
               <p className="text-2xl font-bold text-amber-700">{similarProjectCount}</p>
               <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Similar pairs</p>
             </div>
           </div>
         </div>
       </div>

      {/* ⭐ STAR SECTION: Similar Project Clusters */}
      <div className="p-5">
        <div className="mb-6 flex items-center gap-2">
          <Sparkles size={20} className="text-red-600" />
          <h3 className="text-xl font-bold text-slate-950">Similar Project Clusters</h3>
          <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-bold text-red-800">
            {allClusters.length} clusters
          </span>
        </div>
        
        {allClusters.length > 0 ? (
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {allClusters.map((cluster, index) => {
                const similarity = percentValue(cluster, [
                  "similarity_percentage", "similarityPercent", "highest_similarity", "highestSimilarity", 
                  "avg_similarity", "avgSimilarity", "similarity_score", "similarityScore",
                  "similarity", "similarityPct", "similarity_pct", "match_percentage", "matchPercentage",
                  "score", "match_score", "matchScore"
                ]);
                const clusterProjects = listValue(cluster, ["projects", "repos", "repositories", "project_ids", "projectIds", "project_list", "projectList"]);
                const featureCount = numberValue(cluster, ["shared_feature_count", "sharedFeatureCount", "shared_features_count", "sharedFeaturesCount", "features_count", "featuresCount"], undefined);
                const reusableFeatures = numberValue(cluster, ["estimated_reusable_features", "estimatedReusableFeatures", "reusable_features", "reusableFeatures"], undefined);
                const reusabilityScore = percentValue(cluster, ["reusability_score", "reusabilityScore", "reusability_percentage", "reusabilityPercent"], undefined);
                const similarityReason = firstValue(cluster, ["similarity_reason", "similarityReason", "reason", "description", "notes"]);

                return (
                 <article key={clusterId(cluster) || `cluster-${index}`} className={`group relative rounded-xl border-2 p-5 shadow-md transition-all hover:shadow-lg ${
                   similarity > 80 ? 'border-red-300 bg-white hover:border-red-400' :
                   similarity > 60 ? 'border-orange-300 bg-white hover:border-orange-400' :
                   'border-amber-300 bg-white hover:border-amber-400'
                 }`}>
                   {/* Top accent bar */}
                   <div className={`absolute top-0 left-0 right-0 h-1 rounded-t-xl ${
                     similarity > 80 ? 'bg-gradient-to-r from-red-500 to-orange-500' :
                     similarity > 60 ? 'bg-gradient-to-r from-orange-500 to-amber-500' :
                     'bg-gradient-to-r from-amber-500 to-yellow-500'
                   }`} />
                   
                   <div className="mb-4 flex items-start justify-between gap-3 pt-2">
                     <div className="flex-1">
                       <div className="flex items-center gap-2">
                         <span className={`inline-flex items-center justify-center rounded-lg px-2 py-0.5 text-xs font-bold ${
                           similarity > 80 ? 'bg-red-100 text-red-800' :
                           similarity > 60 ? 'bg-orange-100 text-orange-800' :
                           'bg-amber-100 text-amber-800'
                         }`}>
                           IP Product
                         </span>
                       </div>
                        <h4 className="mt-2 text-lg font-bold text-slate-950 leading-tight line-clamp-2">
                          {clusterName(cluster, index)}
                        </h4>
                     </div>
                     <div className="ml-2 flex-shrink-0">
                       <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-bold ${
                         similarity > 80 ? 'bg-red-600 text-white' :
                         similarity > 60 ? 'bg-orange-600 text-white' :
                         'bg-amber-600 text-white'
                       }`}>
                         {similarity || 0}% match
                       </span>
                     </div>
                   </div>

                    <div className="mb-4">
                      <p className="text-sm font-semibold text-slate-600 mb-2.5">Projects in cluster:</p>
                      <div className="flex flex-wrap gap-2">
                        {clusterProjects.slice(0, 4).map((project) => {
                          const id = projectId(project);
                          // Check if project object has its own similarity score
                          const projSimilarity = percentValue(project, ["similarity", "similarity_percentage", "similarityPercent", "match_percentage", "matchPercentage"]);
                          return (
                            <Link
                              key={String(id)}
                              to={id ? `/projects/${id}` : "/projects"}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-orange-50 hover:border-orange-200 hover:text-orange-900 transition-all"
                            >
                              <span className="truncate max-w-[120px]">{projectName(project, byProject)}</span>
                              {projSimilarity > 0 && (
                                <span className={`ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                                  projSimilarity > 80 ? 'bg-red-100 text-red-700' :
                                  projSimilarity > 60 ? 'bg-orange-100 text-orange-700' :
                                  'bg-amber-100 text-amber-700'
                                }`} title={`${projSimilarity}% similarity`}>
                                  {projSimilarity}
                                </span>
                              )}
                            </Link>
                          );
                        })}
                        {clusterProjects.length > 4 && (
                          <span className="inline-flex items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                            +{clusterProjects.length - 4} more projects
                          </span>
                        )}
                      </div>
                    </div>

                    <div className={`grid grid-cols-3 gap-3 mb-4 p-3.5 rounded-lg ${
                      similarity > 80 ? 'bg-red-50/60' :
                      similarity > 60 ? 'bg-orange-50/60' :
                      'bg-amber-50/60'
                    }`}>
                      <div className="text-center">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Shared</p>
                        <p className="mt-1.5 text-xl font-bold text-slate-950">{featureCount !== undefined ? featureCount : "N/A"}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Reusable</p>
                        <p className="mt-1.5 text-xl font-bold text-slate-950">{reusableFeatures !== undefined ? reusableFeatures : "N/A"}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Reusability</p>
                        <p className="mt-1.5 text-xl font-bold text-slate-950">{reusabilityScore !== undefined ? `${reusabilityScore}%` : "N/A"}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Reusable</p>
                        <p className="mt-1.5 text-xl font-bold text-slate-950">{reusableFeatures !== undefined ? reusableFeatures : "N/A"}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Reusability</p>
                        <p className="mt-1.5 text-xl font-bold text-slate-950">{reusabilityScore !== undefined ? `${reusabilityScore}%` : "N/A"}</p>
                      </div>
                    </div>

                    {similarityReason && (
                      <p className="mt-3 text-xs text-slate-500 italic border-l-3 pl-2.5 border-orange-200">
                        {similarityReason}
                      </p>
                    )}

                   <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-1">
                     <span className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                       similarity > 80 ? 'bg-red-100 text-red-800' :
                       similarity > 60 ? 'bg-orange-100 text-orange-800' :
                       'bg-amber-100 text-amber-800'
                     }`}>
                       <Lightbulb size={13} />
                       Potential IP Product
                     </span>
                     <button 
                       className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-4 py-2 text-xs font-bold text-white opacity-80 hover:opacity-100 hover:bg-slate-800 transition-all disabled:cursor-not-allowed" 
                       type="button" 
                       disabled
                       title="Generate New Product – Coming Soon"
                     >
                       <PackagePlus size={14} />
                       Generate Product
                     </button>
                   </div>
                 </article>
               );
            })}
          </div>
        ) : (
          <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-12 text-center">
            <Network className="mx-auto mb-4 h-12 w-12 text-slate-300" />
            <h4 className="text-lg font-bold text-slate-700 mb-2">No Similarity Clusters Yet</h4>
            <p className="text-sm text-slate-500">Backend similarity analysis will populate project clusters here.</p>
          </div>
        )}
      </div>

       <div className="grid gap-5 border-t border-slate-100 p-5 xl:grid-cols-[1.1fr_0.9fr]">
         <div>
           <div className="mb-4 flex items-center gap-2">
             <Network size={18} className="text-blue-600" />
             <h3 className="text-base font-bold text-slate-950">Duplicate Code Clusters</h3>
           </div>
           <div className="grid gap-4 lg:grid-cols-2">
             {clusters.map((cluster, index) => {
               const similarity = percentValue(cluster, [
                 "similarity_percentage", "similarityPercent", "highest_similarity", "highestSimilarity",
                 "avg_similarity", "avgSimilarity", "similarity_score", "similarityScore",
                 "similarity", "similarityPct", "similarity_pct", "match_percentage", "matchPercentage"
               ]);
                const clusterProjects = listValue(cluster, ["projects", "repos", "repositories", "project_ids", "projectIds"]);
                const featureCount = numberValue(cluster, ["shared_feature_count", "sharedFeatureCount", "shared_features_count", "sharedFeaturesCount", "features_count", "featuresCount"], undefined);
                const reusabilityScore = percentValue(cluster, ["reusability_score", "reusabilityScore", "reusability_percentage", "reusabilityPercent"], undefined);

              return (
                <article key={clusterId(cluster) || index} className={`rounded-lg border p-4 ${similarityTone(similarity)}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-bold">{clusterName(cluster, index)}</h4>
                      <p className="mt-1 text-xs font-medium opacity-80">{clusterProjects.length} projects in group</p>
                    </div>
                    <span className="rounded-md bg-white/80 px-2 py-1 text-sm font-black">
                      {similarity || 0}%
                    </span>
                  </div>
                  <div className="mt-4 space-y-2">
                    {clusterProjects.map((project) => {
                      const id = projectId(project);
                      return (
                        <Link
                          key={String(id)}
                          to={id ? `/projects/${id}` : "/projects"}
                          className="block truncate rounded-md bg-white/70 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-white"
                        >
                          {projectName(project, byProject)}
                        </Link>
                      );
                    })}
                    {!clusterProjects.length ? (
                      <p className="rounded-md bg-white/70 px-3 py-2 text-sm font-medium text-slate-600">
                        No project list provided by backend.
                      </p>
                    ) : null}
                  </div>
                   <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-semibold">
                     <div className="rounded-md bg-white/70 p-2">
                       <p className="opacity-70">Shared features</p>
                       <p className="mt-1 text-lg">{featureCount !== undefined ? featureCount : "N/A"}</p>
                     </div>
                     <div className="rounded-md bg-white/70 p-2">
                       <p className="opacity-70">Reusability</p>
                       <p className="mt-1 text-lg">{reusabilityScore !== undefined ? `${reusabilityScore}%` : "N/A"}</p>
                     </div>
                   </div>
                </article>
              );
            })}
            {!clusters.length ? (
              <div className="rounded-lg border border-dashed border-slate-300 p-6 text-sm text-slate-500">
                No duplicate code clusters returned yet. {similarityClusters.length > 0 ? 'See Similar Project Clusters above for AI-detected groups.' : 'Wait for backend analysis to populate clusters.'}
              </div>
            ) : null}
          </div>
        </div>

        <div>
          <div className="mb-4 flex items-center gap-2">
            <Lightbulb size={18} className="text-amber-600" />
            <h3 className="text-base font-bold text-slate-950">Potential IP Product Opportunity</h3>
          </div>
          <div className="space-y-4">
            {clusters.map((cluster, index) => {
              const opportunity = productForCluster(cluster, productOpportunities);
               const productName =
                 firstValue(opportunity, ["suggested_ip_product_name", "suggestedIpProductName", "product_name", "productName"]) ||
                 firstValue(cluster, ["suggested_ip_product_name", "suggestedIpProductName", "product_name", "productName"]) ||
                 "Reusable Product Opportunity";
               const reusableFeatures =
                 numberValue(opportunity, ["estimated_reusable_features", "estimatedReusableFeatures", "reusable_features", "reusableFeatures"], undefined) ??
                 numberValue(cluster, ["estimated_reusable_features", "estimatedReusableFeatures", "shared_feature_count", "sharedFeatureCount"], undefined);
               const reusabilityScore =
                 percentValue(opportunity, ["reusability_score", "reusabilityScore", "reusability_percentage", "reusabilityPercent"], undefined) ??
                 percentValue(cluster, ["reusability_score", "reusabilityScore", "reusability_percentage", "reusabilityPercent"], undefined);

              return (
                <article key={`${clusterId(cluster) || index}-opportunity`} className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-amber-700">{clusterName(cluster, index)}</p>
                  <h4 className="mt-2 text-lg font-black text-amber-950">{productName}</h4>
                   <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                     <div className="rounded-md bg-white p-3">
                       <p className="text-xs font-semibold text-slate-500">Reusable features</p>
                       <p className="mt-1 text-xl font-bold text-slate-950">{reusableFeatures !== undefined ? reusableFeatures : "N/A"}</p>
                     </div>
                     <div className="rounded-md bg-white p-3">
                       <p className="text-xs font-semibold text-slate-500">Reusability score</p>
                       <p className="mt-1 text-xl font-bold text-slate-950">{reusabilityScore !== undefined ? `${reusabilityScore}%` : "N/A"}</p>
                     </div>
                   </div>
                  <button className="mt-4 w-full cursor-not-allowed rounded-md bg-slate-900 px-3 py-2 text-sm font-bold text-white opacity-70" type="button" disabled>
                    <PackagePlus className="mr-2 inline" size={16} />
                    Generate IP Product (Coming Soon)
                  </button>
                </article>
              );
            })}
            {!clusters.length ? (
              <div className="rounded-lg border border-dashed border-amber-300 p-6 text-sm text-amber-800">
                {similarityClusters.length > 0 
                  ? 'Product opportunities will generate from similarity clusters when IP Product Generation is enabled.'
                  : 'Wait for similarity cluster analysis to identify potential IP product opportunities.'}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Network size={18} className="text-blue-600" />
          <h3 className="text-base font-bold text-slate-950">Similarity Insights</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="table-header">
              <tr>
                <th className="px-4 py-3">Cluster</th>
                <th className="px-4 py-3">Repos</th>
                <th className="px-4 py-3">Avg similarity</th>
                <th className="px-4 py-3">Technology overlap</th>
                <th className="px-4 py-3">Reusability</th>
              </tr>
            </thead>
            <tbody>
               {insights.map((cluster, index) => {
                 const clusterProjects = listValue(cluster, ["projects", "repos", "repositories", "project_ids", "projectIds"]);
                 const avgSimilarity = percentValue(cluster, ["avg_similarity", "avgSimilarity", "similarity_percentage", "similarityPercent", "similarity_score", "similarityScore"]);
                 const technologyOverlap = firstValue(cluster, ["technology_overlap", "technologyOverlap", "tech_overlap", "techOverlap", "shared_technologies", "sharedTechnologies"]);
                 const reusabilityScore = percentValue(cluster, ["reusability_score", "reusabilityScore", "reusability_percentage", "reusabilityPercent"]);

                return (
                  <tr key={`${clusterId(cluster) || index}-insight`}>
                    <td className="table-cell font-semibold text-slate-900">{clusterName(cluster, index)}</td>
                     <td className="table-cell">{clusterProjects.length}</td>
                    <td className="table-cell">
                      <span className={`rounded-md border px-2 py-1 text-xs font-bold ${similarityTone(avgSimilarity)}`}>
                        {avgSimilarity || 0}%
                      </span>
                    </td>
                    <td className="table-cell">
                      {Array.isArray(technologyOverlap) ? technologyOverlap.join(", ") : technologyOverlap || "N/A"}
                    </td>
                     <td className="table-cell">{reusabilityScore !== undefined ? `${reusabilityScore}%` : "N/A"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!insights.length ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-6 text-sm text-slate-500">
            {similarityClusters.length > 0
              ? 'No additional similarity insights available. Review cluster cards above for details.'
              : 'No similarity clusters returned yet. Backend analysis will populate insights here.'}
          </div>
        ) : null}
      </div>
    </section>
  );
}
