# Azure AI Integration Guide

This guide helps you set up Azure AI services for your WhatsApp Shuttle Bot, enabling advanced AI capabilities powered by Azure's AI platform.

## 🚀 Quick Setup Options

### Option 1: Automated CLI Setup (Recommended)

**Windows (PowerShell):**
```powershell
# Run the automated setup script
.\setup-azure-ai.ps1
```

**Linux/macOS (Bash):**
```bash
# Make executable and run
chmod +x setup-azure-ai.sh
./setup-azure-ai.sh
```

**What this does:**
- ✅ Creates Azure OpenAI resource
- ✅ Deploys GPT-4o model  
- ✅ Creates Azure AI Search service
- ✅ Generates `.env` file with all credentials
- ✅ Provides cleanup commands

### Option 2: Manual Portal Setup

1. **Go to ai.azure.com**
   - Sign in with your Azure account
   - Create Azure OpenAI resource manually
   - Deploy GPT-4o model through portal

---

## 📋 Prerequisites

### Install Azure CLI
```powershell
# Windows
winget install Microsoft.AzureCLI

# Or download from: https://aka.ms/installazurecliwindows
```

```bash
# Linux/macOS
curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash

# macOS with Homebrew
brew install azure-cli
```

### Login to Azure
```bash
az login
```

---

## ⚡ One-Command Setup

### Windows PowerShell
```powershell
# Complete setup in one command
.\setup-azure-ai.ps1

# Test the setup
npm run test:azure-ai
```

### Linux/macOS Bash  
```bash
# Complete setup in one command
./setup-azure-ai.sh

# Test the setup
npm run test:azure-ai
```

### What the scripts create:
- **Resource Group**: `shuttle-bot-rg`
- **Azure OpenAI**: `shuttle-bot-openai` with GPT-4o deployment
- **Azure AI Search**: `shuttle-bot-search` (Basic tier)
- **Environment File**: `.env` with all credentials
- **Cost estimates** and cleanup commands

---

## 🛠️ Manual CLI Commands

For custom setup or troubleshooting, see [Azure CLI Setup Guide](./azure-cli-setup.md) for detailed commands.

### Essential Commands
```bash
# Create resource group
az group create --name "shuttle-bot-rg" --location "eastus"

# Create OpenAI service
az cognitiveservices account create --name "shuttle-bot-openai" --resource-group "shuttle-bot-rg" --kind OpenAI --sku S0

# Deploy GPT-4o model
az cognitiveservices account deployment create --name "shuttle-bot-openai" --deployment-name "gpt-4o" --model-name "gpt-4o"
```

---

## 🧪 Verification

After setup, verify everything works:

```bash
# Test Azure AI integration
npm run test:azure-ai

# Start the bot
npm start

# Test in WhatsApp
/test_ai
/ai_status
```

## 🛠️ Available Commands

Once configured, these commands become available in WhatsApp:

| Command | Description |
|---------|-------------|
| `/test_ai` | Test Azure AI connectivity and performance |
| `/ai_setup` | Show setup instructions and configuration status |
| `/ai_status` | Display AI system status and analytics |

## 📊 Features Enabled

With Azure AI integration, your bot gains:

### Core AI Capabilities
- **Natural Language Understanding**: Advanced query processing
- **Contextual Responses**: Conversation-aware replies
- **Intent Recognition**: Intelligent command interpretation
- **Personalization**: User preference learning

### Enhanced Knowledge Base
- **Semantic Search**: Find relevant information across knowledge base
- **Real-time Learning**: Continuously improve responses
- **Multi-turn Conversations**: Context-aware dialogues
- **Smart Recommendations**: Personalized suggestions

### Analytics & Insights
- **Usage Analytics**: Track AI performance and usage
- **Conversation Metrics**: Monitor user engagement
- **Confidence Scoring**: Response quality assessment
- **Fallback Tracking**: Monitor when AI isn't used

## 🔧 Troubleshooting

### Common Issues

**1. Authentication Errors**
```
Error: 401 Unauthorized
```
**Solution**: Check your API key and endpoint URL

**2. Model Not Found**
```
Error: The API deployment for this resource does not exist
```
**Solution**: Verify your deployment name matches the model you deployed

**3. Rate Limiting**
```
Error: 429 Too Many Requests
```
**Solution**: Upgrade your Azure OpenAI tier or implement request throttling

### Testing Commands

**Test configuration:**
```bash
# Run comprehensive test
npm run test:azure-ai

# Check configuration
node -e "import('./src/azureAIConfig.js').then(c => console.log(c.validateAzureConfig()))"
```

**WhatsApp commands:**
```
/ai_status - Check current AI system status
/test_ai - Run full connectivity test
/ai_setup - Get setup instructions
```

## 💰 Cost Considerations

### Azure OpenAI Pricing (Approximate)
- **GPT-4o**: $10 per 1M input tokens, $30 per 1M output tokens
- **GPT-3.5-turbo**: $0.50 per 1M input tokens, $1.50 per 1M output tokens

### Cost Optimization Tips
1. **Use GPT-3.5-turbo for basic queries** (set in deployment)
2. **Implement request caching** (planned feature)
3. **Monitor usage with analytics** (use `/ai_status`)
4. **Set up usage alerts** in Azure portal

## 🔐 Security Best Practices

### Environment Variables
- ✅ Store credentials in `.env` file
- ✅ Add `.env` to `.gitignore`
- ✅ Use different keys for dev/production
- ❌ Never commit API keys to version control

### Access Control
```javascript
// Restrict admin commands
const adminJids = [
    'admin@s.whatsapp.net'  // Your WhatsApp number
];
```

### Monitoring
- Monitor API usage in Azure portal
- Set up cost alerts
- Review access logs regularly

## 📞 Support

### Azure Support
- **Azure Documentation**: https://docs.microsoft.com/azure/cognitive-services/openai/
- **Azure Support Portal**: https://portal.azure.com/#blade/Microsoft_Azure_Support/HelpAndSupportBlade

### Bot Support Commands
```
/ai_status - System diagnostics
/test_ai - Connectivity testing
/help - All available commands
```

### Logs
Check application logs for detailed error information:
```bash
tail -f logs/bot.log
```

## 🔄 Updates & Maintenance

### Regular Tasks
1. **Monitor costs** (weekly)
2. **Check model availability** (monthly)
3. **Update API versions** (quarterly)
4. **Review analytics** (ongoing)

### Updating Models
```bash
# Update deployment to newer model
# 1. Deploy new model in Azure portal
# 2. Update AZURE_OPENAI_DEPLOYMENT in .env
# 3. Test with /test_ai
```

---

**Need Help?** 
- Use `/ai_setup` in WhatsApp for quick setup
- Run `npm run test:azure-ai` for diagnostics
- Check the logs for detailed error information