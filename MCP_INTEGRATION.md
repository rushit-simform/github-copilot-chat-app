# 🚀 React Chat App with MCP FileSystem Server

A modern React TypeScript chat application enhanced with Model Context Protocol (MCP) FileSystem server for comprehensive project management and development utilities.

## 🌟 Features

### 💬 Chat Application

- Real-time messaging with Supabase
- User authentication and management
- Modern UI with Ant Design
- TypeScript for type safety
- React Query for data management

### 🛠️ MCP FileSystem Server

- **File Operations**: Read, write, create, delete files and directories
- **Project Analysis**: Comprehensive project statistics and insights
- **Smart Search**: Glob pattern-based file search
- **Real-time Monitoring**: Watch directories for changes
- **Package Detection**: Automatically find and analyze package files
- **React/TypeScript Utilities**: Specialized tools for React development

## 📋 Prerequisites

- Node.js 18+ and npm/yarn
- Git
- A Supabase account (for chat functionality)

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <your-repo>
cd github-copilot-chat-app
yarn install
```

### 2. Setup MCP Server

```bash
# Run the automated setup script
./setup-mcp.sh
```

### 3. Configure Supabase

1. Create a new Supabase project
2. Copy your project URL and anon key
3. Update `src/lib/supabaseClient.ts` with your credentials

### 4. Create Database Tables

Run these SQL commands in your Supabase SQL editor:

```sql
-- Users table
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages table
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID REFERENCES users(id),
  receiver_id UUID REFERENCES users(id),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Project analysis table (for MCP data storage)
CREATE TABLE project_analysis (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  analysis_data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_analysis ENABLE ROW LEVEL SECURITY;

-- Create policies (adjust as needed)
CREATE POLICY "Users can view all users" ON users FOR SELECT USING (true);
CREATE POLICY "Users can insert themselves" ON users FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view all messages" ON messages FOR SELECT USING (true);
CREATE POLICY "Users can insert messages" ON messages FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view their analysis" ON project_analysis FOR SELECT USING (true);
CREATE POLICY "Users can insert their analysis" ON project_analysis FOR INSERT WITH CHECK (true);
```

### 5. Start Development

```bash
# Terminal 1: Start React app
yarn dev

# Terminal 2: Start MCP server
npm run mcp:start

# Access your app at http://localhost:5173
```

## 📁 Project Structure

```
github-copilot-chat-app/
├── 📂 src/
│   ├── 📂 components/
│   │   └── MCPDashboard.tsx     # MCP integration dashboard
│   ├── 📂 pages/
│   │   ├── ChatPage.tsx         # Main chat interface
│   │   └── LoginPage.tsx        # User login
│   ├── 📂 lib/
│   │   ├── supabaseClient.ts    # Supabase configuration
│   │   └── mcpClient.ts         # MCP client integration
│   └── index.tsx                # Main app with navigation
├── 📂 mcp-server/               # MCP FileSystem Server
│   ├── 📂 src/
│   │   └── index.ts             # MCP server implementation
│   ├── package.json             # MCP server dependencies
│   └── README.md               # MCP server documentation
├── 📂 public/                  # Static assets
├── setup-mcp.sh               # Automated MCP setup script
├── .mcprc.json                # MCP configuration
└── package.json               # Main project dependencies
```

## 🎯 MCP Dashboard Features

Access the MCP Dashboard by clicking the "MCP Dashboard" button in the top navigation.

### 📊 Project Overview

- **File Statistics**: Total files, project size, file type distribution
- **Package Analysis**: Detected package management files
- **Visual Analytics**: Progress bars and charts for project insights

### 🗂️ File Explorer

- **Interactive Tree View**: Navigate your project structure
- **File Details**: View metadata, size, modification dates
- **Quick Access**: Jump to specific files and directories

### 🔍 Smart Search

- **Glob Patterns**: Search using patterns like `*.tsx`, `**/*.css`
- **Real-time Results**: Instant search across your project
- **File Type Filtering**: Find specific types of files quickly

### 👀 File Watching

- **Real-time Monitoring**: Watch directories for changes
- **Event Notifications**: Get notified of file modifications
- **Selective Watching**: Monitor specific paths

## 🔧 MCP Server API

The MCP server provides these tools:

### File Operations

```typescript
await mcpClient.readFile(path)
await mcpClient.writeFile(path, content)
await mcpClient.createDirectory(path)
await mcpClient.deleteFile(path)
```

### Project Analysis

```typescript
await mcpClient.analyzeProject(rootPath, includeHidden)
await mcpClient.findPackageFiles(rootPath)
```

### Search & Discovery

```typescript
await mcpClient.searchFiles(pattern, directory)
await mcpClient.getFileInfo(path)
await mcpClient.listDirectory(path, recursive)
```

### File Watching

```typescript
await mcpClient.watchDirectory(path, recursive)
await mcpClient.stopWatching(path)
```

## 🛡️ Security & Best Practices

### MCP Server Security

- Operates within project directory scope
- No external network access required
- All operations are logged and auditable
- File access is restricted to project files

### Development Workflow

- **Version Control**: MCP server dist/ is gitignored
- **Environment Isolation**: Server runs in separate process
- **Error Handling**: Comprehensive error reporting and recovery
- **Performance**: Optimized for large projects with exclude patterns

## 🎨 Customization

### MCP Configuration

Edit `.mcprc.json` to customize:

```json
{
  "configuration": {
    "excludePatterns": ["node_modules/**", "dist/**"],
    "watchPaths": ["src/**", "public/**"],
    "analysisDepth": 3,
    "enableFileWatching": true,
    "maxFileSize": "10MB"
  }
}
```

### UI Customization

- Modify `MCPDashboard.tsx` for UI changes
- Update Ant Design theme in main CSS
- Add custom MCP tools in `mcpClient.ts`

## 🚀 Deployment

### Building for Production

```bash
# Build React app
yarn build

# Build MCP server
npm run mcp:build
```

### Environment Variables

Create `.env` file:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new MCP tools
5. Submit a pull request

### Adding New MCP Tools

1. Add tool definition in `mcp-server/src/index.ts`
2. Implement tool logic with proper error handling
3. Add client method in `src/lib/mcpClient.ts`
4. Update dashboard UI if needed
5. Document the new feature

## 🐛 Troubleshooting

### Common Issues

**MCP Server Won't Start**

- Check Node.js version (18+)
- Verify dependencies: `cd mcp-server && npm install`
- Rebuild: `npm run mcp:build`

**Connection Issues**

- Ensure MCP server is running
- Check console for error messages
- Verify file permissions

**Performance Issues**

- Update exclude patterns in `.mcprc.json`
- Limit file watching to specific directories
- Reduce analysis depth for large projects

### Debug Mode

```bash
# Start MCP server with debug logging
cd mcp-server && npm run dev
```

## 📚 Resources

- [Model Context Protocol Specification](https://spec.modelcontextprotocol.io/)
- [React Documentation](https://react.dev/)
- [Ant Design Components](https://ant.design/components/overview/)
- [Supabase Documentation](https://supabase.com/docs)
- [Vite Documentation](https://vitejs.dev/)

## 📄 License

This project is licensed under the MIT License. See the LICENSE file for details.

## 🙏 Acknowledgments

- Built with React, TypeScript, and Ant Design
- Model Context Protocol for extensible AI integration
- Supabase for real-time chat functionality
- Vite for fast development experience

---

**Happy coding with MCP! 🚀**

For questions or support, please open an issue in the repository.
