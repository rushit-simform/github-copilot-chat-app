#!/bin/bash

# Start MCP FileSystem Server
echo "🚀 Starting MCP FileSystem Server..."

cd mcp-server

# Check if built
if [ ! -d "dist" ]; then
    echo "📦 Building MCP server..."
    npm run build
fi

# Start the server
echo "▶️ MCP Server starting on stdio..."
node dist/index.js
