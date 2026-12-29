#!/usr/bin/env bash
# Puts Music in Style on Google Cloud Run with a GPU. Run it in Google Cloud Shell. Running it again updates the site.
set -euo pipefail
cd "$(dirname "$0")"
NAME=music-in-style; REGION="${REGION:-europe-west4}"
PROJECT="${1:-$(gcloud config get-value project 2>/dev/null || true)}"
if [ -z "$PROJECT" ] || [ "$PROJECT" = "(unset)" ]; then echo "לא נבחר פרויקט. הרץ שוב עם מזהה הפרויקט: bash deploy.sh PROJECT_ID"; gcloud projects list; exit 1; fi
if [ "$(gcloud billing projects describe "$PROJECT" --format='value(billingEnabled)' 2>/dev/null)" != "True" ]; then
  echo "בפרויקט $PROJECT עוד לא מופעל חיוב, ו-Google דורשת אותו בשביל GPU: https://console.cloud.google.com/billing/linkedaccount?project=$PROJECT"; exit 1; fi
echo "פרויקט: $PROJECT. Google תחייב לפי שימוש. כשאף אחד לא מפריד שיר, השרת נכבה."
read -rp "להמשיך? (y/n) " a; [ "$a" = y ] || exit 0
while :; do read -rsp "בחר קוד כניסה לאתר (לפחות 8 תווים): " CODE; echo; [ "${#CODE}" -ge 8 ] && [[ "$CODE" =~ ^[A-Za-z0-9_-]+$ ]] && break; echo "רק אותיות באנגלית, מספרים, - ו-_, לפחות 8"; done
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com --project "$PROJECT"
gcloud run deploy "$NAME" --source . --project "$PROJECT" --region "$REGION" --quiet \
  --gpu 1 --gpu-type nvidia-l4 --no-gpu-zonal-redundancy --cpu 4 --memory 16Gi --no-cpu-throttling \
  --min-instances 0 --max-instances 1 --concurrency 40 --timeout 600 --allow-unauthenticated \
  --set-env-vars "ACCESS_CODE=$CODE"
echo; echo "האתר שלך:"; gcloud run services describe "$NAME" --project "$PROJECT" --region "$REGION" --format='value(status.url)'
