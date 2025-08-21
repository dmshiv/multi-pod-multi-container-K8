#!/bin/bash
set -e

PROJECT_NAME=$(basename "$(pwd)")
echo "Cleaning up Docker project: $PROJECT_NAME"

# 1. Stop & remove containers, networks, and volumes
docker compose down -v --remove-orphans

# 2. Remove images used by this project
echo "Removing images used by docker compose..."
IMAGES=$(docker compose images -q | sort -u)
if [ -n "$IMAGES" ]; then
    docker rmi -f $IMAGES || true
else
    echo "No images found for this project."
fi

# 3. Remove any containers with project name still hanging
echo "Removing leftover containers..."
LEFTOVER_CONTAINERS=$(docker ps -a --filter "name=${PROJECT_NAME}_" -q)
if [ -n "$LEFTOVER_CONTAINERS" ]; then
    docker rm -f $LEFTOVER_CONTAINERS || true
fi

# 4. Remove custom networks related to this project
echo "Removing custom networks..."
NETWORKS=$(docker network ls --filter "name=${PROJECT_NAME}_" --format "{{.Name}}")
if [ -n "$NETWORKS" ]; then
    docker network rm $NETWORKS || true
fi

# 5. Prune dangling images and volumes
docker image prune -f
docker volume prune -f

echo "Full cleanup completed for project: $PROJECT_NAME"

