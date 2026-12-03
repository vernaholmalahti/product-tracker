import type { Stage } from "@/domain/types";
import { colors } from "@/theme";

// One colour scale from early to finished (decision 3 Dec 2026, docs/BRANDING.md):
// grey (not started / stopped) → yellow (in progress) → light green (safety opinion) → green (allowed).
// Always shown together with a text label, never colour alone (colour-blind users).
const stageColors: Record<Stage, string> = {
  NOT_SUBMITTED: colors.neutral,
  APPLICATION_SUBMITTED: colors.amber,
  UNDER_ASSESSMENT: colors.amber,
  POSITIVE_SAFETY_OPINION: colors.zest,
  AUTHORISED: colors.sprout,
  ON_MARKET: colors.sprout,
  REJECTED: colors.neutral,
  WITHDRAWN: colors.neutral,
};

export function stageColor(stage: Stage): string {
  return stageColors[stage];
}
