import { type ValidationRequest, type InsertValidationRequest, type BulkValidation, type InsertBulkValidation } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Validation requests
  createValidationRequest(request: InsertValidationRequest): Promise<ValidationRequest>;
  getValidationRequest(id: string): Promise<ValidationRequest | undefined>;
  getAllValidationRequests(): Promise<ValidationRequest[]>;
  
  // Bulk validations
  createBulkValidation(bulk: InsertBulkValidation): Promise<BulkValidation>;
  getBulkValidation(id: string): Promise<BulkValidation | undefined>;
  updateBulkValidation(id: string, updates: Partial<BulkValidation>): Promise<BulkValidation | undefined>;
  getAllBulkValidations(): Promise<BulkValidation[]>;
}

export class MemStorage implements IStorage {
  private validationRequests: Map<string, ValidationRequest>;
  private bulkValidations: Map<string, BulkValidation>;

  constructor() {
    this.validationRequests = new Map();
    this.bulkValidations = new Map();
  }

  async createValidationRequest(insertRequest: InsertValidationRequest): Promise<ValidationRequest> {
    const id = randomUUID();
    const request: ValidationRequest = { 
      ...insertRequest, 
      id,
      createdAt: new Date()
    };
    this.validationRequests.set(id, request);
    return request;
  }

  async getValidationRequest(id: string): Promise<ValidationRequest | undefined> {
    return this.validationRequests.get(id);
  }

  async getAllValidationRequests(): Promise<ValidationRequest[]> {
    return Array.from(this.validationRequests.values())
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async createBulkValidation(insertBulk: InsertBulkValidation): Promise<BulkValidation> {
    const id = randomUUID();
    const bulk: BulkValidation = { 
      ...insertBulk, 
      id,
      status: insertBulk.status || 'processing',
      processedEmails: insertBulk.processedEmails || 0,
      validEmails: insertBulk.validEmails || 0,
      invalidEmails: insertBulk.invalidEmails || 0,
      riskyEmails: insertBulk.riskyEmails || 0,
      createdAt: new Date(),
      completedAt: null
    };
    this.bulkValidations.set(id, bulk);
    return bulk;
  }

  async getBulkValidation(id: string): Promise<BulkValidation | undefined> {
    return this.bulkValidations.get(id);
  }

  async updateBulkValidation(id: string, updates: Partial<BulkValidation>): Promise<BulkValidation | undefined> {
    const existing = this.bulkValidations.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates };
    this.bulkValidations.set(id, updated);
    return updated;
  }

  async getAllBulkValidations(): Promise<BulkValidation[]> {
    return Array.from(this.bulkValidations.values())
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }
}

export const storage = new MemStorage();
