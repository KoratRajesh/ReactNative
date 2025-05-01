import { UgcFcLeaderboard, UgcFcLeaderboardRaw } from '../types';

const transformUgcLeaderboard = (
  rawData: UgcFcLeaderboardRaw
): UgcFcLeaderboard => {
  return {
    ugcStats: {
      userId: rawData.ugc_stats.user_id,
      score: rawData.ugc_stats.score,
      totalUploads: rawData.ugc_stats.total_uploads,
      shares: rawData.ugc_stats.shares,
      bookmarks: rawData.ugc_stats.bookmarks,
      usersReached: rawData.ugc_stats.users_reached,
      rank: rawData.ugc_stats.rank,
      profileImage: rawData.ugc_stats.profile_image,
      name: rawData.ugc_stats.name,
      currentMonthTitle: rawData.ugc_stats.current_month_title,
      lastMonthTitle: rawData.ugc_stats.last_month_title,
      rankMessage: rawData.ugc_stats.rank_message,
      leaderboardIcon: rawData.ugc_stats.leaderboard_icon,
    },
    leaderboardTop10Fc: rawData.leaderboard_top_10_fc.map((user) => ({
      userId: user.user_id,
      score: user.score,
      totalUploads: user.total_uploads,
      shares: user.shares,
      bookmarks: user.bookmarks,
      usersReached: user.users_reached,
      rank: user.rank,
      profilePhoto: user.profile_photo,
      name: user.name,
    })),
    leaderboardLastMonthTop3Fc: rawData.leaderboard_last_month_top_3_fc.map(
      (user) => ({
        userId: user.user_id,
        score: user.score,
        totalUploads: user.total_uploads,
        shares: user.shares,
        bookmarks: user.bookmarks,
        usersReached: user.users_reached,
        rank: user.rank,
        profilePhoto: user.profile_photo,
        name: user.name,
      })
    ),
    top3Cards: rawData.top_3_cards.map((card) => ({
      rank: card.rank,
      numberUrl: card.number_url,
      badgeBgUrl: card.badge_bg_url,
      bsUrl: card.bs_url,
      heading: card.heading,
      para1: card.para1,
      banner: card.banner,
      highlightColor: card.highlight_color,
    })),
  };
};

export default transformUgcLeaderboard;
