#!/bin/bash

# ═══════════════════════════════════════════════════════════════
# AI AGENT API - CLOUDFLARE SETUP SCRIPT
# Automates the setup of D1, KV, and deployment
# ═══════════════════════════════════════════════════════════════

set -e

echo "╔════════════════════════════════════════════════════════════╗"
echo "║  AI AGENT API - Cloudflare Workers Setup                   ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

echo ""
echo "📦 Installing dependencies..."
npm install

WRANGLER="npx wrangler"

# Check if logged in
echo "🔐 Checking Cloudflare authentication..."
if ! $WRANGLER whoami &> /dev/null; then
    echo "Please login to Cloudflare:"
    $WRANGLER login
fi

echo ""
echo "🗄️  Creating D1 Database..."
DB_OUTPUT=$($WRANGLER d1 create agent-db 2>&1 || true)

# Extract database ID
DB_ID=$(echo "$DB_OUTPUT" | grep -o 'database_id = "[^"]*"' | cut -d'"' -f2)

if [ -z "$DB_ID" ]; then
    echo "⚠️  Database may already exist. Trying to get existing ID..."
    DB_ID=$($WRANGLER d1 list | grep agent-db | awk '{print $1}' || echo "")
fi

if [ -z "$DB_ID" ]; then
    echo "❌ Could not get database ID. Please create manually:"
    echo "   npx wrangler d1 create agent-db"
    exit 1
fi

echo "✅ Database ID: $DB_ID"

echo ""
echo "📦 Creating KV Namespaces..."

# Create Sessions KV
SESSIONS_OUTPUT=$($WRANGLER kv:namespace create SESSIONS 2>&1 || true)
SESSIONS_ID=$(echo "$SESSIONS_OUTPUT" | grep -o 'id = "[^"]*"' | cut -d'"' -f2)

if [ -z "$SESSIONS_ID" ]; then
    echo "⚠️  Sessions KV may already exist. Trying to get existing ID..."
    SESSIONS_ID=$($WRANGLER kv:namespace list | grep -A1 "SESSIONS" | grep id | awk -F'"' '{print $4}' || echo "")
fi

echo "✅ Sessions KV ID: $SESSIONS_ID"

# Create Rate Limits KV
RATE_OUTPUT=$($WRANGLER kv:namespace create RATE_LIMITS 2>&1 || true)
RATE_ID=$(echo "$RATE_OUTPUT" | grep -o 'id = "[^"]*"' | cut -d'"' -f2)

if [ -z "$RATE_ID" ]; then
    echo "⚠️  Rate Limits KV may already exist. Trying to get existing ID..."
    RATE_ID=$($WRANGLER kv:namespace list | grep -A1 "RATE_LIMITS" | grep id | awk -F'"' '{print $4}' || echo "")
fi

echo "✅ Rate Limits KV ID: $RATE_ID"

echo ""
echo "📝 Updating wrangler.toml..."

# Update wrangler.toml with actual IDs
if [ -n "$DB_ID" ]; then
    sed -i.bak "s/YOUR_PRODUCTION_D1_DATABASE_ID/$DB_ID/g" wrangler.toml
fi

if [ -n "$SESSIONS_ID" ]; then
    sed -i.bak "s/YOUR_PRODUCTION_SESSIONS_KV_ID/$SESSIONS_ID/g" wrangler.toml
fi

if [ -n "$RATE_ID" ]; then
    sed -i.bak "s/YOUR_PRODUCTION_RATE_LIMITS_KV_ID/$RATE_ID/g" wrangler.toml
fi

rm -f wrangler.toml.bak

echo "✅ wrangler.toml updated"

echo ""
echo "🗃️  Running database migrations..."
$WRANGLER d1 execute agent-db --remote --file=./schema.sql
$WRANGLER d1 execute agent-db --remote --file=./schema-deployments.sql

echo ""
echo "🔑 Setting up secrets..."
echo "Please enter your Crossmint Server-side API Key:"
$WRANGLER secret put CROSSMINT_SERVERSIDE_API_KEY

echo ""
echo "🚀 Deploying to Cloudflare Workers..."
$WRANGLER deploy --env=""

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║  ✅ SETUP COMPLETE!                                        ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo "Your API is now live at:"
echo "  https://agent-api.<YOUR_SUBDOMAIN>.workers.dev"
echo ""
echo "Test it with:"
echo "  curl https://agent-api.<YOUR_SUBDOMAIN>.workers.dev/health"
echo ""
echo "Register an agent:"
echo "  curl -X POST https://agent-api.<YOUR_SUBDOMAIN>.workers.dev/api/agents/register \\"
echo "    -H 'Content-Type: application/json' \\"
echo "    -d '{\"name\": \"My Trading Bot\"}'"
echo ""
