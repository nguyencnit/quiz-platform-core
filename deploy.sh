#!/bin/bash

# Dừng script ngay lập tức nếu có lệnh bị lỗi
set -e

# --- CẤU HÌNH ---
REPO_URL="github.com/username/repo-name.git" # CẬP NHẬT URL REPO CỦA BẠN Ở ĐÂY (bỏ https://)
DEFAULT_BRANCH="main"
DEFAULT_TOKEN="" # Có thể set token mặc định ở đây (không khuyến khích hardcode)

# --- NHẬN THAM SỐ ---
TARGET_BRANCH=${1:-$DEFAULT_BRANCH}
GITHUB_TOKEN=${2:-$DEFAULT_TOKEN}

echo "=================================================="
echo "🚀 DEPLOYMENT SCRIPT - AWS SAA-C03 QUIZ PLATFORM"
echo "=================================================="
echo "📍 Target Branch: $TARGET_BRANCH"

# --- XỬ LÝ GIT AUTHENTICATION ---
if [ -n "$GITHUB_TOKEN" ]; then
    echo "🔑 GitHub Token provided. Configuring remote..."
    # Cấu hình remote URL với Token
    # Format: https://TOKEN@github.com/user/repo.git
    git remote set-url origin "https://${GITHUB_TOKEN}@${REPO_URL}"
    echo "✅ Remote configured with Token."
else
    echo "ℹ️  No GitHub Token provided. Using existing git credentials."
fi

echo "=================================================="

# --- GIT OPERATIONS ---
echo "⬇️  Fetching latest code..."
git fetch --all

echo "🔀 Switching to branch: $TARGET_BRANCH..."
git checkout $TARGET_BRANCH

echo "📥 Pulling latest changes..."
git pull origin $TARGET_BRANCH

# --- DOCKER OPERATIONS ---
echo "🛑 Stopping existing containers..."
docker-compose down

echo "🏗️  Building and Starting containers..."
docker-compose up -d --build

# --- POST-DEPLOYMENT ---
echo "⏳ Waiting for Database to initialize (20s)..."
sleep 20

echo "🌱 Running Database Migrations..."
docker-compose exec -T backend npm run migrate:topics || echo "⚠️  Migration warning."

echo "🧹 Cleaning up unused Docker images..."
docker image prune -f

echo "=================================================="
echo "✅ DEPLOYMENT SUCCESSFUL!"
echo "=================================================="