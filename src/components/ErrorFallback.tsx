import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";
interface ErrorFallbackProps {
  title: string;
  message: string;
  error?: unknown;
  statusMessage?: string;
  children?: React.ReactNode;
}
export function ErrorFallback({ title, message, error, statusMessage, children }: ErrorFallbackProps) {
  const getErrorMessage = () => {
    if (error instanceof Error) {
      return error.message;
    }
    if (typeof error === 'string') {
      return error;
    }
    if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
      return error.message;
    }
    return 'No further details available.';
  };
  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-lg text-center shadow-lg">
        <CardHeader>
          <div className="mx-auto bg-red-100 dark:bg-red-900/30 p-3 rounded-full w-fit">
            <AlertTriangle className="h-8 w-8 text-red-500" />
          </div>
          <CardTitle className="mt-4 text-2xl font-bold">{title}</CardTitle>
          <CardDescription>{message}</CardDescription>
        </CardHeader>
        <CardContent>
          {statusMessage && (
            <p className="text-sm text-muted-foreground mb-4">
              <strong>Status:</strong> {statusMessage}
            </p>
          )}
          {error && (
            <details className="p-4 bg-muted rounded-lg text-left text-sm">
              <summary className="cursor-pointer font-medium">Error Details</summary>
              <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-muted-foreground">
                <code>{getErrorMessage()}</code>
              </pre>
            </details>
          )}
          <div className="mt-6 flex justify-center gap-2">
            <Button asChild variant="outline">
              <a href="/">Go to Dashboard</a>
            </Button>
            {children}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}