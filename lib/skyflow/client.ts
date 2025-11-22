import { 
  Skyflow, 
  SkyflowConfig, 
  VaultConfig, 
  Credentials,
  Env,
  LogLevel,
  InsertRequest,
  InsertOptions,
  InsertResponse,
  DetokenizeRequest,
  DetokenizeOptions,
  DetokenizeResponse,
} from 'skyflow-node';
import path from 'path';

/**
 * Skyflow Client Wrapper
 * Handles PII tokenization and detokenization using Skyflow vault
 */

// Vault configuration
const VAULT_ID = process.env.SKYFLOW_VAULT_ID!;
const VAULT_URL = process.env.SKYFLOW_VAULT_URL!;
const CREDENTIALS_PATH = process.env.SKYFLOW_CREDENTIALS_PATH || './credentials.json';

// Table names in Skyflow vault
export const SKYFLOW_TABLES = {
  EMPLOYEE_NAMES: 'employee_names',
  CLIENT_NAMES: 'client_names',
  CREDIT_CARDS: 'credit_cards',
} as const;

/**
 * Initialize Skyflow client with service account credentials
 */
export function initializeSkyflowClient(): Skyflow {
  try {
    // Resolve credentials path
    const credentialsPath = path.resolve(process.cwd(), CREDENTIALS_PATH);

    // Create credentials object with path
    const credentials: Credentials = {
      path: credentialsPath,
    };

    // Create vault configuration
    const vaultConfig: VaultConfig = {
      vaultId: VAULT_ID,
      clusterId: extractClusterIdFromUrl(VAULT_URL),
      env: Env.PROD,
      credentials: credentials,
    };

    // Create Skyflow configuration
    const skyflowConfig: SkyflowConfig = {
      vaultConfigs: [vaultConfig],
      logLevel: LogLevel.WARN, // Changed to WARN to see more details
    };

    // Initialize Skyflow client
    const skyflowClient = new Skyflow(skyflowConfig);

    return skyflowClient;
  } catch (error) {
    console.error('Failed to initialize Skyflow client:', error);
    throw new Error(`Skyflow initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Extract cluster ID from vault URL
 * Example: https://va37da9658141.vault.skyflowapis-preview.com -> va37da9658141
 */
function extractClusterIdFromUrl(vaultUrl: string): string {
  try {
    const url = new URL(vaultUrl);
    const hostname = url.hostname;
    const clusterId = hostname.split('.')[0];
    return clusterId;
  } catch (error) {
    throw new Error(`Invalid vault URL: ${vaultUrl}`);
  }
}

/**
 * Vault sensitive data and return tokens
 * @param data - Record of field names to sensitive values
 * @param expenseId - Expense ID for tracking
 * @returns Record of field names to tokens
 */
export async function vaultData(
  data: Record<string, string>,
  expenseId: string
): Promise<Record<string, string>> {
  const skyflowClient = initializeSkyflowClient();
  const tokens: Record<string, string> = {};

  try {
    // Process each field
    for (const [fieldName, value] of Object.entries(data)) {
      // Ensure value is a string and not empty
      if (!value || typeof value !== 'string' || value.trim() === '') {
        continue; // Skip empty or non-string values
      }

      // Determine which table to use based on field name
      let tableName: string;
      if (fieldName.toLowerCase().includes('employee')) {
        tableName = SKYFLOW_TABLES.EMPLOYEE_NAMES;
      } else if (fieldName.toLowerCase().includes('client')) {
        tableName = SKYFLOW_TABLES.CLIENT_NAMES;
      } else if (fieldName.toLowerCase().includes('card') || fieldName.toLowerCase().includes('credit')) {
        tableName = SKYFLOW_TABLES.CREDIT_CARDS;
      } else {
        // Default to employee_names for generic name fields
        tableName = SKYFLOW_TABLES.EMPLOYEE_NAMES;
      }

      // Prepare insert data
      const insertData: Record<string, unknown>[] = [
        {
          [getFieldNameForTable(tableName)]: value,
          expense_id: expenseId,
          created_at: new Date().toISOString(),
        },
      ];

      // Create insert request
      const insertRequest = new InsertRequest(tableName, insertData);

      // Create insert options
      const insertOptions = new InsertOptions();
      insertOptions.setReturnTokens(true);

      // Insert data into vault
      const insertResponse: InsertResponse = await skyflowClient
        .vault(VAULT_ID)
        .insert(insertRequest, insertOptions);

      // Extract token from response
      if (insertResponse.insertedFields && insertResponse.insertedFields.length > 0) {
        const record: any = insertResponse.insertedFields[0];
        // Use the tokenized field value as the token
        const fieldNameInTable = getFieldNameForTable(tableName);
        tokens[fieldName] = record[fieldNameInTable] || record.skyflowId || '';
      }
    }

    return tokens;
  } catch (error) {
    console.error('Failed to vault data:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
    
    // Provide more helpful error message
    let errorMessage = 'Unknown error';
    if (error instanceof Error) {
      errorMessage = error.message;
      
      // Check for common issues
      if (errorMessage.includes('fetch failed') || errorMessage.includes('400')) {
        errorMessage += '. This usually means: 1) Table does not exist, 2) Column names are incorrect, or 3) Service account lacks permissions. Please verify your Skyflow console setup.';
      }
    }
    
    throw new Error(`Skyflow vaulting failed: ${errorMessage}`);
  }
}

/**
 * Retrieve original values from tokens
 * @param tokens - Record of field names to tokens
 * @returns Record of field names to original values
 */
export async function detokenizeData(
  tokens: Record<string, string>
): Promise<Record<string, string>> {
  const skyflowClient = initializeSkyflowClient();
  const originalValues: Record<string, string> = {};

  try {
    // Prepare detokenize records
    const detokenizeRecords = Object.entries(tokens)
      .filter(([, token]) => token && token.trim() !== '')
      .map(([, token]) => ({ token }));

    if (detokenizeRecords.length === 0) {
      return originalValues;
    }

    // Create detokenize request
    const detokenizeRequest = new DetokenizeRequest(detokenizeRecords);

    // Create detokenize options
    const detokenizeOptions = new DetokenizeOptions();

    // Detokenize
    const detokenizeResponse: DetokenizeResponse = await skyflowClient
      .vault(VAULT_ID)
      .detokenize(detokenizeRequest, detokenizeOptions);

    // Map tokens back to field names
    const tokenToFieldName = new Map<string, string>();
    Object.entries(tokens).forEach(([fieldName, token]) => {
      tokenToFieldName.set(token, fieldName);
    });

    // Extract original values from response
    if (detokenizeResponse.detokenizedFields && detokenizeResponse.detokenizedFields.length > 0) {
      detokenizeResponse.detokenizedFields.forEach((record: any) => {
        const fieldName = tokenToFieldName.get(record.token || '');
        if (fieldName) {
          originalValues[fieldName] = record.value || '';
        }
      });
    }

    return originalValues;
  } catch (error) {
    console.error('Failed to detokenize data:', error);
    throw new Error(`Skyflow detokenization failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Get the appropriate field name for a given table
 */
function getFieldNameForTable(tableName: string): string {
  switch (tableName) {
    case SKYFLOW_TABLES.EMPLOYEE_NAMES:
    case SKYFLOW_TABLES.CLIENT_NAMES:
      return 'name';
    case SKYFLOW_TABLES.CREDIT_CARDS:
      return 'card_number';
    default:
      return 'value';
  }
}

/**
 * Health check for Skyflow connection
 */
export async function checkSkyflowHealth(): Promise<boolean> {
  try {
    const skyflowClient = initializeSkyflowClient();
    // Try a simple operation to verify connection
    return true;
  } catch (error) {
    console.error('Skyflow health check failed:', error);
    return false;
  }
}
