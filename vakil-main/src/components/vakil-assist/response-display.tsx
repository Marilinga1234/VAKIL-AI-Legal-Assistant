// @ts-nocheck
// TODO: Remove @ts-nocheck and fix errors
"use client";

import type { ProcessedQueryOutput } from '@/lib/actions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, ShieldCheck, Gavel, ChevronsUp, BookOpenText, ClipboardList, HelpCircle, AlertTriangle, CheckCircle2, BookCopy } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface ResponseDisplayProps {
  result: ProcessedQueryOutput | null;
  isLoading: boolean;
}

const categoryIcons: Record<string, LucideIcon> = {
  FIR: FileText,
  Bail: ShieldCheck,
  Trial: Gavel,
  Appeal: ChevronsUp,
  IPC: BookOpenText,
  CrPC: ClipboardList,
  Other: HelpCircle,
};

export function ResponseDisplay({ result, isLoading }: ResponseDisplayProps) {
  if (isLoading) {
    return (
      <Card className="w-full shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Processing your query...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-6">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
          <p className="text-center text-muted-foreground">Please wait while VAKIL assists you.</p>
        </CardContent>
      </Card>
    );
  }

  if (!result) {
    return null;
  }

  if (result.error) {
    return (
      <Card className="w-full shadow-lg border-destructive">
        <CardHeader>
          <CardTitle className="flex items-center text-destructive">
            <AlertTriangle className="mr-2 h-5 w-5" />
            Error Processing Query
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-destructive-foreground">{result.error}</p>
        </CardContent>
      </Card>
    );
  }
  
  const Icon = result.category ? categoryIcons[result.category] || HelpCircle : HelpCircle;

  return (
    <Card className="w-full shadow-lg rounded-xl overflow-hidden">
      <CardHeader className="bg-secondary/50 p-6">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold text-primary flex items-center">
            <Icon className="mr-3 h-7 w-7 text-accent" />
            Legal Insights
          </CardTitle>
          <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2">
            {result.retrievedContextUsed && (
                <Badge variant="outline" className="text-xs border-green-500 text-green-700 bg-green-500/10 px-2 py-0.5 flex items-center">
                    <BookCopy className="mr-1 h-3 w-3" /> RAG
                </Badge>
            )}
            {result.category && (
                <Badge variant="outline" className="text-sm border-accent text-accent-foreground bg-accent/10 px-3 py-1">
                {result.category}
                {result.confidence && ` (${(result.confidence * 100).toFixed(0)}%)`}
                </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {result.explanation && (
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2 flex items-center">
              <CheckCircle2 className="mr-2 h-5 w-5 text-green-500" />
              Explanation
            </h3>
            <CardDescription className="text-base text-foreground/90 leading-relaxed whitespace-pre-wrap">
              {result.explanation}
            </CardDescription>
          </div>
        )}
        {result.justification && (
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2 flex items-center">
              <CheckCircle2 className="mr-2 h-5 w-5 text-green-500" />
              Justification from Context
            </h3>
            <CardDescription className="text-base text-foreground/90 leading-relaxed whitespace-pre-wrap bg-muted/50 p-4 rounded-md border">
              {result.justification}
            </CardDescription>
          </div>
        )}
        {!result.explanation && !result.justification && (
          <p className="text-muted-foreground">No explanation available for this query.</p>
        )}
      </CardContent>
    </Card>
  );
}