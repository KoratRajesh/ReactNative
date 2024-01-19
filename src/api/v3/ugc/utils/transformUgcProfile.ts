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
    publishSourcesCard: {
      header: profile.publish_sources_card.header,
      title: profile.publish_sources_card.title,
      publishSourcesPref: profile.publish_sources_card.publish_sources_pref.map(
        (source) => ({
          ...source,
          iconUrl: source.icon_url ?? '',
          isSelected: source.is_selected ?? false,
        })
      ),
    },
    state: profile.state,
    type: profile.type,
  };
};

export default transformUgcProfile;
