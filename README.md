# Central Pipeline Dashboard

Read-only React dashboard for visualizing results produced by the `central_pipeline` agents. The frontend does not start, stop, schedule, or control pipeline agents. It displays project metrics, agent statuses, pipeline run history, and intelligence scores exposed by the Django REST API.

## Requirements

- Node.js 18+
- Backend API running at `http://localhost:8000`

## Setup

```bash
npm install
cp .env.example .env
npm start
```

The app runs at `http://localhost:3000` and reads API data from `REACT_APP_API_URL`.

## API Endpoints

The frontend reads these backend endpoints:

- `GET /api/projects/`
- `GET /api/projects/{id}/`
- `GET /api/pipeline-runs/`
- `GET /api/agent-status/`
- `GET /api/intelligence-scores/`

## Pages

- Dashboard: org overview, duplication, quality, QA/docs, workflow feed, and admin display controls
- Projects: searchable list of projects
- Project Detail: scores, agent status, pipeline history, issues, and activity timeline
- Pipeline History: sortable and filterable run table
- Configuration: backend connection and frontend configuration status

## Notes

Pipeline agents run independently from the command line or scheduled tasks, for example with `python run.py` in the central pipeline project. This dashboard only visualizes data already sent to the backend.
