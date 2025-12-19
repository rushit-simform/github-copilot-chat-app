#!/bin/bash

# MCP FileSystem Server Setup Script
# This script sets up the MCP server for your React TypeScript project

set -e

echo "🚀 Setting up MCP FileSystem Server for React TypeScript Project"
echo "================================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if we're in the correct directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}Error: package.json not found. Please run this script from your project root.${NC}"
    exit 1
fi

echo -e "${YELLOW}📦 Installing MCP Server Dependencies...${NC}"
cd mcp-server

# Install MCP server dependencies
if [ ! -f "package.json" ]; then
    echo -e "${RED}Error: MCP server package.json not found.${NC}"
    exit 1
fi

npm install

echo -e "${YELLOW}🔨 Building MCP Server...${NC}"
npm run build

echo -e "${YELLOW}📝 Creating MCP Configuration...${NC}"
cd ..

# Create MCP configuration file
cat > .mcprc.json << EOL
{
  "server": {
    "name": "filesystem-mcp-server",
    "version": "1.0.0",
    "executable": "node",
    "args": ["./mcp-server/dist/index.js"],
    "workingDirectory": "."
  },
  "configuration": {
    "excludePatterns": [
      "node_modules/**",
      "dist/**", 
      ".git/**",
      "build/**",
      "coverage/**"
    ],
    "watchPaths": [
      "src/**",
      "public/**"
    ],
    "analysisDepth": 3,
    "enableFileWatching": true,
    "maxFileSize": "10MB"
  },
  "features": {
    "fileOperations": true,
    "directoryWatching": true,
    "projectAnalysis": true,
    "searchCapabilities": true,
    "realTimeMonitoring": true
  }
}
EOL

echo -e "${GREEN}✅ MCP Configuration created at .mcprc.json${NC}"

# Update .gitignore if it exists
if [ -f ".gitignore" ]; then
    if ! grep -q "mcp-server/dist" .gitignore; then
        echo "" >> .gitignore
        echo "# MCP Server" >> .gitignore
        echo "mcp-server/dist/" >> .gitignore
        echo "mcp-server/node_modules/" >> .gitignore
        echo -e "${GREEN}✅ Updated .gitignore with MCP server patterns${NC}"
    fi
fi

# Create MCP startup script
cat > start-mcp-server.sh << 'EOL'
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
EOL

chmod +x start-mcp-server.sh

echo -e "${GREEN}✅ Created MCP server startup script: start-mcp-server.sh${NC}"

# Create package.json script entries
if command -v jq &> /dev/null; then
    # Add MCP scripts to main package.json
    jq '.scripts["mcp:build"] = "cd mcp-server && npm run build"' package.json > package.json.tmp && mv package.json.tmp package.json
    jq '.scripts["mcp:start"] = "./start-mcp-server.sh"' package.json > package.json.tmp && mv package.json.tmp package.json
    jq '.scripts["mcp:dev"] = "cd mcp-server && npm run dev"' package.json > package.json.tmp && mv package.json.tmp package.json
    echo -e "${GREEN}✅ Added MCP scripts to package.json${NC}"
else
    echo -e "${YELLOW}⚠️ jq not found. Please manually add these scripts to your package.json:${NC}"
    echo '  "mcp:build": "cd mcp-server && npm run build",'
    echo '  "mcp:start": "./start-mcp-server.sh",'
    echo '  "mcp:dev": "cd mcp-server && npm run dev"'
fi

echo ""
echo -e "${GREEN}🎉 MCP FileSystem Server Setup Complete!${NC}"
echo ""
echo -e "${YELLOW}📋 Next Steps:${NC}"
echo "1. Start your React development server: yarn dev"
echo "2. In another terminal, start the MCP server: npm run mcp:start"
echo "3. Open your app and navigate to the MCP Dashboard"
echo ""
echo -e "${YELLOW}🔧 Available MCP Features:${NC}"
echo "• File Operations (read, write, delete, create directories)"
echo "• Project Analysis (file types, sizes, statistics)"
echo "• File Search (glob patterns, recursive search)"
echo "• Real-time File Watching (monitor changes)"
echo "• Package Management Detection"
echo "• React/TypeScript specific utilities"
echo ""
echo -e "${YELLOW}📚 Documentation:${NC}"
echo "• MCP Server README: ./mcp-server/README.md"
echo "• Configuration: ./.mcprc.json"
echo "• Usage examples in the React dashboard"
echo ""
echo -e "${GREEN}Happy coding with MCP! 🚀${NC}"
