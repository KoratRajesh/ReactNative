import { UGCProfile, UGCProfileRaw } from '../types';

const transformUgcProfile = (profile: UGCProfileRaw): UGCProfile => {
  return {
    badgeUrl: profile.badge_url,
    engagementMetrics: {
      rightSwipes: profile.engagement_metrics.right_swipes,
      usersReached: profile.engagement_metrics.users_reached,
    },
    handleName: profile.handle_name,
    liveMemes: profile.live_memes,
    permissions: {
      handleName: profile.permissions.handle_name,
      uploads: profile.permissions.uploads,
    },
    defaultPublishSections: profile.default_publish_sections,
    state: profile.state,
    type: profile.type,
  };
};

export default transformUgcProfile;
