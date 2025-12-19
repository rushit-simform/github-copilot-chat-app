#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import fs from "fs-extra";
import path from "path";
import { glob } from "glob";
import mime from "mime-types";
import chokidar from "chokidar";

interface ProjectStats {
  totalFiles: number;
  filesByType: Record<string, number>;
  totalSize: number;
  lastModified: Date;
}

interface FileInfo {
  name: string;
  path: string;
  size: number;
  type: string;
  modified: Date;
  isDirectory: boolean;
}

class FileSystemMCPServer {
  private readonly server: Server;
  private readonly watchedPaths: Set<string> = new Set();
  private readonly watchers: Map<string, chokidar.FSWatcher> = new Map();

  constructor() {
    this.server = new Server(
      {
        name: "filesystem-mcp-server",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
    this.setupRequestHandlers();
  }

  private setupRequestHandlers(): void {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: "read_file",
            description: "Read the contents of a file",
            inputSchema: {
              type: "object",
              properties: {
                path: {
                  type: "string",
                  description: "Path to the file to read",
                },
              },
              required: ["path"],
            },
          },
          {
            name: "write_file",
            description: "Write content to a file",
            inputSchema: {
              type: "object",
              properties: {
                path: {
                  type: "string",
                  description: "Path to the file to write",
                },
                content: {
                  type: "string",
                  description: "Content to write to the file",
                },
              },
              required: ["path", "content"],
            },
          },
          {
            name: "list_directory",
            description: "List contents of a directory",
            inputSchema: {
              type: "object",
              properties: {
                path: {
                  type: "string",
                  description: "Path to the directory to list",
                },
                recursive: {
                  type: "boolean",
                  description: "Whether to list recursively",
                  default: false,
                },
              },
              required: ["path"],
            },
          },
          {
            name: "create_directory",
            description: "Create a new directory",
            inputSchema: {
              type: "object",
              properties: {
                path: {
                  type: "string",
                  description: "Path to the directory to create",
                },
              },
              required: ["path"],
            },
          },
          {
            name: "delete_file",
            description: "Delete a file or directory",
            inputSchema: {
              type: "object",
              properties: {
                path: {
                  type: "string",
                  description: "Path to the file or directory to delete",
                },
              },
              required: ["path"],
            },
          },
          {
            name: "search_files",
            description: "Search for files matching a pattern",
            inputSchema: {
              type: "object",
              properties: {
                pattern: {
                  type: "string",
                  description: "Glob pattern to search for",
                },
                directory: {
                  type: "string",
                  description: "Directory to search in (defaults to current)",
                  default: ".",
                },
              },
              required: ["pattern"],
            },
          },
          {
            name: "get_file_info",
            description: "Get detailed information about a file or directory",
            inputSchema: {
              type: "object",
              properties: {
                path: {
                  type: "string",
                  description: "Path to the file or directory",
                },
              },
              required: ["path"],
            },
          },
          {
            name: "analyze_project",
            description: "Analyze project structure and provide statistics",
            inputSchema: {
              type: "object",
              properties: {
                rootPath: {
                  type: "string",
                  description: "Root path of the project to analyze",
                  default: ".",
                },
                includeHidden: {
                  type: "boolean",
                  description: "Include hidden files in analysis",
                  default: false,
                },
              },
            },
          },
          {
            name: "watch_directory",
            description: "Start watching a directory for changes",
            inputSchema: {
              type: "object",
              properties: {
                path: {
                  type: "string",
                  description: "Path to the directory to watch",
                },
                recursive: {
                  type: "boolean",
                  description: "Watch recursively",
                  default: true,
                },
              },
              required: ["path"],
            },
          },
          {
            name: "stop_watching",
            description: "Stop watching a directory",
            inputSchema: {
              type: "object",
              properties: {
                path: {
                  type: "string",
                  description: "Path to stop watching",
                },
              },
              required: ["path"],
            },
          },
          {
            name: "find_package_files",
            description: "Find package management files (package.json, requirements.txt, etc.)",
            inputSchema: {
              type: "object",
              properties: {
                rootPath: {
                  type: "string",
                  description: "Root path to search from",
                  default: ".",
                },
              },
            },
          },
        ] satisfies Tool[],
      };
    });
  }

  private setupToolHandlers(): void {
    this.server.setRequestHandler(CallToolRequestSchema, async (request: any) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case "read_file":
            return await this.readFile(args.path as string);

          case "write_file":
            return await this.writeFile(args.path as string, args.content as string);

          case "list_directory":
            return await this.listDirectory(args.path as string, args.recursive as boolean);

          case "create_directory":
            return await this.createDirectory(args.path as string);

          case "delete_file":
            return await this.deleteFile(args.path as string);

          case "search_files":
            return await this.searchFiles(args.pattern as string, args.directory as string);

          case "get_file_info":
            return await this.getFileInfo(args.path as string);

          case "analyze_project":
            return await this.analyzeProject(args.rootPath as string, args.includeHidden as boolean);

          case "watch_directory":
            return await this.watchDirectory(args.path as string, args.recursive as boolean);

          case "stop_watching":
            return await this.stopWatching(args.path as string);

          case "find_package_files":
            return await this.findPackageFiles(args.rootPath as string);

          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
          content: [
            {
              type: "text",
              text: `Error executing ${name}: ${errorMessage}`,
            },
          ],
        };
      }
    });
  }

  private async readFile(filePath: string) {
    const content = await fs.readFile(filePath, "utf-8");
    return {
      content: [
        {
          type: "text",
          text: content,
        },
      ],
    };
  }

  private async writeFile(filePath: string, content: string) {
    await fs.ensureDir(path.dirname(filePath));
    await fs.writeFile(filePath, content, "utf-8");
    return {
      content: [
        {
          type: "text",
          text: `Successfully wrote to ${filePath}`,
        },
      ],
    };
  }

  private async listDirectory(dirPath: string, recursive = false) {
    const items: FileInfo[] = [];

    if (recursive) {
      const files = await glob("**/*", { cwd: dirPath, dot: true });
      for (const file of files) {
        const fullPath = path.join(dirPath, file);
        const stats = await fs.stat(fullPath);
        items.push({
          name: path.basename(file),
          path: fullPath,
          size: stats.size,
          type: mime.lookup(fullPath) || "unknown",
          modified: stats.mtime,
          isDirectory: stats.isDirectory(),
        });
      }
    } else {
      const files = await fs.readdir(dirPath);
      for (const file of files) {
        const fullPath = path.join(dirPath, file);
        const stats = await fs.stat(fullPath);
        items.push({
          name: file,
          path: fullPath,
          size: stats.size,
          type: mime.lookup(fullPath) || "unknown",
          modified: stats.mtime,
          isDirectory: stats.isDirectory(),
        });
      }
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(items, null, 2),
        },
      ],
    };
  }

  private async createDirectory(dirPath: string) {
    await fs.ensureDir(dirPath);
    return {
      content: [
        {
          type: "text",
          text: `Successfully created directory ${dirPath}`,
        },
      ],
    };
  }

  private async deleteFile(filePath: string) {
    await fs.remove(filePath);
    return {
      content: [
        {
          type: "text",
          text: `Successfully deleted ${filePath}`,
        },
      ],
    };
  }

  private async searchFiles(pattern: string, directory = ".") {
    const files = await glob(pattern, { cwd: directory });
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(files, null, 2),
        },
      ],
    };
  }

  private async getFileInfo(filePath: string) {
    const stats = await fs.stat(filePath);
    const info = {
      name: path.basename(filePath),
      path: filePath,
      size: stats.size,
      type: mime.lookup(filePath) || "unknown",
      modified: stats.mtime,
      created: stats.ctime,
      isDirectory: stats.isDirectory(),
      isFile: stats.isFile(),
      permissions: stats.mode.toString(8),
    };

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(info, null, 2),
        },
      ],
    };
  }

  private async analyzeProject(rootPath = ".", includeHidden = false): Promise<any> {
    const pattern = includeHidden ? "**/*" : "**/[!.]*";
    const files = await glob(pattern, { cwd: rootPath, nodir: true });
    
    const stats: ProjectStats = {
      totalFiles: files.length,
      filesByType: {},
      totalSize: 0,
      lastModified: new Date(0),
    };

    for (const file of files) {
      const fullPath = path.join(rootPath, file);
      const fileStat = await fs.stat(fullPath);
      const ext = path.extname(file).toLowerCase() || "no-extension";
      
      stats.filesByType[ext] = (stats.filesByType[ext] || 0) + 1;
      stats.totalSize += fileStat.size;
      
      if (fileStat.mtime > stats.lastModified) {
        stats.lastModified = fileStat.mtime;
      }
    }

    // Additional project-specific analysis
    const packageFiles = await this.findPackageFilesInternal(rootPath);
    
    const analysis = {
      ...stats,
      packageFiles,
      sizeInMB: (stats.totalSize / (1024 * 1024)).toFixed(2),
      topFileTypes: Object.entries(stats.filesByType)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10),
    };

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(analysis, null, 2),
        },
      ],
    };
  }

  private async watchDirectory(dirPath: string, recursive = true) {
    if (this.watchedPaths.has(dirPath)) {
      return {
        content: [
          {
            type: "text",
            text: `Already watching ${dirPath}`,
          },
        ],
      };
    }

    const watcher = chokidar.watch(dirPath, {
      persistent: true,
      ignoreInitial: true,
    });

    watcher
      .on("add", (filePath: string) => console.log(`File ${filePath} has been added`))
      .on("change", (filePath: string) => console.log(`File ${filePath} has been changed`))
      .on("unlink", (filePath: string) => console.log(`File ${filePath} has been removed`))
      .on("addDir", (dirPath: string) => console.log(`Directory ${dirPath} has been added`))
      .on("unlinkDir", (dirPath: string) => console.log(`Directory ${dirPath} has been removed`));

    this.watchers.set(dirPath, watcher);
    this.watchedPaths.add(dirPath);

    return {
      content: [
        {
          type: "text",
          text: `Started watching ${dirPath}${recursive ? " (recursive)" : ""}`,
        },
      ],
    };
  }

  private async stopWatching(dirPath: string) {
    const watcher = this.watchers.get(dirPath);
    if (watcher) {
      await watcher.close();
      this.watchers.delete(dirPath);
      this.watchedPaths.delete(dirPath);
      return {
        content: [
          {
            type: "text",
            text: `Stopped watching ${dirPath}`,
          },
        ],
      };
    }

    return {
      content: [
        {
          type: "text",
          text: `Not currently watching ${dirPath}`,
        },
      ],
    };
  }

  private async findPackageFiles(rootPath = ".") {
    const packageFiles = await this.findPackageFilesInternal(rootPath);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(packageFiles, null, 2),
        },
      ],
    };
  }

  private async findPackageFilesInternal(rootPath = ".") {
    const patterns = [
      "package.json",
      "package-lock.json",
      "yarn.lock",
      "requirements.txt",
      "Pipfile",
      "Gemfile",
      "composer.json",
      "go.mod",
      "Cargo.toml",
      "pom.xml",
      "build.gradle",
    ];

    const found = [];
    for (const pattern of patterns) {
      const files = await glob(pattern, { cwd: rootPath });
      found.push(...files.map((file: string) => ({ type: pattern, path: file })));
    }

    return found;
  }

  async run(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("Filesystem MCP Server running on stdio");
  }
}

const server = new FileSystemMCPServer();
server.run().catch(console.error);
