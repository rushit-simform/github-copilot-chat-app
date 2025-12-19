# 🚀 Quick n8n Setup Commands

## Start n8n with Docker Compose

```bash
# Start n8n server
docker-compose -f docker-compose.n8n.yml up -d

# View logs
docker-compose -f docker-compose.n8n.yml logs -f n8n

# Stop n8n
docker-compose -f docker-compose.n8n.yml down
```

## Alternative: Manual n8n Installation

```bash
# Install globally
npm install -g n8n

# Start n8n
n8n start

# Or start with custom settings
N8N_BASIC_AUTH_ACTIVE=true N8N_BASIC_AUTH_USER=admin N8N_BASIC_AUTH_PASSWORD=password n8n start
```

## Access n8n

- **URL**: http://localhost:5678
- **Username**: admin
- **Password**: password

## Sample Workflows Directory

Create sample workflows in: `./n8n-workflows/`
