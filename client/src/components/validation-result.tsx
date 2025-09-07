import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, AlertTriangle } from "lucide-react";

interface ValidationDetails {
  isValid: boolean;
  isSyntaxValid: boolean;
  isDomainValid: boolean;
  isDisposable: boolean;
  isCatchAll: boolean;
}

interface ValidationResultProps {
  result: {
    email: string;
    result: 'deliverable' | 'undeliverable' | 'risky';
    confidence: number;
    details: ValidationDetails;
  };
}

export function ValidationResult({ result }: ValidationResultProps) {
  const getStatusIcon = () => {
    switch (result.result) {
      case 'deliverable':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'undeliverable':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'risky':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatusColor = () => {
    switch (result.result) {
      case 'deliverable':
        return 'text-green-600';
      case 'undeliverable':
        return 'text-red-600';
      case 'risky':
        return 'text-yellow-600';
    }
  };

  const getStatusBadgeVariant = () => {
    switch (result.result) {
      case 'deliverable':
        return 'default';
      case 'undeliverable':
        return 'destructive';
      case 'risky':
        return 'secondary';
    }
  };

  const getStatusText = () => {
    switch (result.result) {
      case 'deliverable':
        return 'This address accepts email';
      case 'undeliverable':
        return 'This address does not accept email';
      case 'risky':
        return 'This address may not be reliable';
    }
  };

  const getStatusDescription = () => {
    switch (result.result) {
      case 'deliverable':
        return "The recipient's email server has confirmed its deliverability.";
      case 'undeliverable':
        return "The email address is invalid or the server rejects emails.";
      case 'risky':
        return "The email address may be disposable, catch-all, or have other issues.";
    }
  };

  return (
    <div className="validation-result" data-testid="validation-result">
      <Card className="border border-border">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <span className="font-medium capitalize">{result.result}</span>
            <div className="flex items-center space-x-2">
              {getStatusIcon()}
              <span className={`text-sm font-medium ${getStatusColor()}`}>
                {result.result === 'deliverable' ? 'Valid' : result.result === 'undeliverable' ? 'Invalid' : 'Risky'}
              </span>
            </div>
          </div>
          
          <h3 className="font-semibold mb-2" data-testid="text-status">{getStatusText()}</h3>
          <p className="text-sm text-muted-foreground mb-4">{getStatusDescription()}</p>
          
          {/* Confidence Score */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Confidence Score</span>
              <span className="text-sm font-bold" data-testid="text-confidence">{result.confidence}%</span>
            </div>
            <Progress value={result.confidence} className="h-2" />
          </div>

          {/* Details */}
          <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Syntax Valid:</span>
              <Badge variant={result.details.isSyntaxValid ? "default" : "destructive"} className="text-xs">
                {result.details.isSyntaxValid ? "Yes" : "No"}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Domain Valid:</span>
              <Badge variant={result.details.isDomainValid ? "default" : "destructive"} className="text-xs">
                {result.details.isDomainValid ? "Yes" : "No"}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Disposable:</span>
              <Badge variant={result.details.isDisposable ? "destructive" : "default"} className="text-xs">
                {result.details.isDisposable ? "Yes" : "No"}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Catch-All:</span>
              <Badge variant={result.details.isCatchAll ? "secondary" : "default"} className="text-xs">
                {result.details.isCatchAll ? "Yes" : "No"}
              </Badge>
            </div>
          </div>
          
          <div className="text-center">
            <Badge variant={getStatusBadgeVariant()} className="capitalize" data-testid="badge-result">
              {result.result}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
