#!/usr/bin/env bash
# Met à jour les règles d'accès de la base, et rien d'autre. À lancer dans Google Cloud Shell : bash regles.sh
set -euo pipefail
cd "$(dirname "$0")"
OWNER=$(gcloud config get-value account 2>/dev/null || true)
[[ "$OWNER" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+$ ]] || { echo "Aucun compte Google détecté. Ouvre https://shell.cloud.google.com, puis relance."; exit 1; }

# Le projet créé par installer.sh, jamais un nouveau
PROJECT=${1:-}
if [ -z "$PROJECT" ]; then
  LIST=$(gcloud projects list --filter 'projectId:mootybrary-* AND lifecycleState:ACTIVE' --format 'value(projectId)')
  case $(printf '%s' "$LIST" | grep -c . || true) in
    1) PROJECT=$LIST ;;
    0) echo "Aucun projet Mootybrary sur le compte $OWNER. Ouvre Cloud Shell avec le compte propriétaire de l'appli, puis relance."; exit 1 ;;
    *) printf 'Plusieurs projets trouvés :\n%s\nRelance avec le bon : bash regles.sh nom-du-projet\n' "$LIST"; exit 1 ;;
  esac
fi
read -rp "Propriétaire de l'appli : $OWNER (projet $PROJECT). C'est bien toi ? (o/n) " OK
[[ "$OK" =~ ^[oOyY] ]] || { echo "Arrêté, rien n'a changé."; exit 1; }

sed "s/ADRESSE_AUTORISEE/$OWNER/" firestore.rules > firestore.local.rules
echo '{ "firestore": { "rules": "firestore.local.rules" } }' > firebase.local.json
npx --yes firebase-tools@16.0.1 --config firebase.local.json deploy --only firestore:rules --project "$PROJECT" --non-interactive
printf '\n\033[1mTerminé.\033[0m Dans l'"'"'appli : Mon compte, Comptes invités.\n'
