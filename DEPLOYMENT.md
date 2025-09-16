# 🚀 WhatsApp Shuttle Bot - Production Deployment Guide

## Overview
This guide covers deploying the WhatsApp Shuttle Bot with Phase 8 advanced features to Azure using Azure AI Foundry integration.

## 📋 Prerequisites

### Azure Resources Required
- Azure Container Apps Environment
- Azure OpenAI Service (for AI Foundry)
- Azure Container Registry
- Azure Application Insights
- Azure Key Vault (recommended)
- PostgreSQL database (Azure Database for PostgreSQL)
- Redis cache (Azure Cache for Redis)

### Development Tools
- Docker Desktop
- Azure CLI
- GitHub account (for CI/CD)
- Node.js 18+ (for local testing)

## 🔧 Setup Instructions

### 1. Azure AI Foundry Setup

```bash
# Create Azure OpenAI resource
az cognitiveservices account create \
  --name shuttle-bot-openai \
  --resource-group shuttle-rg \
  --location eastus \
  --kind OpenAI \
  --sku S0

# Deploy GPT-4 model
az cognitiveservices account deployment create \
  --name shuttle-bot-openai \
  --resource-group shuttle-rg \
  --deployment-name gpt-4 \
  --model-name gpt-4 \
  --model-version "0613" \
  --model-format OpenAI \
  --scale-settings-scale-type "Standard"
```

### 2. Environment Configuration

Create `.env.production` file:
```env
# Azure AI Foundry
AZURE_OPENAI_ENDPOINT=https://shuttle-bot-openai.openai.azure.com/
AZURE_OPENAI_API_KEY=your_azure_openai_key
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4

# Database
DATABASE_URL=postgresql://username:password@shuttle-postgres.postgres.database.azure.com:5432/shuttle_bot

# Redis
REDIS_URL=shuttle-redis.redis.cache.windows.net:6380

# Application Insights
APPLICATIONINSIGHTS_CONNECTION_STRING=InstrumentationKey=your_key

# WhatsApp Session
WHATSAPP_SESSION_PATH=/app/session

# Security
JWT_SECRET=your_secure_jwt_secret
ADMIN_PASSWORD_HASH=your_admin_password_hash
```

### 3. Docker Build & Deploy

#### Local Testing
```bash
# Build Docker image
npm run docker:build

# Run locally with Docker Compose
npm run docker:run

# Test Azure AI Foundry integration
npm run test:azure-ai-foundry

# Stop containers
npm run docker:stop
```

#### Azure Container Registry
```bash
# Login to Azure Container Registry
az acr login --name shuttlebotregistry

# Build and push to ACR
az acr build --registry shuttlebotregistry \
  --image whatsapp-shuttle-bot:latest \
  --image whatsapp-shuttle-bot:$(git rev-parse --short HEAD) \
  .
```

### 4. Azure Container Apps Deployment

#### Create Container Apps Environment
```bash
# Create resource group
az group create --name shuttle-rg --location eastus

# Create Container Apps environment
az containerapp env create \
  --name shuttle-env \
  --resource-group shuttle-rg \
  --location eastus
```

#### Deploy Application
```bash
# Deploy to staging
npm run deploy:staging

# Deploy to production
npm run deploy:production
```

Or use Azure CLI directly:
```bash
az containerapp create \
  --name whatsapp-shuttle-bot \
  --resource-group shuttle-rg \
  --environment shuttle-env \
  --image shuttlebotregistry.azurecr.io/whatsapp-shuttle-bot:latest \
  --target-port 3000 \
  --ingress external \
  --min-replicas 1 \
  --max-replicas 5 \
  --cpu 1.0 \
  --memory 2Gi \
  --env-vars \
    NODE_ENV=production \
    AZURE_OPENAI_ENDPOINT=secretref:azure-openai-endpoint \
    AZURE_OPENAI_API_KEY=secretref:azure-openai-key \
  --secrets \
    azure-openai-endpoint="$AZURE_OPENAI_ENDPOINT" \
    azure-openai-key="$AZURE_OPENAI_API_KEY"
```

## 🔍 Testing Azure AI Foundry Integration

### Pre-deployment Testing
```bash
# Test Azure AI Foundry connectivity
npm run test:azure-ai-foundry

# Run comprehensive tests
npm run test:all

# Generate coverage report
npm run test:coverage
```

### Post-deployment Testing
```bash
# Health check
curl https://whatsapp-shuttle-bot.azurecontainerapps.io/health

# Test AI endpoints
curl -X POST https://whatsapp-shuttle-bot.azurecontainerapps.io/api/ai/query \
  -H "Content-Type: application/json" \
  -d '{"message": "I need to get from Whitefield to Koramangala", "context": {}}'

# Test emergency AI response
curl -X POST https://whatsapp-shuttle-bot.azurecontainerapps.io/api/ai/emergency \
  -H "Content-Type: application/json" \
  -d '{"type": "breakdown", "location": "Main Road", "context": {}}'
```

## 📊 Monitoring & Observability

### Azure Application Insights Setup
```bash
# Create Application Insights
az monitor app-insights component create \
  --app shuttle-bot-insights \
  --location eastus \
  --resource-group shuttle-rg \
  --application-type web
```

### Key Metrics to Monitor
- **Message Processing Rate**: Messages/minute
- **AI Request Latency**: Response time for AI queries
- **Error Rate**: Failed requests percentage
- **Active Users**: Concurrent WhatsApp users
- **Memory Usage**: Container memory consumption
- **Database Connections**: PostgreSQL connection pool

### Alerts Configuration
```bash
# High error rate alert
az monitor metrics alert create \
  --name "High Error Rate" \
  --resource-group shuttle-rg \
  --scopes /subscriptions/.../containerApps/whatsapp-shuttle-bot \
  --condition "avg exceptions/server > 5" \
  --action email notify-admin@company.com

# High response time alert
az monitor metrics alert create \
  --name "High Response Time" \
  --resource-group shuttle-rg \
  --scopes /subscriptions/.../containerApps/whatsapp-shuttle-bot \
  --condition "avg requests/duration > 5000" \
  --action email notify-admin@company.com
```

## 🔄 CI/CD Pipeline

### GitHub Secrets Configuration
Set these secrets in your GitHub repository:

```
AZURE_CREDENTIALS
AZURE_CONTAINER_REGISTRY
AZURE_RESOURCE_GROUP
AZURE_OPENAI_ENDPOINT
AZURE_OPENAI_API_KEY
AZURE_OPENAI_DEPLOYMENT_NAME
SLACK_WEBHOOK (optional)
```

### Pipeline Stages
1. **Test**: Unit tests, integration tests, Azure AI Foundry tests
2. **Security**: Security audit, CodeQL analysis
3. **Build**: Docker image build and push to ACR
4. **Deploy Staging**: Deploy to staging environment
5. **Deploy Production**: Deploy to production environment
6. **Monitor**: Health checks and notification

## 🚨 Emergency Procedures

### Rollback Deployment
```bash
# Rollback to previous image
az containerapp update \
  --name whatsapp-shuttle-bot \
  --resource-group shuttle-rg \
  --image shuttlebotregistry.azurecr.io/whatsapp-shuttle-bot:previous-tag
```

### Scale Up for High Load
```bash
# Increase replicas
az containerapp update \
  --name whatsapp-shuttle-bot \
  --resource-group shuttle-rg \
  --min-replicas 3 \
  --max-replicas 10
```

### Emergency Maintenance Mode
```bash
# Enable maintenance mode
curl -X POST https://whatsapp-shuttle-bot.azurecontainerapps.io/admin/maintenance \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"enabled": true, "message": "Emergency maintenance in progress"}'
```

## 🔐 Security Considerations

### Environment Variables Security
- Use Azure Key Vault for sensitive data
- Rotate API keys regularly
- Enable managed identity for Azure resources

### Network Security
- Configure private endpoints for database and Redis
- Use Application Gateway for SSL termination
- Enable WAF (Web Application Firewall)

### Data Privacy
- Hash user IDs in logs and metrics
- Encrypt WhatsApp session data at rest
- Implement data retention policies

## 📈 Performance Optimization

### Container Optimization
- Use multi-stage Docker builds
- Optimize Node.js memory settings
- Enable HTTP/2 and compression

### Database Optimization
- Configure connection pooling
- Implement query caching
- Monitor slow queries

### AI Request Optimization
- Implement response caching
- Use request batching for bulk operations
- Monitor token usage and costs

## 🎯 Phase 8 Features Validation

### Multi-Modal Transport
- ✅ Journey planning with multiple transport options
- ✅ Real-time route optimization
- ✅ Integration with external transport APIs

### Admin Dashboard
- ✅ System monitoring and alerts
- ✅ Fleet management capabilities
- ✅ Emergency mode activation

### Emergency Response
- ✅ AI-powered emergency classification
- ✅ Automated alternative transport suggestions
- ✅ Real-time notification systems

### Business Intelligence
- ✅ Predictive analytics dashboard
- ✅ Custom report generation
- ✅ KPI monitoring and alerting

## 📞 Support & Troubleshooting

### Common Issues
1. **Azure AI Foundry timeout**: Check API quotas and rate limits
2. **WhatsApp connection issues**: Verify QR code scanning and session persistence
3. **High memory usage**: Monitor Node.js heap and adjust container limits
4. **Database connection errors**: Check connection string and firewall rules

### Log Analysis
```bash
# View container logs
az containerapp logs show \
  --name whatsapp-shuttle-bot \
  --resource-group shuttle-rg \
  --follow

# View Application Insights logs
az monitor app-insights query \
  --app shuttle-bot-insights \
  --analytics-query "traces | where timestamp > ago(1h)"
```

### Performance Monitoring
- Monitor Azure AI Foundry token usage
- Track WhatsApp message processing rates
- Monitor database query performance
- Track container resource utilization

---

## 🚀 Deployment Checklist

- [ ] Azure resources provisioned
- [ ] Environment variables configured
- [ ] Docker image built and tested
- [ ] Azure AI Foundry integration tested
- [ ] Database migrations completed
- [ ] Monitoring and alerts configured
- [ ] CI/CD pipeline tested
- [ ] Emergency procedures documented
- [ ] Team trained on monitoring dashboards
- [ ] Production deployment approved

**Ready for production deployment with Azure AI Foundry! 🎉**