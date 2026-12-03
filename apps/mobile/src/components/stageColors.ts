import type { Stage } from "@/domain/types";
import { colors } from "@/theme";

// Ring colours from docs/BRANDING.md. Always shown together with a text label,
// never colour alone (colour-blind users).
const stageColors: Record<Stage, string> = {
  NOT_SUBMITTED: colors.neutral,
  APPLICATION_SUBMITTED: colors.sprout,
  UNDER_ASSESSMENT: colors.zest,
  POSITIVE_SAFETY_OPINION: colors.amber,
  AUTHORISED: colors.amber,
  ON_MARKET: colors.ripe,
  REJECTED: colors.neutral,
  WITHDRAWN: colors.neutral,
};

export function stageColor(stage: Stage): string {
  return stageColors[stage];
}
