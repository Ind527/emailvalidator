import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertValidationRequestSchema, insertBulkValidationSchema } from "@shared/schema";
import { validateEmail } from "../client/src/lib/email-validation";
import multer from "multer";
import { z } from "zod";

// Configure multer for file uploads
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Single email validation
  app.post("/api/validate", async (req, res) => {
    try {
      const { email } = z.object({ email: z.string().email() }).parse(req.body);
      
      const validationResult = await validateEmail(email);
      
      const validationRequest = await storage.createValidationRequest({
        email,
        result: validationResult.result,
        confidence: validationResult.confidence,
        isValid: validationResult.isValid,
        isSyntaxValid: validationResult.isSyntaxValid,
        isDomainValid: validationResult.isDomainValid,
        isDisposable: validationResult.isDisposable,
        isCatchAll: validationResult.isCatchAll,
      });

      res.json({
        id: validationRequest.id,
        email: validationRequest.email,
        result: validationRequest.result,
        confidence: validationRequest.confidence,
        details: {
          isValid: validationRequest.isValid,
          isSyntaxValid: validationRequest.isSyntaxValid,
          isDomainValid: validationRequest.isDomainValid,
          isDisposable: validationRequest.isDisposable,
          isCatchAll: validationRequest.isCatchAll,
        }
      });
    } catch (error) {
      res.status(400).json({ 
        message: error instanceof Error ? error.message : "Invalid request" 
      });
    }
  });

  // Bulk email validation upload
  app.post("/api/validate/bulk", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileContent = req.file.buffer.toString('utf-8');
      const emails = fileContent
        .split(/[\n,\r]+/)
        .map(email => email.trim())
        .filter(email => email.length > 0);

      if (emails.length === 0) {
        return res.status(400).json({ message: "No valid emails found in file" });
      }

      if (emails.length > 10000) {
        return res.status(400).json({ message: "File contains too many emails. Maximum 10,000 allowed." });
      }

      const bulkValidation = await storage.createBulkValidation({
        filename: req.file.originalname,
        totalEmails: emails.length,
        processedEmails: 0,
        validEmails: 0,
        invalidEmails: 0,
        riskyEmails: 0,
        status: 'processing'
      });

      // Process emails asynchronously
      processEmailsAsync(bulkValidation.id, emails);

      res.json({
        id: bulkValidation.id,
        filename: bulkValidation.filename,
        totalEmails: bulkValidation.totalEmails,
        status: bulkValidation.status
      });
    } catch (error) {
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Upload failed" 
      });
    }
  });

  // Get bulk validation status
  app.get("/api/validate/bulk/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const bulkValidation = await storage.getBulkValidation(id);
      
      if (!bulkValidation) {
        return res.status(404).json({ message: "Bulk validation not found" });
      }

      res.json(bulkValidation);
    } catch (error) {
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to get bulk validation" 
      });
    }
  });

  // Get validation history
  app.get("/api/validations", async (req, res) => {
    try {
      const validations = await storage.getAllValidationRequests();
      res.json(validations.slice(0, 50)); // Return last 50 validations
    } catch (error) {
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to get validations" 
      });
    }
  });

  // Get bulk validation history
  app.get("/api/bulk-validations", async (req, res) => {
    try {
      const bulkValidations = await storage.getAllBulkValidations();
      res.json(bulkValidations);
    } catch (error) {
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to get bulk validations" 
      });
    }
  });

  // Get validation statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const validations = await storage.getAllValidationRequests();
      const bulkValidations = await storage.getAllBulkValidations();
      
      const totalValidations = validations.length;
      const validEmails = validations.filter(v => v.result === 'deliverable').length;
      const invalidEmails = validations.filter(v => v.result === 'undeliverable').length;
      const riskyEmails = validations.filter(v => v.result === 'risky').length;
      
      const totalBulkEmails = bulkValidations.reduce((sum, bulk) => sum + bulk.totalEmails, 0);
      const completedBulkValidations = bulkValidations.filter(bulk => bulk.status === 'completed').length;

      res.json({
        totalValidations: totalValidations + totalBulkEmails,
        validEmails,
        invalidEmails,
        riskyEmails,
        bulkValidations: bulkValidations.length,
        completedBulkValidations
      });
    } catch (error) {
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to get statistics" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Process emails asynchronously
async function processEmailsAsync(bulkId: string, emails: string[]) {
  let processedCount = 0;
  let validCount = 0;
  let invalidCount = 0;
  let riskyCount = 0;

  for (const email of emails) {
    try {
      const result = await validateEmail(email);
      
      // Store individual validation
      await storage.createValidationRequest({
        email,
        result: result.result,
        confidence: result.confidence,
        isValid: result.isValid,
        isSyntaxValid: result.isSyntaxValid,
        isDomainValid: result.isDomainValid,
        isDisposable: result.isDisposable,
        isCatchAll: result.isCatchAll,
      });

      // Update counters
      processedCount++;
      if (result.result === 'deliverable') validCount++;
      else if (result.result === 'undeliverable') invalidCount++;
      else riskyCount++;

      // Update bulk validation progress every 10 emails
      if (processedCount % 10 === 0) {
        await storage.updateBulkValidation(bulkId, {
          processedEmails: processedCount,
          validEmails: validCount,
          invalidEmails: invalidCount,
          riskyEmails: riskyCount
        });
      }

      // Small delay to prevent overwhelming the system
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      console.error(`Failed to validate ${email}:`, error);
      processedCount++;
      invalidCount++;
    }
  }

  // Final update
  await storage.updateBulkValidation(bulkId, {
    processedEmails: processedCount,
    validEmails: validCount,
    invalidEmails: invalidCount,
    riskyEmails: riskyCount,
    status: 'completed',
    completedAt: new Date()
  });
}
