import { useState } from "react";
import { Input } from "@/components/ui/input";
import { usernameProblem } from "@/lib/username";

interface UsernameFieldProps { id: string; value: string; onChange: (value: string) => void }

export const UsernameField = ({ id, value, onChange }: UsernameFieldProps) => {
  const [touched, setTouched] = useState(false);
  const problem = value && (touched || value.length > 1) ? usernameProblem(value) : null;
  return (
    <div>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true">@</span>
        <Input
          id={id}
          className="pl-8"
          maxLength={24}
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="yourname"
          required
          value={value}
          aria-invalid={!!problem}
          aria-describedby={`${id}-help`}
          onBlur={() => setTouched(true)}
          onChange={(event) => onChange(event.target.value.replace(/^@+/, "").toLowerCase())}
        />
      </div>
      <p id={`${id}-help`} aria-live="polite" className={`mt-2 text-xs ${problem ? "text-destructive" : "text-muted-foreground"}`}>
        {problem ?? "2–24 letters, numbers, underscores or periods."}
      </p>
    </div>
  );
};
