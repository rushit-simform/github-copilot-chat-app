import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import ChatPage from './pages/ChatPage'
import LoginPage from './pages/LoginPage'
import MCPDashboard from './components/MCPDashboard'
import { supabase } from './lib/supabaseClient'
import { Layout, Button, Space } from 'antd'
import { MessageOutlined, DashboardOutlined, LogoutOutlined } from '@ant-design/icons'

// Central Query Client
const queryClient = new QueryClient()

const { Header, Content } = Layout

// Root App component with login state & routing
const App: React.FC = () => {
  const [userId, setUserId] = React.useState('')
  const [currentView, setCurrentView] = React.useState('chat')

  const handleLogin = React.useCallback(
    async (name: string) => {
      if (!name.trim()) return
      const { data: existing, error } = await supabase
        .from('users')
        .select('*')
        .eq('name', name.trim())
      if (error) {
        console.error('Error fetching user', error)
        return
      }
      let user = existing?.[0]
      if (!user) {
        const { data: inserted, error: insertError } = await supabase
          .from('users')
          .insert([{ name: name.trim() }])
          .select()
        if (insertError) {
          console.error('Error creating user', insertError)
          return
        }
        user = inserted?.[0]
      }
      if (user?.id) setUserId(user.id)
    },
    [setUserId],
  )

  const handleLogout = () => {
    setUserId('')
    setCurrentView('chat')
  }

  const renderMainContent = () => {
    if (!userId) {
      return <LoginPage onLogin={handleLogin} />
    }

    if (currentView === 'mcp-dashboard') {
      return <MCPDashboard userId={userId} />
    }

    return <ChatPage userId={userId} />
  }

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={import.meta.env.VITE_APP_NAME}>
        {userId ? (
          <Layout style={{ minHeight: '100vh' }}>
            <Header style={{ background: '#001529', padding: '0 24px' }}>
              <Space
                style={{ width: '100%', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <h2 style={{ color: 'white', margin: 0 }}>🚀 React Chat + MCP</h2>
                <Space>
                  <Button
                    type={currentView === 'chat' ? 'primary' : 'default'}
                    icon={<MessageOutlined />}
                    onClick={() => setCurrentView('chat')}
                  >
                    Chat
                  </Button>
                  <Button
                    type={currentView === 'mcp-dashboard' ? 'primary' : 'default'}
                    icon={<DashboardOutlined />}
                    onClick={() => setCurrentView('mcp-dashboard')}
                  >
                    MCP Dashboard
                  </Button>
                  <Button icon={<LogoutOutlined />} onClick={handleLogout}>
                    Logout
                  </Button>
                </Space>
              </Space>
            </Header>
            <Content style={{ padding: '24px' }}>{renderMainContent()}</Content>
          </Layout>
        ) : (
          renderMainContent()
        )}
      </BrowserRouter>
    </QueryClientProvider>
  )
}

// Mount application
ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(<App />)

export default App
