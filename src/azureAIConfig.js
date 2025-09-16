/**
 * Azure AI Configuration
 * Configure your Azure AI services from ai.azure.com
 */

export const azureAIConfig = {
    // === AZURE OPENAI SERVICE ===
    // From ai.azure.com -> Azure OpenAI Service -> Your deployment
    openai: {
        // Your Azure OpenAI endpoint (e.g., https://your-resource.openai.azure.com/)
        endpoint: process.env.AZURE_OPENAI_ENDPOINT || '',
        
        // Your API key from Azure OpenAI resource
        apiKey: process.env.AZURE_OPENAI_API_KEY || '',
        
        // Your deployment name (e.g., 'gpt-4o', 'gpt-35-turbo')
        deploymentName: process.env.AZURE_OPENAI_DEPLOYMENT || 'gpt-4o',
        
        // API version (keep updated with latest)
        apiVersion: '2024-02-15-preview'
    },

    // === AZURE AI STUDIO ===
    // From ai.azure.com -> AI Studio -> Your project
    aiStudio: {
        // Your AI Studio endpoint
        endpoint: process.env.AZURE_AI_STUDIO_ENDPOINT || '',
        
        // Your AI Studio API key
        apiKey: process.env.AZURE_AI_STUDIO_API_KEY || '',
        
        // Your project ID from AI Studio
        projectId: process.env.AZURE_AI_PROJECT_ID || ''
    },

    // === AZURE AI SEARCH ===
    // From Azure portal -> Azure AI Search service
    aiSearch: {
        // Your search service endpoint
        endpoint: process.env.AZURE_SEARCH_ENDPOINT || '',
        
        // Your search service API key
        apiKey: process.env.AZURE_SEARCH_API_KEY || '',
        
        // Your search index name (we'll create 'shuttle-knowledge')
        indexName: process.env.AZURE_SEARCH_INDEX || 'shuttle-knowledge'
    },

    // === COPILOT STUDIO (Optional) ===
    // From Copilot Studio -> Your bot
    copilotStudio: {
        // Your Copilot Studio endpoint
        endpoint: process.env.COPILOT_STUDIO_ENDPOINT || '',
        
        // Your bot API key
        apiKey: process.env.COPILOT_STUDIO_API_KEY || '',
        
        // Your bot ID
        botId: process.env.COPILOT_BOT_ID || ''
    }
};

// === ENVIRONMENT SETUP INSTRUCTIONS ===
export const setupInstructions = {
    steps: [
        {
            service: 'Azure OpenAI',
            url: 'https://ai.azure.com',
            steps: [
                '1. Go to ai.azure.com and sign in',
                '2. Create or select an Azure OpenAI resource',
                '3. Deploy a model (recommend GPT-4o or GPT-3.5-turbo)',
                '4. Copy the endpoint and API key',
                '5. Set AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_API_KEY environment variables'
            ]
        },
        {
            service: 'Azure AI Studio',
            url: 'https://ai.azure.com',
            steps: [
                '1. Go to ai.azure.com -> AI Studio',
                '2. Create a new project or select existing',
                '3. Get your project endpoint and API key',
                '4. Set AZURE_AI_STUDIO_ENDPOINT and AZURE_AI_STUDIO_API_KEY environment variables'
            ]
        },
        {
            service: 'Azure AI Search',
            url: 'https://portal.azure.com',
            steps: [
                '1. Go to Azure portal -> Create Azure AI Search',
                '2. Create your search service',
                '3. Get the endpoint and API key',
                '4. Set AZURE_SEARCH_ENDPOINT and AZURE_SEARCH_API_KEY environment variables'
            ]
        }
    ],
    
    environmentVariables: [
        'AZURE_OPENAI_ENDPOINT',
        'AZURE_OPENAI_API_KEY',
        'AZURE_OPENAI_DEPLOYMENT',
        'AZURE_AI_STUDIO_ENDPOINT',
        'AZURE_AI_STUDIO_API_KEY',
        'AZURE_AI_PROJECT_ID',
        'AZURE_SEARCH_ENDPOINT',
        'AZURE_SEARCH_API_KEY',
        'AZURE_SEARCH_INDEX'
    ]
};

// === CONFIGURATION VALIDATION ===
export function validateAzureConfig() {
    const validation = {
        valid: true,
        missing: [],
        warnings: []
    };

    // Check OpenAI configuration
    if (!azureAIConfig.openai.endpoint || !azureAIConfig.openai.apiKey) {
        validation.missing.push('Azure OpenAI (endpoint or API key missing)');
        validation.valid = false;
    }

    // Check AI Studio configuration (optional but recommended)
    if (!azureAIConfig.aiStudio.endpoint || !azureAIConfig.aiStudio.apiKey) {
        validation.warnings.push('Azure AI Studio not configured (optional)');
    }

    // Check AI Search configuration (optional but enhances capabilities)
    if (!azureAIConfig.aiSearch.endpoint || !azureAIConfig.aiSearch.apiKey) {
        validation.warnings.push('Azure AI Search not configured (optional)');
    }

    return validation;
}

// === QUICK SETUP HELPER ===
export function getQuickSetupInstructions() {
    return `
🚀 QUICK AZURE AI SETUP FOR WHATSAPP SHUTTLE BOT

1. ESSENTIAL (Required for AI responses):
   📋 Go to https://ai.azure.com
   📋 Create Azure OpenAI resource
   📋 Deploy GPT-4o model
   📋 Set environment variables:
      AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
      AZURE_OPENAI_API_KEY=your-api-key
      AZURE_OPENAI_DEPLOYMENT=gpt-4o

2. ENHANCED (Recommended):
   📋 Create Azure AI Search service for knowledge base
   📋 Set environment variables:
      AZURE_SEARCH_ENDPOINT=https://your-search.search.windows.net
      AZURE_SEARCH_API_KEY=your-search-key

3. ADVANCED (Optional):
   📋 Set up Azure AI Studio project
   📋 Configure Copilot Studio bot (if needed)

🔧 After setup, restart the bot to load new configuration.
✅ Use /test_ai command to verify Azure AI connectivity.
`;
}

export default azureAIConfig;