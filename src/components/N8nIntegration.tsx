import React, { useState, useEffect } from 'react'
import {
  Card,
  List,
  Tag,
  Button,
  Space,
  Typography,
  Alert,
  Statistic,
  Row,
  Col,
  Badge,
  Tooltip,
  notification,
} from 'antd'
import {
  PlayCircleOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons'
import { mcpClient } from '../lib/mcpClient'

const { Text } = Typography

interface Workflow {
  id: string
  name: string
  active: boolean
  nodes: number
  connections: number
  lastExecution?: {
    id: string
    finished: boolean
    mode: string
    startedAt: string
    stoppedAt?: string
  }
}

interface WorkflowExecution {
  id: string
  finished: boolean
  mode: string
  startedAt: string
  stoppedAt?: string
  data?: any
}

const N8nIntegration: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false)
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [executions, setExecutions] = useState<WorkflowExecution[]>([])
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState({
    totalWorkflows: 0,
    activeWorkflows: 0,
    totalExecutions: 0,
    successfulExecutions: 0,
  })

  useEffect(() => {
    checkConnection()
    loadWorkflows()
    loadExecutions()
  }, [])

  const checkConnection = async () => {
    try {
      const connected = await mcpClient.checkN8nConnection()
      setIsConnected(connected)
    } catch (error) {
      console.error('n8n connection check failed:', error)
      setIsConnected(false)
    }
  }

  const loadWorkflows = async () => {
    setLoading(true)
    try {
      const workflowData = await mcpClient.getActiveWorkflows()
      setWorkflows(workflowData)

      const totalWorkflows = workflowData.length
      const activeWorkflows = workflowData.filter((w: Workflow) => w.active).length

      setStats((prev) => ({
        ...prev,
        totalWorkflows,
        activeWorkflows,
      }))
    } catch (error) {
      console.error('Failed to load workflows:', error)
      notification.error({
        message: 'Failed to Load Workflows',
        description: 'Could not fetch n8n workflows',
      })
    } finally {
      setLoading(false)
    }
  }

  const loadExecutions = async () => {
    try {
      // Load recent executions for all workflows
      const allExecutions: WorkflowExecution[] = []

      for (const workflow of workflows) {
        const workflowExecutions = await mcpClient.getWorkflowExecutions(workflow.id)
        allExecutions.push(...workflowExecutions.slice(0, 5)) // Latest 5 per workflow
      }

      setExecutions(allExecutions)

      const totalExecutions = allExecutions.length
      const successfulExecutions = allExecutions.filter(
        (e) => e.finished && !e.data?.resultData?.error,
      ).length

      setStats((prev) => ({
        ...prev,
        totalExecutions,
        successfulExecutions,
      }))
    } catch (error) {
      console.error('Failed to load executions:', error)
    }
  }

  const triggerWorkflow = async (workflowId: string) => {
    try {
      const result = await mcpClient.triggerN8nWorkflow(workflowId, {
        trigger: 'manual',
        source: 'mcp-dashboard',
      })

      if (result.success) {
        notification.success({
          message: 'Workflow Triggered',
          description: `Workflow execution started: ${result.executionId}`,
        })

        // Refresh data
        setTimeout(() => {
          loadExecutions()
        }, 2000)
      } else {
        notification.error({
          message: 'Trigger Failed',
          description: result.error || 'Unknown error occurred',
        })
      }
    } catch (error) {
      notification.error({
        message: 'Trigger Failed',
        description: 'Could not trigger workflow',
      })
    }
  }

  const getExecutionStatus = (execution: WorkflowExecution) => {
    if (!execution.finished) {
      return <Badge status="processing" text="Running" />
    }

    if (execution.data?.resultData?.error) {
      return <Badge status="error" text="Failed" />
    }

    return <Badge status="success" text="Success" />
  }

  const getExecutionIcon = (execution: WorkflowExecution) => {
    if (!execution.finished) {
      return <ClockCircleOutlined style={{ color: '#1890ff' }} />
    }

    if (execution.data?.resultData?.error) {
      return <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
    }

    return <CheckCircleOutlined style={{ color: '#52c41a' }} />
  }

  if (!isConnected) {
    return (
      <Card>
        <Alert
          message="n8n Not Connected"
          description={
            <div>
              <p>n8n server is not running or not accessible.</p>
              <p>To start n8n:</p>
              <pre style={{ background: '#f6f8fa', padding: '8px', borderRadius: '4px' }}>
                {`# Option 1: Docker\ndocker run -it --rm --name n8n -p 5678:5678 n8nio/n8n\n\n# Option 2: npm\nnpm install -g n8n\nn8n start`}
              </pre>
            </div>
          }
          type="warning"
          showIcon
          action={
            <Button size="small" onClick={checkConnection}>
              Retry Connection
            </Button>
          }
        />
      </Card>
    )
  }

  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Workflows"
              value={stats.totalWorkflows}
              prefix={<PlayCircleOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Active Workflows"
              value={stats.activeWorkflows}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Executions"
              value={stats.totalExecutions}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Success Rate"
              value={
                stats.totalExecutions > 0
                  ? Math.round((stats.successfulExecutions / stats.totalExecutions) * 100)
                  : 0
              }
              suffix="%"
              prefix={<CheckCircleOutlined />}
              valueStyle={{
                color:
                  stats.successfulExecutions / stats.totalExecutions > 0.8 ? '#52c41a' : '#faad14',
              }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card
            title="Active Workflows"
            size="small"
            extra={
              <Button
                icon={<ReloadOutlined />}
                size="small"
                onClick={loadWorkflows}
                loading={loading}
              >
                Refresh
              </Button>
            }
          >
            <List
              size="small"
              dataSource={workflows}
              renderItem={(workflow) => (
                <List.Item
                  actions={[
                    <Tooltip key="trigger" title="Trigger Workflow">
                      <Button
                        type="text"
                        icon={<PlayCircleOutlined />}
                        onClick={() => triggerWorkflow(workflow.id)}
                        disabled={!workflow.active}
                      />
                    </Tooltip>,
                  ]}
                >
                  <List.Item.Meta
                    title={
                      <Space>
                        <Text strong>{workflow.name}</Text>
                        <Tag color={workflow.active ? 'green' : 'default'}>
                          {workflow.active ? 'Active' : 'Inactive'}
                        </Tag>
                      </Space>
                    }
                    description={
                      <Space size="small">
                        <Text type="secondary">{workflow.nodes} nodes</Text>
                        <Text type="secondary">•</Text>
                        <Text type="secondary">{workflow.connections} connections</Text>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title="Recent Executions"
            size="small"
            extra={
              <Button icon={<ReloadOutlined />} size="small" onClick={loadExecutions}>
                Refresh
              </Button>
            }
          >
            <List
              size="small"
              dataSource={executions.slice(0, 10)}
              renderItem={(execution) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={getExecutionIcon(execution)}
                    title={
                      <Space>
                        <Text>{execution.id}</Text>
                        {getExecutionStatus(execution)}
                      </Space>
                    }
                    description={
                      <Space size="small">
                        <Text type="secondary">
                          Started: {new Date(execution.startedAt).toLocaleTimeString()}
                        </Text>
                        {execution.stoppedAt && (
                          <>
                            <Text type="secondary">•</Text>
                            <Text type="secondary">
                              Duration:{' '}
                              {Math.round(
                                (new Date(execution.stoppedAt).getTime() -
                                  new Date(execution.startedAt).getTime()) /
                                  1000,
                              )}
                              s
                            </Text>
                          </>
                        )}
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default N8nIntegration
