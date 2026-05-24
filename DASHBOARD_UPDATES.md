# Dashboard Restructuring & Metrics Visualization - Update Guide

## Overview
The React dashboard has been successfully restructured and enhanced to display comprehensive metrics visualization with 6 key panels for the central_pipeline project. The dashboard now provides real-time insights into project metrics, quality scores, duplication analysis, and workflow activity.

## Changes Made

### 1. API Service Enhancement (`src/services/api.js`)
Added new metric endpoints to support the enhanced dashboard:

- `getOrgSummary()` → GET `/api/org-summary/`
- `getDuplicationScores()` → GET `/api/duplication-scores/`
- `getQualityScores()` → GET `/api/quality-scores/`
- `getQADocsStatus()` → GET `/api/qa-docs-status/`
- `getWorkflowEvents()` → GET `/api/workflow-events/`
- `getSimilarityClusters()` → GET `/api/similarity-clusters/` ⭐ **NEW**

**Enhanced `getDashboardData()` function** now fetches all metric data in parallel with fallback handling.

### 2. Dashboard Layout Restructure (`src/pages/Dashboard.jsx`)
**New Grid Layout:**
```
┌─────────────────────────────────────────┐
│         Header + Description            │
├─────────────────────────────────────────┤
│       Admin Controls (Full Width)        │
├─────────────────────────────────────────┤
│     Org Overview Panel (Full Width)      │
├──────────────────┬──────────────────────┤
│ Duplication Panel │  Quality Board Panel │
├──────────────────┴──────────────────────┤
│  QA & Docs Panel  │  Workflow Feed Panel │
└─────────────────────────────────────────┘
```

**Responsive Breakpoints:**
- Mobile: Single column layout
- Tablet (lg): Two-column grids for metrics panels
- Desktop (xl): Optimized multi-column layouts with proportional spacing

### 3. Component Enhancements

#### OrgOverviewPanel (`src/components/OrgOverviewPanel.jsx`)
- **New metrics added:**
  - Overall Health Score (% of healthy projects)
  - Calculated based on project pipeline success rates
  - Color-coded indicator (Green: 80%+, Amber: 50-79%, Red: <50%)
- **New similarity cluster metrics:**
  - "Similar Project Clusters Found" - Count of AI-detected clusters ⭐ **NEW**
  - "High-Potential IP Opportunities" - Clusters with high reusability potential ⭐ **NEW**
- **Improved UI:**
  - Last scan timestamp footer
  - Better status indicators with contextual colors
  - Enhanced visual hierarchy

#### DuplicationPanel (`DuplicationPanel.jsx`) ⭐ **MAJOR UPDATE**
- **⭐ STAR PANEL TRANSFORMATION:**
  - Now prominently displays "Similar Project Clusters" as the main feature
  - Large, visually striking cluster cards with orange/red accents
  - Each cluster shows:
    - Cluster name / Suggested IP Product name
    - List of projects with similarity percentages
    - "Potential IP Product" badge
    - "Generate New Product" button (disabled with "Coming Soon" tooltip)
    - Shared features count and reusability score
- **Enhanced visual design:**
  - Red/orange gradient header to emphasize importance
  - Color-coded similarity percentages (red for >80%, orange for >60%)
  - Professional card layout with hover effects
  - Empty state with network icon when no clusters available

#### WorkflowFeed (`src/components/WorkflowFeed.jsx`)
- **Timeline improvements:**
  - Relative time display (e.g., "2h ago", "now")
  - Better empty state message with icon
  - Improved status visualization with color-coded icons
  - Event count display in header
  - Hover effects for better interactivity
  - Up to 10 recent events displayed

## 6 Dashboard Panels

### 1. **Org Overview Panel** 🏢
Displays organization-wide pipeline metrics:
- Total projects count
- Recent runs (last 7 days)
- Pipeline success rate %
- Overall health score

### 2. **Admin Controls** ⚙️
Project management and export tools:
- Search/filter projects by name, path, or URL
- Export dashboard report as JSON
- Settings access
- Project count display

### 3. **Duplication Panel** 📋
Code duplication analysis:
- Area chart showing duplication scores per project
- Similar project detection count
- Duplicate percentage per project
- Projects below 70 duplication health threshold

### 4. **Quality Board** 📊
Project quality metrics:
- Bar chart with Quality/Workflow/Overall scores
- Issue severity breakdown (Critical/Warning/Healthy)
- Average quality score
- Top 3 projects by quality

### 5. **QA & Docs Panel** ✅
Testing and documentation coverage:
- QA test health percentage
- Documentation coverage percentage
- Agent status cards (QA & README agents)
- Recommendations count for improvement

### 6. **Workflow Feed** 🔄
Recent activity timeline:
- Recent commits and merge requests
- Release activity
- Workflow events timeline
- Status indicators per event
- Relative timestamp display

## Data Flow

```
Dashboard.jsx (Main Container)
    ↓
getDashboardData() from API
    ↓
├── /api/projects/ (Admin Controls, Org Overview)
├── /api/pipeline-runs/ (Org Overview, Workflow Feed)
├── /api/agent-status/ (QA & Docs)
├── /api/intelligence-scores/ (Duplication, Quality, QA & Docs)
├── /api/org-summary/ (Optional: Org Overview)
├── /api/duplication-scores/ (Optional: Duplication Panel)
├── /api/quality-scores/ (Optional: Quality Board)
├── /api/qa-docs-status/ (Optional: QA & Docs)
├── /api/workflow-events/ (Optional: Workflow Feed)
└── /api/similarity-clusters/ (⭐ NEW: Duplication Panel, Org Overview)
    ↓
State Management (useMemo for filtering)
    ↓
Panel Components (Filtered Data Display)
```

## Backend API Requirements

### Core Endpoints (Required)
The dashboard works with existing endpoints, but optimal experience requires:

**GET `/api/org-summary/`**
```json
{
  "total_projects": 45,
  "recent_activity_count": 12,
  "overall_health_score": 82,
  "last_scan_timestamp": "2026-05-04T10:30:00Z"
}
```

**GET `/api/quality-scores/`**
```json
[
  {
    "project_id": 1,
    "project": { "id": 1, "name": "Project A" },
    "quality_score": 85,
    "workflow_score": 78,
    "overall_score": 82,
    "timestamp": "2026-05-04T10:00:00Z"
  }
]
```

**GET `/api/duplication-scores/`**
```json
[
  {
    "project_id": 1,
    "project": { "id": 1, "name": "Project A" },
    "duplication_score": 65,
    "duplicate_files_count": 23,
    "duplicate_percentage": 35
  }
]
```

**GET `/api/qa-docs-status/`**
```json
[
  {
    "project_id": 1,
    "qa_test_coverage": 75,
    "documentation_coverage": 88,
    "issues_count": 5,
    "recommendations_count": 3
  }
]
```

**GET `/api/similarity-clusters/`** ⭐ **NEW**
```json
[
  {
    "id": 1,
    "cluster_name": "Authentication Module Cluster",
    "suggested_ip_product_name": "Unified Auth Service",
    "similarity_percentage": 85,
    "projects": [
      {"id": 1, "name": "Project A"},
      {"id": 2, "name": "Project B"}
    ],
    "shared_feature_count": 12,
    "reusability_score": 78
  }
]
```

## Features

✅ **Real-time Data Visualization**
- Live dashboard with auto-refresh capable
- Multiple chart types (bar, area charts)
- Color-coded status indicators

✅ **Responsive Design**
- Mobile-first approach
- Adaptive grid layouts
- Touch-friendly controls

✅ **Performance Optimized**
- Parallel API requests
- Memoized filtering
- Efficient re-renders

✅ **Professional Styling**
- Tailwind CSS utilities
- Consistent color scheme
- Accessible contrast ratios

✅ **Error Handling**
- Graceful fallbacks for missing data
- User-friendly error messages
- Fallback to existing endpoints

✅ **Export Functionality**
- JSON report generation
- All metrics included
- Timestamp tracking

## Running the Dashboard

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm build
```

Environment variable configuration:
```
REACT_APP_API_URL=http://localhost:8000
REACT_APP_APP_NAME=Central Pipeline Dashboard
```

## Browser Compatibility
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Android)

## Responsive Breakpoints

- **sm**: 640px
- **lg**: 1024px
- **xl**: 1280px

## Future Enhancements

- [ ] Real-time updates with WebSocket
- [ ] Advanced filtering options
- [ ] Custom date range selection
- [ ] Trend analysis graphs
- [ ] Comparison views between projects
- [ ] Historical data tracking
- [ ] Email notifications
- [ ] Role-based access control

## Troubleshooting

**Dashboard not loading data:**
1. Verify backend is running on `http://localhost:8000`
2. Check browser console for CORS errors
3. Ensure all required endpoints are implemented

**Charts not rendering:**
1. Verify data format matches expected structure
2. Check recharts library is properly installed
3. Ensure data has at least 1 entry for chart display

**Responsive layout issues:**
1. Clear browser cache
2. Verify Tailwind CSS is properly built
3. Check browser developer tools for media query support

## File Structure
```
src/
├── pages/
│   └── Dashboard.jsx          (Main container - updated with similarityClusters)
├── components/
│   ├── AdminControls.jsx      (Panel 1)
│   ├── OrgOverviewPanel.jsx   (Panel 2 - ⭐ NEW similarity metrics)
│   ├── DuplicationPanel.jsx   (Panel 3 - ⭐ MAJOR UPDATE: star panel)
│   ├── QualityBoard.jsx       (Panel 4)
│   ├── QADocsPanel.jsx        (Panel 5)
│   ├── WorkflowFeed.jsx       (Panel 6)
│   └── ...other components
└── services/
    └── api.js                 (API integration - ⭐ NEW similarity-clusters endpoint)
```

## Version Info
- React: 18.3.1
- Tailwind CSS: 3.4.10
- Recharts: 2.12.7
- Lucide Icons: 0.468.0
- Axios: 1.7.7

---

**Last Updated:** May 4, 2026  
**Dashboard Version:** 3.0.0 ⭐ **Similarity Clusters Release**
