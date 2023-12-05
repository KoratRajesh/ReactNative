import { RefObject } from 'react';
import { FieldRef } from '../Fields';

export type RefMap = {
  Memes: RefObject<FieldRef>;
  Music: RefObject<FieldRef>;
  Photos: RefObject<FieldRef>;
  Prompt: RefObject<FieldRef>;
  School: RefObject<FieldRef>;
  Shows: RefObject<FieldRef>;
  Work: RefObject<FieldRef>;
};

export type Props = {
  routeToProfileVerification: () => void;
  navigateToEditArtistPreferences: () => void;
  navigateToWatchlistPreferences: () => void;
  routeToRejectedPose: () => void;
  openProfileCompleteModal?: boolean;
};

export type FieldData = {
  name: string;
  ref: RefObject<FieldRef>;
  yOffset?: number;
};
