import { getPasswordStrength } from "@/lib/validation";

export function PasswordStrengthMeter({ password }: { password: string }) {
  const { score, label } = getPasswordStrength(password);

  return (
    <div className="mt-2" aria-live="polite">
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((bar) => {
          const active = score >= bar;
          const color =
            score >= 3 ? "bg-verified" : score === 2 ? "bg-ink" : "bg-fresh";
          return (
            <div
              key={bar}
              className={`h-1 rounded-full transition-colors duration-150 ${
                active ? color : "bg-line"
              }`}
            />
          );
        })}
      </div>
      <p className="mt-1 font-mono text-[11px] text-muted">
        Strength: <span className={score >= 3 ? "text-verified" : "text-ink"}>{label}</span> (min. 10 characters)
      </p>
    </div>
  );
}
