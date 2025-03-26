import { UGCProfile, UGCProfileRaw } from '../types';

const transformUgcProfile = (profile: UGCProfileRaw): UGCProfile => {
  return {
    badgeUrl: profile.badge_url ?? '',
    engagementMetrics: {
      rightSwipes: profile.engagement_metrics.right_swipes ?? '',
      usersReached: profile.engagement_metrics.users_reached ?? '',
    },
    handleName: profile.handle_name ?? '',
    liveMemes: profile.live_memes ?? 0,
    permissions: {
      handleName: profile.permissions.handle_name ?? false,
      uploads: profile.permissions.uploads ?? false,
    },
    defaultPublishSections: profile.default_publish_sections ?? [],
    state: profile.state ?? '',
    type: profile.type ?? 'UGC_NORMAL_CREATOR',
    bio: profile?.bio ?? '',
    linkedPlatformHandleName: profile?.linked_platform_handle_name ?? '',
    linkedPlatformId: profile?.linked_platform_id ?? 0,
    profilePhoto: profile?.profile_photo ?? '',
    totalMemes: profile?.total_memes ?? 0,
  };
};

export default transformUgcProfile;
