# FlowLens NIDS

FlowLens NIDS (Network Intrusion Detection System) is a React-based SOC dashboard for exploring network flow monitoring, intrusion alerts, and analyst workflows. Its proposed pipeline collects offline CIC-IDS2017 records or authorized live packets, prepares flow features, classifies known attacks, detects anomalies, and explains alerts.

> **Local workspace:** this web app currently uses simulated or imported data. It does not capture packets or connect to the separately trained Python/Streamlit model. Browser-persisted settings, incidents, flows, and integration preferences make it usable as a local product UI until a live sensor/API is connected.

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). To create and preview a production build:

```bash
npm run build
npm run preview
```

The dashboard includes a command center, searchable live traffic explorer, CSV import/export, safe attack simulations, incident triage, analytics, model comparison, browser-persisted preferences and workspace data, and integration status. Incidents and flow records remain in local browser storage and survive reloads. The project report also identifies NSL-KDD as a fallback dataset and lists Random Forest, XGBoost, Logistic Regression, Isolation Forest, and planned SHAP explanations.

Flow CSV import expects a header row with `time`, `source`, `destination`, `port`, `protocol`, `packets`, `flag`, and `severity` columns. `duration` is optional; unknown severity values are imported as `Normal`.

The saved Random Forest artifact runs separately from this React app. Model evaluation scores and live detection results have not been connected or verified here; the figures in the dashboard are labeled demo data. The proposed Phase 2 work includes dataset preprocessing, model benchmarking, Scapy-based capture, and Streamlit/model integration.

## GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds the app and deploys it to GitHub Pages on pushes to `main`. In the repository, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The Vite build automatically uses the `/Cnproject/` path on GitHub Pages.

## Remaining integration work

- Implement authorized packet capture and flow feature extraction in a backend/sensor.
- Expose the separately trained CIC-IDS2017 model through an authenticated scoring API.
- Connect streamed detections and incident updates to a persistent data service.
- Configure production authentication, authorization, and secret management before using real network data.
