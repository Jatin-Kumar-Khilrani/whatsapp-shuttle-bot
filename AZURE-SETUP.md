# Azure AI Setup - Quick Start ⚡

## One-Command Setup

### Windows (PowerShell)
```powershell
# Install Azure CLI first (if not installed)
winget install Microsoft.AzureCLI

# Run automated setup
npm run setup:azure
```

### Linux/macOS (Bash)
```bash
# Install Azure CLI first (if not installed)
curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash

# Run automated setup
npm run setup:azure-bash
```

## What Gets Created

The script automatically creates:

| Resource | Name | Purpose |
|----------|------|---------|
| Resource Group | `shuttle-bot-rg` | Container for all resources |
| Azure OpenAI | `shuttle-bot-openai` | GPT-4o model deployment |
| AI Search | `shuttle-bot-search` | Knowledge base search |
| Environment File | `.env` | All credentials configured |

## After Setup

1. **Test the configuration:**
   ```bash
   npm run test:azure-ai
   ```

2. **Start the bot:**
   ```bash
   npm start
   ```

3. **Test in WhatsApp:**
   ```
   /test_ai
   /ai_status
   ```

## Cost Management

**Estimated Monthly Costs:**
- Azure OpenAI (S0): ~$0.50-$10 (usage-based)
- AI Search (Basic): ~$250/month
- Total: ~$250-$260/month

**Cost Controls:**
```bash
# Set up budget alert
az consumption budget create --amount 50 --budget-name "shuttle-bot-budget"

# Monitor current usage
az billing consumption list --output table
```

## Cleanup

To remove all resources when done:
```bash
az group delete --name "shuttle-bot-rg" --yes --no-wait
```

## Manual Commands

For custom setup, see [Azure CLI Setup Guide](./docs/azure-cli-setup.md) for detailed commands.

---

**Ready to use Azure AI in your WhatsApp bot? Run `npm run setup:azure` and you're done!** 🚀