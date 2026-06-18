#!/bin/bash
# Deploy the website to the production droplet.
# This pushes the current branch to the central Git repository,
# which triggers the post-receive hook to update the live site.

set -e

REMOTE="production"
BRANCH="$(git rev-parse --abbrev-ref HEAD)"

echo "Deploying branch: $BRANCH"
git push "$REMOTE" "$BRANCH"

echo "Deploy complete."
