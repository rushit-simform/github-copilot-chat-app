import React, { useState, useEffect } from 'react'
import {
  Card,
  Row,
  Col,
  Statistic,
  List,
  Tag,
  Button,
  Input,
  Space,
  Descriptions,
  Progress,
  notification,
  Spin,
  Typography,
  Tabs,
  Tree,
  Alert,
} from 'antd'
import {
  FileTextOutlined,
  FolderOutlined,
  SearchOutlined,
  EyeOutlined,
  BarChartOutlined,
  CodeOutlined,
  ReloadOutlined,
  FileOutlined,
  BugOutlined,
} from '@ant-design/icons'
import { useMCPFileSystem, type ProjectStats, type FileInfo } from '../lib/mcpClient'
import N8nIntegration from './N8nIntegration'

const { Search } = Input
const { Title, Text, Paragraph } = Typography
const { TabPane } = Tabs

interface MCPDashboardProps {
  userId: string
}

const MCPDashboard: React.FC<MCPDashboardProps> = ({ userId }) => {
  const { isConnected, isLoading, client } = useMCPFileSystem()
  const [projectStats, setProjectStats] = useState<ProjectStats | null>(null)
  const [fileStructure, setFileStructure] = useState<any>([])
  const [searchResults, setSearchResults] = useState<string[]>([])
  const [selectedFile, setSelectedFile] = useState<any>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [watchedPaths, setWatchedPaths] = useState<string[]>([])

  // Load initial project data
  useEffect(() => {
    if (isConnected) {
      loadProjectData()
    }
  }, [isConnected])

  const loadProjectData = async () => {
    setIsAnalyzing(true)
    try {
      const [stats, structure] = await Promise.all([
        client.analyzeProject('.', false),
        client.getProjectStructure(),
      ])

      setProjectStats(stats)
      setFileStructure(buildTreeData(structure))

      // Save analysis to Supabase
      await client.saveProjectAnalysis(userId, stats)

      notification.success({
        message: 'Project Analysis Complete',
        description: `Analyzed ${stats.totalFiles} files in your React project`,
      })
    } catch (error) {
      console.error('Failed to load project data:', error)
      notification.error({
        message: 'Analysis Failed',
        description: 'Could not analyze project. Check MCP server connection.',
      })
    } finally {
      setIsAnalyzing(false)
    }
  }

  const buildTreeData = (structure: any) => {
    const treeData = []

    // Add root source files
    if (structure.root?.length > 0) {
      const sourceFiles = structure.root.filter((file: FileInfo) => !file.isDirectory)
      if (sourceFiles.length > 0) {
        treeData.push({
          title: 'Source Root',
          key: 'src',
          icon: <FolderOutlined />,
          children: sourceFiles.map((file: FileInfo) => ({
            title: file.name,
            key: file.path,
            icon: <FileOutlined />,
            isLeaf: true,
            fileInfo: file,
          })),
        })
      }
    }

    if (structure.components?.length > 0) {
      treeData.push({
        title: 'Components',
        key: 'components',
        icon: <CodeOutlined />,
        children: structure.components.map((file: FileInfo) => ({
          title: file.name,
          key: file.path,
          icon: <FileOutlined />,
          isLeaf: true,
          fileInfo: file,
        })),
      })
    }

    if (structure.pages?.length > 0) {
      treeData.push({
        title: 'Pages',
        key: 'pages',
        icon: <FileTextOutlined />,
        children: structure.pages.map((file: FileInfo) => ({
          title: file.name,
          key: file.path,
          icon: <FileOutlined />,
          isLeaf: true,
          fileInfo: file,
        })),
      })
    }

    if (structure.lib?.length > 0) {
      treeData.push({
        title: 'Libraries',
        key: 'lib',
        icon: <BugOutlined />,
        children: structure.lib.map((file: FileInfo) => ({
          title: file.name,
          key: file.path,
          icon: <FileOutlined />,
          isLeaf: true,
          fileInfo: file,
        })),
      })
    }

    if (structure.assets?.length > 0) {
      treeData.push({
        title: 'Assets',
        key: 'assets',
        icon: <FolderOutlined />,
        children: structure.assets.map((file: FileInfo) => ({
          title: file.name,
          key: file.path,
          icon: <FileOutlined />,
          isLeaf: true,
          fileInfo: file,
        })),
      })
    }

    if (structure.public?.length > 0) {
      treeData.push({
        title: 'Public',
        key: 'public',
        icon: <FolderOutlined />,
        children: structure.public.map((file: FileInfo) => ({
          title: file.name,
          key: file.path,
          icon: <FileOutlined />,
          isLeaf: true,
          fileInfo: file,
        })),
      })
    }

    if (structure.mcpServer?.length > 0) {
      treeData.push({
        title: 'MCP Server',
        key: 'mcp-server',
        icon: <BarChartOutlined />,
        children: structure.mcpServer.map((file: FileInfo) => ({
          title: file.name,
          key: file.path,
          icon: <FileOutlined />,
          isLeaf: true,
          fileInfo: file,
        })),
      })
    }

    return treeData
  }

  const handleSearch = async (pattern: string) => {
    if (!pattern.trim()) return

    try {
      const results = await client.searchFiles(pattern, 'src')
      setSearchResults(results)
      setActiveTab('search')
    } catch (error) {
      console.error('Search failed:', error)
      notification.error({
        message: 'Search Failed',
        description: 'Could not perform file search',
      })
    }
  }

  const handleFileSelect = async (_selectedKeys: any[], info: any) => {
    if (info.node.isLeaf && info.node.fileInfo) {
      try {
        const fileInfo = await client.getFileInfo(info.node.fileInfo.path)
        setSelectedFile(fileInfo)
      } catch (error) {
        console.error('Failed to get file info:', error)
      }
    }
  }

  const startWatching = async (path: string) => {
    try {
      await client.watchDirectory(path, true)
      setWatchedPaths((prev) => [...prev, path])
      notification.success({
        message: 'Watching Started',
        description: `Now monitoring changes in ${path}`,
      })
    } catch (error) {
      console.error('Watch failed:', error)
      notification.error({
        message: 'Watch Failed',
        description: 'Could not start watching directory',
      })
    }
  }

  const stopWatching = async (path: string) => {
    try {
      await client.stopWatching(path)
      setWatchedPaths((prev) => prev.filter((p) => p !== path))
      notification.success({
        message: 'Watching Stopped',
        description: `Stopped monitoring ${path}`,
      })
    } catch (error) {
      console.error('Stop watching failed:', error)
      notification.error({
        message: 'Stop Watch Failed',
        description: 'Could not stop watching directory',
      })
    }
  }

  if (isLoading) {
    return (
      <Card style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <Paragraph style={{ marginTop: 16 }}>Connecting to MCP FileSystem Server...</Paragraph>
      </Card>
    )
  }

  if (!isConnected) {
    return (
      <Card>
        <Alert
          message="MCP Server Disconnected"
          description="The Model Context Protocol FileSystem server is not connected. Please check your server configuration."
          type="warning"
          showIcon
          action={
            <Button size="small" onClick={loadProjectData}>
              Retry Connection
            </Button>
          }
        />
      </Card>
    )
  }

  return (
    <div style={{ padding: '24px' }}>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <Space align="center" style={{ width: '100%', justifyContent: 'space-between' }}>
              <Title level={2} style={{ margin: 0 }}>
                🚀 MCP Project Dashboard
              </Title>
              <Space>
                <Button icon={<ReloadOutlined />} onClick={loadProjectData} loading={isAnalyzing}>
                  Refresh Analysis
                </Button>
              </Space>
            </Space>
          </Card>
        </Col>

        {projectStats && (
          <Col span={24}>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Total Files"
                    value={projectStats.totalFiles}
                    prefix={<FileOutlined />}
                    valueStyle={{ color: '#3f8600' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Project Size"
                    value={projectStats.sizeInMB}
                    suffix="MB"
                    prefix={<BarChartOutlined />}
                    valueStyle={{ color: '#cf1322' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="TypeScript Files"
                    value={projectStats.filesByType['.tsx'] + projectStats.filesByType['.ts'] || 0}
                    prefix={<CodeOutlined />}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Packages Found"
                    value={projectStats.packageFiles.length}
                    prefix={<BugOutlined />}
                    valueStyle={{ color: '#722ed1' }}
                  />
                </Card>
              </Col>
            </Row>
          </Col>
        )}

        <Col span={24}>
          <Card>
            <Tabs activeKey={activeTab} onChange={setActiveTab}>
              <TabPane tab="📊 Project Overview" key="overview">
                <Row gutter={[16, 16]}>
                  <Col xs={24} lg={12}>
                    <Card title="File Types Distribution" size="small">
                      {projectStats?.topFileTypes.map(([ext, count]) => (
                        <div key={ext} style={{ marginBottom: 8 }}>
                          <Text>{ext || 'No extension'}</Text>
                          <Progress
                            percent={(count / projectStats.totalFiles) * 100}
                            format={() => `${count} files`}
                            size="small"
                            style={{ marginLeft: 16 }}
                          />
                        </div>
                      ))}
                    </Card>
                  </Col>
                  <Col xs={24} lg={12}>
                    <Card title="Package Files" size="small">
                      <List
                        size="small"
                        dataSource={projectStats?.packageFiles || []}
                        renderItem={(pkg) => (
                          <List.Item>
                            <Tag color="blue">{pkg.type}</Tag>
                            <Text code>{pkg.path}</Text>
                          </List.Item>
                        )}
                      />
                    </Card>
                  </Col>
                </Row>
              </TabPane>

              <TabPane tab="🗂️ File Explorer" key="files">
                <Row gutter={[16, 16]}>
                  <Col xs={24} lg={12}>
                    <Card title="Project Structure" size="small">
                      <Tree
                        showIcon
                        treeData={fileStructure}
                        onSelect={handleFileSelect}
                        style={{ maxHeight: 400, overflow: 'auto' }}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} lg={12}>
                    {selectedFile && (
                      <Card title="File Details" size="small">
                        <Descriptions column={1} size="small">
                          <Descriptions.Item label="Name">{selectedFile.name}</Descriptions.Item>
                          <Descriptions.Item label="Path">{selectedFile.path}</Descriptions.Item>
                          <Descriptions.Item label="Size">
                            {(selectedFile.size / 1024).toFixed(2)} KB
                          </Descriptions.Item>
                          <Descriptions.Item label="Type">{selectedFile.type}</Descriptions.Item>
                          <Descriptions.Item label="Modified">
                            {new Date(selectedFile.modified).toLocaleString()}
                          </Descriptions.Item>
                        </Descriptions>
                      </Card>
                    )}
                  </Col>
                </Row>
              </TabPane>

              <TabPane tab="🔍 Search Files" key="search">
                <Card>
                  <Search
                    placeholder="Search files (use glob patterns like *.tsx, **/*.css)"
                    enterButton={<SearchOutlined />}
                    size="large"
                    onSearch={handleSearch}
                    style={{ marginBottom: 16 }}
                  />

                  <Space wrap style={{ marginBottom: 16 }}>
                    <Button size="small" onClick={() => handleSearch('*.tsx')}>
                      React Components
                    </Button>
                    <Button size="small" onClick={() => handleSearch('*.ts')}>
                      TypeScript Files
                    </Button>
                    <Button size="small" onClick={() => handleSearch('*.css')}>
                      Stylesheets
                    </Button>
                    <Button size="small" onClick={() => handleSearch('package.json')}>
                      Package Files
                    </Button>
                    <Button size="small" onClick={() => handleSearch('src/**')}>
                      Source Files
                    </Button>
                    <Button size="small" onClick={() => handleSearch('mcp-server/**')}>
                      MCP Server
                    </Button>
                  </Space>

                  <List
                    size="small"
                    bordered
                    dataSource={searchResults}
                    renderItem={(file) => (
                      <List.Item>
                        <FileOutlined style={{ marginRight: 8 }} />
                        <Text code>{file}</Text>
                      </List.Item>
                    )}
                  />
                </Card>
              </TabPane>

              <TabPane tab="👀 File Watching" key="watching">
                <Card>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Space>
                      <Button onClick={() => startWatching('src')}>Watch src/</Button>
                      <Button onClick={() => startWatching('public')}>Watch public/</Button>
                      <Button onClick={() => startWatching('.')}>Watch Root</Button>
                    </Space>

                    {watchedPaths.length > 0 && (
                      <Card title="Currently Watching" size="small">
                        <List
                          size="small"
                          dataSource={watchedPaths}
                          renderItem={(path) => (
                            <List.Item
                              actions={[
                                <Button key="stop" size="small" onClick={() => stopWatching(path)}>
                                  Stop
                                </Button>,
                              ]}
                            >
                              <EyeOutlined style={{ marginRight: 8 }} />
                              <Text code>{path}</Text>
                            </List.Item>
                          )}
                        />
                      </Card>
                    )}
                  </Space>
                </Card>
              </TabPane>

              <TabPane tab="⚡ n8n Automation" key="n8n">
                <N8nIntegration />
              </TabPane>
            </Tabs>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default MCPDashboard
