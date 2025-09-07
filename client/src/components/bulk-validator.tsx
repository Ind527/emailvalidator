import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Upload, FileText, CheckCircle, XCircle, AlertTriangle, Download } from "lucide-react";

interface BulkValidationResponse {
  id: string;
  filename: string;
  totalEmails: number;
  status: 'processing' | 'completed' | 'failed';
}

interface BulkValidationStatus {
  id: string;
  filename: string;
  totalEmails: number;
  processedEmails: number;
  validEmails: number;
  invalidEmails: number;
  riskyEmails: number;
  status: 'processing' | 'completed' | 'failed';
  createdAt: string;
  completedAt?: string;
}

export default function BulkValidator() {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [currentValidation, setCurrentValidation] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/validate/bulk', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Upload failed');
      }
      
      return response.json() as Promise<BulkValidationResponse>;
    },
    onSuccess: (data) => {
      setCurrentValidation(data.id);
      toast({
        title: "Upload Successful",
        description: `Processing ${data.totalEmails} emails from ${data.filename}`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const { data: validationStatus } = useQuery({
    queryKey: ['/api/validate/bulk', currentValidation],
    enabled: !!currentValidation,
    refetchInterval: currentValidation ? 2000 : false, // Poll every 2 seconds when processing
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const validTypes = ['text/plain', 'text/csv', 'application/csv'];
      if (!validTypes.includes(file.type) && !file.name.endsWith('.txt') && !file.name.endsWith('.csv')) {
        toast({
          title: "Invalid File Type",
          description: "Please upload a .txt or .csv file",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "File size must be less than 10MB",
          variant: "destructive",
        });
        return;
      }

      setUploadedFile(file);
    }
  };

  const handleUpload = () => {
    if (uploadedFile) {
      uploadMutation.mutate(uploadedFile);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      // Create a fake change event to reuse validation logic
      const fakeEvent = {
        target: { files: [file] }
      } as unknown as React.ChangeEvent<HTMLInputElement>;
      handleFileSelect(fakeEvent);
    }
  };

  const getProgressPercentage = () => {
    if (!validationStatus) return 0;
    return Math.round(((validationStatus as BulkValidationStatus).processedEmails / (validationStatus as BulkValidationStatus).totalEmails) * 100);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Upload className="w-5 h-5" />
            <span>Bulk Email Validation</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div 
            className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            data-testid="drop-zone"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.csv"
              onChange={handleFileSelect}
              className="hidden"
              data-testid="input-file"
            />
            
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            
            {uploadedFile ? (
              <div>
                <p className="text-lg font-medium mb-2">{uploadedFile.name}</p>
                <p className="text-sm text-muted-foreground mb-4">
                  {(uploadedFile.size / 1024).toFixed(1)} KB
                </p>
                <Button 
                  onClick={handleUpload} 
                  disabled={uploadMutation.isPending}
                  data-testid="button-upload"
                >
                  {uploadMutation.isPending ? "Uploading..." : "Start Validation"}
                </Button>
              </div>
            ) : (
              <div>
                <p className="text-lg font-medium mb-2">
                  Drop your email list here or click to browse
                </p>
                <p className="text-sm text-muted-foreground">
                  Supports .txt and .csv files up to 10MB (10,000 emails max)
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Validation Status */}
      {validationStatus && (validationStatus as BulkValidationStatus) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Validation Progress</span>
              <Badge variant={(validationStatus as BulkValidationStatus).status === 'completed' ? 'default' : 'secondary'}>
                {(validationStatus as BulkValidationStatus).status}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Progress</span>
                <span className="text-sm font-bold" data-testid="text-progress">
                  {(validationStatus as BulkValidationStatus).processedEmails} / {(validationStatus as BulkValidationStatus).totalEmails} emails
                </span>
              </div>
              <Progress value={getProgressPercentage()} className="h-3" />
              <p className="text-xs text-muted-foreground mt-1">
                {getProgressPercentage()}% complete
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-sm font-medium">Valid Emails</p>
                  <p className="text-lg font-bold text-green-600" data-testid="text-valid-count">
                    {(validationStatus as BulkValidationStatus).validEmails}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-red-50 dark:bg-red-950/20 rounded-lg">
                <XCircle className="w-5 h-5 text-red-500" />
                <div>
                  <p className="text-sm font-medium">Invalid Emails</p>
                  <p className="text-lg font-bold text-red-600" data-testid="text-invalid-count">
                    {(validationStatus as BulkValidationStatus).invalidEmails}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-sm font-medium">Risky Emails</p>
                  <p className="text-lg font-bold text-yellow-600" data-testid="text-risky-count">
                    {(validationStatus as BulkValidationStatus).riskyEmails}
                  </p>
                </div>
              </div>
            </div>

            {(validationStatus as BulkValidationStatus).status === 'completed' && (
              <div className="flex justify-center pt-4">
                <Button className="flex items-center space-x-2" data-testid="button-download">
                  <Download className="w-4 h-4" />
                  <span>Download Results</span>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
