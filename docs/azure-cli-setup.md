# Azure CLI Quick Commands Reference

## Prerequisites Setup

```powershell
# Install Azure CLI (Windows)
winget install Microsoft.AzureCLI

# Or download from: https://aka.ms/installazurecliwindows
```

```bash
# Install Azure CLI (Linux/macOS)
curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash

# Or via brew (macOS)
brew install azure-cli
```

## One-Command Setup

### Windows (PowerShell)
```powershell
# Run the automated setup
.\setup-azure-ai.ps1

# Or download and run directly
iwr -Uri "https://raw.githubusercontent.com/your-repo/setup-azure-ai.ps1" -OutFile "setup.ps1"; .\setup.ps1
```

### Linux/macOS (Bash)
```bash
# Make executable and run
chmod +x setup-azure-ai.sh
./setup-azure-ai.sh

# Or download and run directly
curl -sSL https://raw.githubusercontent.com/your-repo/setup-azure-ai.sh | bash
```

## Manual Step-by-Step Commands

### 1. Login and Setup
```bash
# Login to Azure
az login

# Set subscription (if you have multiple)
az account set --subscription "your-subscription-id"

# Create resource group
az group create --name "shuttle-bot-rg" --location "eastus"
```

### 2. Create Azure OpenAI Service
```bash
# Create OpenAI resource
az cognitiveservices account create \
    --name "shuttle-bot-openai" \
    --resource-group "shuttle-bot-rg" \
    --location "eastus" \
    --kind OpenAI \
    --sku S0

# Deploy GPT-4o model
az cognitiveservices account deployment create \
    --name "shuttle-bot-openai" \
    --resource-group "shuttle-bot-rg" \
    --deployment-name "gpt-4o" \
    --model-name "gpt-4o" \
    --model-version "2024-08-06" \
    --model-format OpenAI \
    --sku-capacity 10 \
    --sku-name "Standard"
```

### 3. Create Azure AI Search (Optional)
```bash
# Create search service
az search service create \
    --name "shuttle-bot-search" \
    --resource-group "shuttle-bot-rg" \
    --location "eastus" \
    --sku Basic
```

### 4. Get Credentials
```bash
# Get OpenAI endpoint
az cognitiveservices account show \
    --name "shuttle-bot-openai" \
    --resource-group "shuttle-bot-rg" \
    --query properties.endpoint

# Get OpenAI key
az cognitiveservices account keys list \
    --name "shuttle-bot-openai" \
    --resource-group "shuttle-bot-rg" \
    --query key1

# Get Search key
az search admin-key show \
    --service-name "shuttle-bot-search" \
    --resource-group "shuttle-bot-rg" \
    --query primaryKey
```

## Management Commands

### Monitor Resources
```bash
# List all resources in group
az resource list --resource-group "shuttle-bot-rg" --output table

# Check OpenAI deployments
az cognitiveservices account deployment list \
    --name "shuttle-bot-openai" \
    --resource-group "shuttle-bot-rg"

# Check search service status
az search service show \
    --name "shuttle-bot-search" \
    --resource-group "shuttle-bot-rg"
```

### Cost Management
```bash
# View current costs
az billing consumption list --output table

# Set up cost alert (requires billing scope)
az consumption budget create \
    --amount 50 \
    --budget-name "shuttle-bot-budget" \
    --category Cost \
    --time-grain Monthly \
    --start-date 2025-09-01 \
    --end-date 2026-09-01
```

### Cleanup Commands
```bash
# Delete specific resources
az cognitiveservices account delete --name "shuttle-bot-openai" --resource-group "shuttle-bot-rg"
az search service delete --name "shuttle-bot-search" --resource-group "shuttle-bot-rg"

# Delete entire resource group (removes everything)
az group delete --name "shuttle-bot-rg" --yes --no-wait
```

## Environment Variable Generation

```bash
# Auto-generate .env file
cat > .env << EOF
AZURE_OPENAI_ENDPOINT=$(az cognitiveservices account show --name "shuttle-bot-openai" --resource-group "shuttle-bot-rg" --query properties.endpoint -o tsv)
AZURE_OPENAI_API_KEY=$(az cognitiveservices account keys list --name "shuttle-bot-openai" --resource-group "shuttle-bot-rg" --query key1 -o tsv)
AZURE_OPENAI_DEPLOYMENT=gpt-4o
AZURE_SEARCH_ENDPOINT=https://shuttle-bot-search.search.windows.net
AZURE_SEARCH_API_KEY=$(az search admin-key show --service-name "shuttle-bot-search" --resource-group "shuttle-bot-rg" --query primaryKey -o tsv)
AZURE_SEARCH_INDEX=shuttle-knowledge
EOF
```

## Troubleshooting

### Common Issues
```bash
# Check if you're logged in
az account show

# List available locations for OpenAI
az cognitiveservices account list-skus --kind OpenAI

# Check resource quotas
az cognitiveservices account list-usage \
    --name "shuttle-bot-openai" \
    --resource-group "shuttle-bot-rg"

# Validate deployment
az cognitiveservices account deployment show \
    --name "shuttle-bot-openai" \
    --resource-group "shuttle-bot-rg" \
    --deployment-name "gpt-4o"
```

### Update Model Deployment
```bash
# Update model to newer version
az cognitiveservices account deployment create \
    --name "shuttle-bot-openai" \
    --resource-group "shuttle-bot-rg" \
    --deployment-name "gpt-4o-latest" \
    --model-name "gpt-4o" \
    --model-version "2024-11-20" \
    --model-format OpenAI
```

## Integration with Bot

After running setup, test your configuration:

```bash
# Test Azure AI integration
npm run test:azure-ai

# Start the bot
npm start

# Test in WhatsApp
# Send: /test_ai
```