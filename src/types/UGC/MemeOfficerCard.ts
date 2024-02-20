import { UGCProfile, UGCProfileRaw } from '@api/v3/ugc/types';

export interface MemeOfficerCard {
  ugcUser: UgcUser;
}

export interface MemeOfficerCardRaw {
  ugc_user: UgcUserRaw;
}

export type UgcUser = UGCProfile;

type UgcUserRaw = UGCProfileRaw;
