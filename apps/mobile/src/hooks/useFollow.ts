import { useCallback, useState } from "react";
import type { ProductStages } from "@/follows/followRecords";
import { useFollows } from "@/follows/FollowsProvider";

// Follow state for one product, for a Follow button: whether it's followed, and a toggle.
// The list itself lives in FollowsProvider (shared by all screens); this hook only adds
// the button's own "busy" spinner and error message.
export function useFollow(product: ProductStages) {
  const { ready, isFollowing, follow, unfollow } = useFollows();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const following = isFollowing(product.slug);

  const toggle = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      if (following) await unfollow(product.slug);
      else await follow(product);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }, [following, follow, unfollow, product]);

  return { following, busy: !ready || saving, error, toggle };
}
