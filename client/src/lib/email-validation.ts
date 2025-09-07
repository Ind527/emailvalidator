import dns from "dns";
import { promisify } from "util";

const resolveMx = promisify(dns.resolveMx);

export interface EmailValidationResult {
  email: string;
  result: 'deliverable' | 'undeliverable' | 'risky';
  confidence: number;
  isValid: boolean;
  isSyntaxValid: boolean;
  isDomainValid: boolean;
  isDisposable: boolean;
  isCatchAll: boolean;
  details?: string;
}

// Common disposable email domains
const disposableDomains = new Set([
  '10minutemail.com', 'tempmail.org', 'guerrillamail.com', 'mailinator.com',
  'throwaway.email', 'temp-mail.org', 'getairmail.com', 'fakeinbox.com',
  'maildrop.cc', 'yopmail.com', 'mohmal.com', 'emailondeck.com',
  'sharklasers.com', 'grr.la', 'guerrillamailblock.com', 'pokemail.net',
  'spam4.me', 'bccto.me', 'chacuo.net', 'armyspy.com', 'cuvox.de',
  'dayrep.com', 'fleckens.hu', 'gustr.com', 'jourrapide.com',
  'mailmetrash.com', 'superrito.com', 'teleworm.us', 'rhyta.com'
]);

// Common legitimate domains (more reliable)
const legitimateDomains = new Set([
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com',
  'icloud.com', 'protonmail.com', 'aol.com', 'mail.com', 'zoho.com'
]);

// Domains that are known to be problematic or fake
const problematicDomains = new Set([
  'test.com', 'example.com', 'example.org', 'example.net',
  'fake.com', 'invalid.com', 'dummy.com', 'notreal.com'
]);

export async function validateEmail(email: string): Promise<EmailValidationResult> {
  const result: EmailValidationResult = {
    email,
    result: 'undeliverable',
    confidence: 0,
    isValid: false,
    isSyntaxValid: false,
    isDomainValid: false,
    isDisposable: false,
    isCatchAll: false
  };

  // 1. Syntax validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const strictEmailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  
  result.isSyntaxValid = strictEmailRegex.test(email);
  
  if (!result.isSyntaxValid) {
    result.details = 'Invalid email format';
    return result;
  }

  const [localPart, domain] = email.split('@');
  
  // Check for obvious invalid patterns
  if (localPart.length > 64 || domain.length > 253) {
    result.details = 'Email address too long';
    return result;
  }

  // 2. Check for problematic domains first
  if (problematicDomains.has(domain.toLowerCase())) {
    result.result = 'undeliverable';
    result.confidence = 5;
    result.details = 'Domain is known to be fake or invalid';
    return result;
  }

  // 3. Check for disposable domains
  result.isDisposable = disposableDomains.has(domain.toLowerCase());
  
  if (result.isDisposable) {
    result.result = 'undeliverable';
    result.confidence = 10;
    result.details = 'Disposable/temporary email address - not valid for registration';
    return result;
  }

  // 4. Check for legitimate domains
  const isLegitimate = legitimateDomains.has(domain.toLowerCase());
  result.isCatchAll = isLegitimate;

  // 5. DNS/MX record validation
  try {
    const mxRecords = await resolveMx(domain);
    result.isDomainValid = mxRecords && mxRecords.length > 0;
    
    if (!result.isDomainValid) {
      result.result = 'undeliverable';
      result.details = 'Domain tidak memiliki mail server - email tidak valid';
      result.confidence = 5;
      return result;
    }
  } catch (error) {
    result.isDomainValid = false;
    result.result = 'undeliverable';
    result.details = 'Domain tidak ada atau tidak aktif - email tidak valid';
    result.confidence = 0;
    return result;
  }

  // 6. Additional validation rules
  
  // Check for plus addressing (generally valid)
  const hasPlusAddressing = localPart.includes('+');
  
  // Check for suspicious patterns
  const suspiciousPatterns = [
    /^(test|admin|info|no-?reply|support|fake|dummy|invalid)$/i,
    /\d{8,}/, // Long sequences of numbers
    /^[a-z]{1,2}$/i, // Very short local parts
    /[._-]{3,}/, // Multiple consecutive special characters
    /^(a+|1+|test|admin)\d*$/i // Common test patterns
  ];
  
  const isSuspicious = suspiciousPatterns.some(pattern => pattern.test(localPart));
  
  // Calculate final result based on domain reputation
  let confidence = 40; // Lower base confidence
  
  if (isLegitimate) {
    confidence += 40; // Major boost for known good providers
    result.result = 'deliverable';
    result.details = 'Email valid - domain terpercaya dan aktif';
  } else {
    // For unknown domains, be more cautious
    confidence += 10;
    result.result = 'risky';
    result.details = 'Email mungkin valid tapi domain tidak dikenal - perlu verifikasi lebih lanjut';
  }
  
  if (hasPlusAddressing && isLegitimate) {
    confidence += 10; // Plus addressing on legitimate domains is good
  }
  
  if (isSuspicious) {
    confidence -= 30;
    result.result = 'undeliverable';
    result.details = 'Email tidak valid - pola mencurigakan terdeteksi';
  }
  
  // Final confidence calculation
  confidence = Math.max(0, Math.min(95, confidence));
  
  result.confidence = confidence;
  result.isValid = confidence >= 60; // Higher threshold for validity
  
  // Final result determination
  if (confidence < 30) {
    result.result = 'undeliverable';
    result.details = 'Email tidak valid - confidence rendah';
  } else if (confidence < 60) {
    result.result = 'risky';
    result.details = 'Email berisiko - mungkin tidak aktif';
  } else if (isLegitimate && confidence >= 80) {
    result.result = 'deliverable';
    result.details = 'Email valid dan aktif - domain terpercaya';
  }

  return result;
}
