import { MemeOfficerCard, MemeOfficerCardRaw } from '@types';

const transformMemeOfficerData = (rawData: MemeOfficerCardRaw) => {
  const { ugc_user } = rawData;
  const transformedData: MemeOfficerCard = {
    ugcUser: {
      engagementMetrics: {
        rightSwipes: ugc_user.engagement_metrics.right_swipes,
        usersReached: ugc_user.engagement_metrics.users_reached,
      },
      handleName: ugc_user.handle_name,
      permissions: {
        handleName: ugc_user.permissions.handle_name,
        uploads: ugc_user.permissions.uploads,
      },
      state: ugc_user.state,
      totalMemes: ugc_user.total_memes,
      type: ugc_user.type,
      badgeUrl: ugc_user.badge_url,
    },
  };
  return transformedData;
};

export default transformMemeOfficerData;
