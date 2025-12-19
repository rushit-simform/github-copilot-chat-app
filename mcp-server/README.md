# Filesystem MCP Server

A comprehensive Model Context Protocol (MCP) server that provides file system operations, project analysis, and development utilities for your React TypeScript project.

## Features

### 🔧 File Operations

- **Read/Write Files**: Read file contents and write new content to files
- **Directory Management**: Create, list, and delete directories
- **File Search**: Search for files using glob patterns
- **File Information**: Get detailed metadata about files and directories

### 📊 Project Analysis

- **Project Statistics**: Analyze project structure, file types, and sizes
- **Package Detection**: Automatically find package management files
- **Code Organization**: Get insights into your project's structure

### 👀 File Watching

- **Real-time Monitoring**: Watch directories for file changes
- **Event Notifications**: Get notified of file additions, modifications, and deletions
- **Selective Watching**: Watch specific directories with customizable options

## Installation & Setup

1. **Install Dependencies**

   ```bash
   cd mcp-server
   npm install
   ```

2. **Build the Server**

   ```bash
   npm run build
   ```

3. **Development Mode**
   ```bash
   npm run dev
   ```

## Available Tools

### File Operations

- `read_file` - Read the contents of a file
- `write_file` - Write content to a file
- `list_directory` - List contents of a directory
- `create_directory` - Create a new directory
- `delete_file` - Delete a file or directory

### Search & Analysis

- `search_files` - Search for files matching a pattern
- `get_file_info` - Get detailed information about a file
- `analyze_project` - Analyze project structure and statistics
- `find_package_files` - Find package management files

### Monitoring

- `watch_directory` - Start watching a directory for changes
- `stop_watching` - Stop watching a directory

## Usage Examples

### Basic File Operations

```typescript
// Read a configuration file
await mcpClient.callTool('read_file', { path: './package.json' })

// Write a new component
await mcpClient.callTool('write_file', {
  path: './src/components/NewComponent.tsx',
  content: '// React component code...',
})

// List all TypeScript files
await mcpClient.callTool('search_files', {
  pattern: '**/*.{ts,tsx}',
})
```

### Project Analysis

```typescript
// Analyze your React project
await mcpClient.callTool('analyze_project', {
  rootPath: './src',
  includeHidden: false,
})

// Find all package files
await mcpClient.callTool('find_package_files', { rootPath: '.' })
```

### Development Monitoring

```typescript
// Watch src directory for changes
await mcpClient.callTool('watch_directory', {
  path: './src',
  recursive: true,
})
```

## Integration with Your React App

This MCP server is designed to work seamlessly with your existing React TypeScript project structure:

- **Vite Configuration**: Integrates with your Vite build system
- **TypeScript Support**: Full TypeScript support and type checking
- **Ant Design Components**: Can help manage UI component files
- **Supabase Integration**: Assists with database schema and migration files

## Security Considerations

- The server operates within your project directory
- File operations are restricted to the project scope
- No external network access required
- All operations are logged for transparency

## Development Workflow Enhancement

### For React Development:

- Monitor component file changes
- Analyze component dependencies
- Track asset file modifications
- Manage configuration files

### For TypeScript Projects:

- Watch for type definition changes
- Analyze import/export patterns
- Monitor build output

### For Team Collaboration:

- Track file modifications
- Analyze project statistics
- Monitor package dependencies

## Configuration

Create a `.mcprc.json` file in your project root for custom configuration:

```json
{
  "excludePatterns": ["node_modules/**", "dist/**", ".git/**"],
  "watchPaths": ["src/**", "public/**"],
  "analysisDepth": 3,
  "enableFileWatching": true
}
```

## Troubleshooting

### Common Issues:

1. **Permission Errors**: Ensure the server has read/write access to project files
2. **Large Projects**: Use exclude patterns for better performance
3. **File Watching**: Limit watched directories to prevent system overload

### Performance Tips:

- Use specific glob patterns instead of broad searches
- Exclude large directories like `node_modules`
- Stop file watchers when not needed
- Use recursive listing sparingly for large directories

## Contributing

This MCP server is designed to be extensible. You can add new tools by:

1. Adding new tool definitions in `setupRequestHandlers()`
2. Implementing the tool logic in `setupToolHandlers()`
3. Adding proper TypeScript types
4. Including comprehensive error handling

## License

This MCP server is part of your React TypeScript project and follows the same license terms.
