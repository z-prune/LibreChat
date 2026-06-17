#!/bin/bash
set -euo pipefail

HARBOR_HOST=harbor.goeroptics.com
HARBOR_PROJECT=mes
IMAGE_NAME=lcc
VERSION="${1:-latest}"

IMAGE_TAG="${HARBOR_HOST}/${HARBOR_PROJECT}/${IMAGE_NAME}:${VERSION}"

echo "==> 镜像标签: ${IMAGE_TAG}"

# 登录 Harbor（仅当凭证存在时）
if [ -n "${HARBOR_USERNAME:-}" ] && [ -n "${HARBOR_PASSWORD:-}" ]; then
  echo "==> 登录 Harbor: ${HARBOR_HOST}"
  echo "${HARBOR_PASSWORD}" | docker login "${HARBOR_HOST}" \
    -u "${HARBOR_USERNAME}" --password-stdin
fi

# 切换到项目根目录
cd "$(dirname "$0")/.."

echo "==> 构建镜像..."
docker build -f Dockerfile.dev -t "${IMAGE_TAG}" .

echo "==> 推送镜像到 Harbor..."
docker push "${IMAGE_TAG}"

echo "==> 完成: ${IMAGE_TAG}"
