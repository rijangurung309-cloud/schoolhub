import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Bot, RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useGenerateAIComment,
  useGetLatestAIComment,
  useListStudentsWithSummary,
} from "../hooks/useQueries";
import type { AIComment } from "../types";

interface AICommentRowProps {
  studentId: bigint;
  studentName: string;
  className: string;
  section: string;
  latestGrade?: string;
  idx: number;
  isGenerating: boolean;
  onGenerate: () => void;
}

function AICommentRow({
  studentId,
  studentName,
  className,
  section,
  latestGrade,
  idx,
  isGenerating,
  onGenerate,
}: AICommentRowProps) {
  const { data: comment, isLoading } = useGetLatestAIComment(studentId);

  return (
    <div
      className="p-4 sm:p-5 hover:bg-muted/10 transition-colors"
      data-ocid={`ai_comments.item.${idx + 1}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="flex items-center gap-3 sm:w-60 flex-shrink-0">
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-display font-bold text-primary">
              {studentName[0].toUpperCase()}
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-medium text-foreground truncate">
              {studentName}
            </p>
            <p className="text-xs text-muted-foreground">
              Class {className} – {section}
              {latestGrade && (
                <span className="ml-2 font-bold text-primary">
                  Grade {latestGrade}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          {isLoading ? (
            <Skeleton className="h-10 w-full rounded" />
          ) : comment ? (
            <div className="space-y-1">
              <p className="text-sm text-foreground leading-relaxed line-clamp-3">
                {(comment as AIComment).comment}
              </p>
              <p className="text-xs text-muted-foreground">
                Generated{" "}
                {new Date(
                  Number((comment as AIComment).generatedAt) / 1_000_000,
                ).toLocaleDateString()}
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground italic">
              No comment generated yet.
            </p>
          )}
        </div>

        <div className="flex-shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={onGenerate}
            disabled={isGenerating}
            data-ocid={`ai_comments.generate_button.${idx + 1}`}
          >
            {isGenerating ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                Generating…
              </>
            ) : comment ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                Regenerate
              </>
            ) : (
              <>
                <Bot className="h-3.5 w-3.5 mr-1.5" />
                Generate
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function AICommentsPage() {
  const { data: studentsWithSummary = [], isLoading } =
    useListStudentsWithSummary();
  const generateComment = useGenerateAIComment();
  const [generating, setGenerating] = useState<string | null>(null);

  const handleGenerate = async (studentId: bigint, name: string) => {
    const key = studentId.toString();
    setGenerating(key);
    try {
      await generateComment.mutateAsync(studentId);
      toast.success(`Generated comment for ${name}`);
    } catch {
      toast.error(`Failed to generate comment for ${name}`);
    } finally {
      setGenerating(null);
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6" data-ocid="ai_comments.page">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            AI Comments
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Generate AI-powered performance comments for students
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
          <Bot className="h-4 w-4 text-primary" />
          <span className="text-xs font-medium text-primary">AI Powered</span>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {["c1", "c2", "c3", "c4"].map((k) => (
              <div key={k} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-full" />
                </div>
                <Skeleton className="h-9 w-28" />
              </div>
            ))}
          </div>
        ) : studentsWithSummary.length === 0 ? (
          <div
            className="py-16 text-center"
            data-ocid="ai_comments.empty_state"
          >
            <Bot className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="font-display font-semibold text-foreground">
              No students found
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Add students first to generate AI comments.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {studentsWithSummary.map(({ student, latestGrade }, idx) => (
              <AICommentRow
                key={student.id.toString()}
                studentId={student.id}
                studentName={student.name}
                className={student.className}
                section={student.section}
                latestGrade={latestGrade}
                idx={idx}
                isGenerating={generating === student.id.toString()}
                onGenerate={() => handleGenerate(student.id, student.name)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
