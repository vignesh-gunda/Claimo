/**
 * Skyflow PII Vaulting Module
 * Main entry point for PII detection and vaulting functionality
 */

// Vault Insert Approach (requires predefined tables)
export {
  initializeSkyflowClient,
  vaultData,
  detokenizeData,
  checkSkyflowHealth,
  SKYFLOW_TABLES,
} from './client';

export {
  detectPII,
  replacePIIWithTokens,
  validateNoPII,
  type PIIDetectionResult,
} from './pii-detector';

export {
  detectAndVaultPII,
  retrievePIIFromTokens,
  validateVaulting,
  type VaultingResult,
} from './vaulting';

export { vaultPIIWithRetry } from './retry';

// DeIdentification Approach (AI-powered, no tables needed)
export {
  deidentifyText,
  reidentifyText,
  deidentifyReceiptData,
  reidentifyReceiptData,
} from './deidentify';
