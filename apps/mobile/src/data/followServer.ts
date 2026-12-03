import type { FollowServer } from "@/domain/myList";
import { followProduct, getFollows, unfollowProduct } from "./api/client";
import { getDeviceId } from "./deviceId";

// The server's follow list for this device (FollowServer in domain/myList.ts).
export const followServer: FollowServer = {
  async followedSlugs() {
    const follows = await getFollows(await getDeviceId());
    return follows.filter((follow) => follow.marketCode === null).map((follow) => follow.productSlug);
  },
  async follow(slug) {
    await followProduct(await getDeviceId(), slug);
  },
  async unfollow(slug) {
    await unfollowProduct(await getDeviceId(), slug);
  },
};
