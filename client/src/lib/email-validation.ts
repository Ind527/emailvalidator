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
  'maildrop.cc', 'yopmail.com', 'mohmal.com', 'emailondeck.com'
]);

// Common catch-all domains (these typically accept all emails)
const catchAllDomains = new Set([
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'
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

  // 2. Check for disposable domains
  result.isDisposable = disposableDomains.has(domain.toLowerCase());
  
  if (result.isDisposable) {
    result.result = 'risky';
    result.confidence = 30;
    result.details = 'Disposable email address';
    return result;
  }

  // 3. Check for catch-all domains
  result.isCatchAll = catchAllDomains.has(domain.toLowerCase());

  // 4. DNS/MX record validation
  try {
    const mxRecords = await resolveMx(domain);
    result.isDomainValid = mxRecords && mxRecords.length > 0;
    
    if (!result.isDomainValid) {
      result.details = 'Domain has no mail servers';
      result.confidence = 10;
      return result;
    }
  } catch (error) {
    result.isDomainValid = false;
    result.details = 'Domain does not exist';
    result.confidence = 5;
    return result;
  }

  // 5. Additional validation rules
  
  // Check for plus addressing (generally valid)
  const hasPlusAddressing = localPart.includes('+');
  
  // Check for suspicious patterns
  const suspiciousPatterns = [
    /^(test|admin|info|no-?reply|support)$/i,
    /\d{8,}/, // Long sequences of numbers
    /^[a-z]{1,2}$/i, // Very short local parts
    /[._-]{3,}/ // Multiple consecutive special characters
  ];
  
  const isSuspicious = suspiciousPatterns.some(pattern => pattern.test(localPart));
  
  // Calculate final result
  let confidence = 60; // Base confidence for valid syntax and domain
  
  if (result.isCatchAll) {
    confidence += 15; // Major providers are generally reliable
  }
  
  if (hasPlusAddressing) {
    confidence += 10; // Plus addressing suggests legitimate use
  }
  
  if (isSuspicious) {
    confidence -= 25;
    result.result = 'risky';
  } else {
    confidence += 20;
    result.result = 'deliverable';
  }
  
  // Final confidence calculation
  confidence = Math.max(5, Math.min(95, confidence));
  
  result.confidence = confidence;
  result.isValid = confidence >= 50;
  
  if (confidence < 50) {
    result.result = 'risky';
    result.details = 'Low confidence in deliverability';
  } else if (confidence >= 80) {
    result.result = 'deliverable';
    result.details = 'High confidence in deliverability';
  } else {
    result.result = 'deliverable';
    result.details = 'Moderate confidence in deliverability';
  }

  return result;
}
