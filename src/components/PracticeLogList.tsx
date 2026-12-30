import { Button } from "@/components/ui/button";
import { usePracticeLogs } from "@/hooks/use-activity";

export const PracticeLogList = ({ empty }: { empty: string }) => {
  const logs = usePracticeLogs();
  return (
    <div className="space-y-3">
      {logs.isPending && <p role="status" className="py-12 text-center text-sm text-muted-foreground">Loading practice…</p>}
      {logs.isError && <div className="py-12 text-center"><p role="alert" className="mb-3 text-sm text-muted-foreground">Couldn't load practice.</p><Button variant="outline" size="sm" onClick={() => void logs.refetch()}>Try again</Button></div>}
      {logs.isSuccess && logs.data.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">{empty}</p>}
      {logs.data?.map(log => (
        <div key={log.id} className="rounded-lg border border-border p-4">
          <h3 className="break-words font-semibold">{log.piece}</h3>
          <p className="text-sm text-muted-foreground">{new Date(log.created_at).toLocaleDateString()} · {log.minutes} {log.minutes === 1 ? "minute" : "minutes"}</p>
          {log.notes && <p className="mt-2 whitespace-pre-wrap break-words text-sm">{log.notes}</p>}
        </div>
      ))}
    </div>
  );
};
