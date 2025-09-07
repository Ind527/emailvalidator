import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { ValidationResult } from "@/components/validation-result";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

interface ValidationResponse {
  id: string;
  email: string;
  result: 'deliverable' | 'undeliverable' | 'risky';
  confidence: number;
  details: {
    isValid: boolean;
    isSyntaxValid: boolean;
    isDomainValid: boolean;
    isDisposable: boolean;
    isCatchAll: boolean;
  };
}

export default function EmailValidator() {
  const [email, setEmail] = useState("");
  const [validationResult, setValidationResult] = useState<ValidationResponse | null>(null);
  const { toast } = useToast();

  const validateMutation = useMutation({
    mutationFn: async (email: string) => {
      const response = await apiRequest("POST", "/api/validate", { email });
      return response.json() as Promise<ValidationResponse>;
    },
    onSuccess: (data) => {
      setValidationResult(data);
    },
    onError: (error: Error) => {
      toast({
        title: "Validation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast({
        title: "Email Required",
        description: "Please enter an email address to validate",
        variant: "destructive",
      });
      return;
    }
    validateMutation.mutate(email.trim());
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="shadow-lg">
        <CardContent className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Input
                type="email"
                placeholder="Enter email address to validate..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12"
                data-testid="input-email"
              />
            </div>
            <Button 
              type="submit" 
              disabled={validateMutation.isPending}
              className="h-12 px-8"
              data-testid="button-validate"
            >
              {validateMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Validating...
                </>
              ) : (
                "Validate"
              )}
            </Button>
          </form>
          
          {validationResult && (
            <ValidationResult result={validationResult} />
          )}
          
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-4">Or instead</p>
            <Button variant="link" className="text-primary hover:underline font-medium" data-testid="button-bulk-upload">
              Upload a list
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
