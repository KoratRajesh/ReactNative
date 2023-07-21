export interface MemeOfficerCard {
  ugcUser: UgcUser;
}

export interface MemeOfficerCardRaw {
  ugc_user: UgcUserRaw;
}

export interface UgcUser {
  type: 'UGC_FEATURED_CREATOR' | 'UGC_NORMAL_CREATOR';
  handleName: string;
  badgeUrl: string;
  state: string;
  totalMemes: number;
  engagementMetrics: EngagementMetrics;
  permissions: Permissions;
}

interface UgcUserRaw {
  badge_url: string;
  type: 'UGC_FEATURED_CREATOR' | 'UGC_NORMAL_CREATOR';
  handle_name: string;
  state: string;
  total_memes: number;
  engagement_metrics: EngagementMetricsRaw;
  permissions: PermissionsRaw;
}

interface EngagementMetrics {
  rightSwipes: string;
  usersReached: string;
}

interface Permissions {
  uploads: Uploads;
  handleName: boolean;
}

interface EngagementMetricsRaw {
  right_swipes: string;
  users_reached: string;
}

interface PermissionsRaw {
  uploads: Uploads;
  handle_name: boolean;
}

interface Uploads {
  image: boolean;
  video: boolean;
}
