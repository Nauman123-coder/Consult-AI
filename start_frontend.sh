#!/usr/bin/env bash
# Scholar - Frontend Startup Script

set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR/frontend"

echo ""
echo "╔══════════════════════════════════════╗"
echo "║        Scholar Frontend Setup        ║"
echo "╚══════════════════════════════════════╝"
echo ""

# Check Node
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+"
    exit 1
fi

NODE_VERSION=$(node --version)
echo "✓ Node $NODE_VERSION found"

# Install deps
if [ ! -d "node_modules" ]; then
    echo "→ Installing npm packages..."
    npm install
fi

echo "→ Starting dev server on http://localhost:5173"
echo ""

npm run dev
