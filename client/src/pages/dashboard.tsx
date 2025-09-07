import Navigation from "@/components/navigation";
import BulkValidator from "@/components/bulk-validator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Mail, CheckCircle, XCircle, AlertTriangle, TrendingUp, FileText } from "lucide-react";

interface Stats {
  totalValidations: number;
  validEmails: number;
  invalidEmails: number;
  riskyEmails: number;
  bulkValidations: number;
  completedBulkValidations: number;
}

interface Validation {
  id: string;
  email: string;
  result: 'deliverable' | 'undeliverable' | 'risky';
  confidence: number;
  createdAt: string;
}

interface BulkValidation {
  id: string;
  filename: string;
  totalEmails: number;
  processedEmails: number;
  validEmails: number;
  invalidEmails: number;
  riskyEmails: number;
  status: 'processing' | 'completed' | 'failed';
  createdAt: string;
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ['/api/stats'],
  });

  const { data: validations, isLoading: validationsLoading } = useQuery<Validation[]>({
    queryKey: ['/api/validations'],
  });

  const { data: bulkValidations, isLoading: bulkLoading } = useQuery<BulkValidation[]>({
    queryKey: ['/api/bulk-validations'],
  });

  if (statsLoading || validationsLoading || bulkLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="pt-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex items-center justify-center h-96">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="pt-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Email Validation Dashboard</h1>
            <p className="text-muted-foreground">Monitor your email validation activity and performance</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Validations</p>
                    <p className="text-2xl font-bold" data-testid="text-total-validations">
                      {stats?.totalValidations?.toLocaleString() || 0}
                    </p>
                  </div>
                  <Mail className="w-8 h-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Valid Emails</p>
                    <p className="text-2xl font-bold text-green-600" data-testid="text-valid-emails">
                      {stats?.validEmails?.toLocaleString() || 0}
                    </p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Invalid Emails</p>
                    <p className="text-2xl font-bold text-red-600" data-testid="text-invalid-emails">
                      {stats?.invalidEmails?.toLocaleString() || 0}
                    </p>
                  </div>
                  <XCircle className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Risky Emails</p>
                    <p className="text-2xl font-bold text-yellow-600" data-testid="text-risky-emails">
                      {stats?.riskyEmails?.toLocaleString() || 0}
                    </p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Bulk Validation */}
          <div className="mb-8">
            <BulkValidator />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Validations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5" />
                  <span>Recent Validations</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {validations && validations.length > 0 ? (
                  <div className="space-y-4">
                    {validations.slice(0, 10).map((validation) => (
                      <div key={validation.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium text-sm truncate" data-testid={`text-email-${validation.id}`}>
                            {validation.email}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(validation.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`text-xs font-medium ${
                            validation.result === 'deliverable' ? 'text-green-600' :
                            validation.result === 'undeliverable' ? 'text-red-600' : 'text-yellow-600'
                          }`} data-testid={`text-result-${validation.id}`}>
                            {validation.confidence}%
                          </span>
                          {validation.result === 'deliverable' && <CheckCircle className="w-4 h-4 text-green-500" />}
                          {validation.result === 'undeliverable' && <XCircle className="w-4 h-4 text-red-500" />}
                          {validation.result === 'risky' && <AlertTriangle className="w-4 h-4 text-yellow-500" />}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No validations yet</p>
                )}
              </CardContent>
            </Card>

            {/* Bulk Validation History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="w-5 h-5" />
                  <span>Bulk Validation History</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {bulkValidations && bulkValidations.length > 0 ? (
                  <div className="space-y-4">
                    {bulkValidations.map((bulk) => (
                      <div key={bulk.id} className="p-3 border border-border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-medium text-sm truncate" data-testid={`text-bulk-filename-${bulk.id}`}>
                            {bulk.filename}
                          </p>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            bulk.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' :
                            bulk.status === 'processing' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100' :
                            'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100'
                          }`} data-testid={`text-bulk-status-${bulk.id}`}>
                            {bulk.status}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div className="text-center">
                            <p className="font-medium text-green-600" data-testid={`text-bulk-valid-${bulk.id}`}>
                              {bulk.validEmails}
                            </p>
                            <p className="text-muted-foreground">Valid</p>
                          </div>
                          <div className="text-center">
                            <p className="font-medium text-red-600" data-testid={`text-bulk-invalid-${bulk.id}`}>
                              {bulk.invalidEmails}
                            </p>
                            <p className="text-muted-foreground">Invalid</p>
                          </div>
                          <div className="text-center">
                            <p className="font-medium text-yellow-600" data-testid={`text-bulk-risky-${bulk.id}`}>
                              {bulk.riskyEmails}
                            </p>
                            <p className="text-muted-foreground">Risky</p>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          {new Date(bulk.createdAt).toLocaleString()} • {bulk.processedEmails}/{bulk.totalEmails} processed
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No bulk validations yet</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
