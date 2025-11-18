# Repository Guidelines

## Project Structure & Module Organization
The repo splits into `backend/` for the Flask prediction API and `fontend/` for the Create React App dashboard. Core backend code lives in `backend/heart_risk` where `controllers/` expose HTTP routes, `services/` mediate models, and helpers such as `risk_logic.py` and `model_utils.py` centralize shared logic. Datasets stay in `backend/database/`, while serialized pipelines land in `backend/models/`.

## Build, Test, and Development Commands
Inside `backend/`, install deps with `python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt`, then run `python app.py` to expose `/health` and `/predict` on `localhost:5000`. Retrain the classifier with `python train_model.py` whenever you update data or features; the script reports accuracy before rewriting `models/svm_model.pkl`. In `fontend/`, execute `npm install`, `npm start` for dev, `npm run build` for optimized bundles, and `npm test` for the Jest/React Testing Library watcher.

## Coding Style & Naming Conventions
Follow PEP 8 (4-space indent, snake_case) in Python modules and keep each file focused on one concern: validators, services, or config. React code is TypeScript-based; components stay PascalCase (`RiskForm.tsx`), hooks live in `use*.ts`, CSS belongs alongside components under `src/`, and user-facing strings remain Vietnamese while API payload keys stay English.

## Testing Guidelines
UI tests sit next to components as `*.test.tsx` files that assert rendering, validation, and API plumbing; run them with `npm test -- --watch=false`. Backend coverage is manual for now, so add `backend/tests/test_<module>.py` with `pytest` plus `flask.testing` or `requests` to exercise validators and `PredictionService`. Until those land, keep a `sample_payload.json` handy and run `curl -X POST http://localhost:5000/predict -H "Content-Type: application/json" -d @sample_payload.json` after each API or model change.

## Commit & Pull Request Guidelines
Git metadata is absent in this export, so adopt short imperative messages such as `backend: add BMI normalization` or `frontend: hook up predict call`, and keep commits scoped to a single layer (API, model, UI). Pull requests should explain the change, list commands/tests executed, link related issues, and note any new datasets or regenerated models so reviewers can reproduce the prediction state.

## Security & Configuration Tips
Never commit PHI or raw medical exports; only sanitized CSVs under `backend/database/` belong in Git, with bulk data stored elsewhere. Keep secrets in environment variables or React `.env.local` files ignored by Git, and avoid hardcoding them in `config.py`. Disable Flask debug for anything beyond local dev.
