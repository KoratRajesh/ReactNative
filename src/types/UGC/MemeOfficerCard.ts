import { UGCProfile } from '@api/v3/ugc/types';

export interface MemeOfficerCard {
  ugcUser: UgcUser;
}

export interface MemeOfficerCardRaw {
  ugc_user: UgcUserRaw;
}

export type UgcUser = UGCProfile;

interface UgcUserRaw {
  badge_url: string;
  type: 'UGC_FEATURED_CREATOR' | 'UGC_NORMAL_CREATOR';
  handle_name: string;
  state: string;
  total_memes: number;
  engagement_metrics: EngagementMetricsRaw;
  permissions: PermissionsRaw;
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
