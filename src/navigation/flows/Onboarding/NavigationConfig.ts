import { FlowName } from '@api/v1/auth/types';

export const config = {
  DatingIntention: {
    [FlowName.DEFAULT]: {
      screen: 'VoiceInput',
    },
    [FlowName.EXPLORE_MODE]: {
      screen: 'OnboardingLocation',
    },
    [FlowName.LOW_EFFORT]: {
      screen: 'VoiceInput',
    },
  },
  MemeLanguage: {
    [FlowName.DEFAULT]: {
      screen: 'OnboardingLocation',
    },
    [FlowName.EXPLORE_MODE]: {
      screen: 'OnboardingLocation',
    },
    [FlowName.LOW_EFFORT]: {
      screen: 'OnboardingLocation',
    },
  },
  PhotoUpload: {
    [FlowName.DEFAULT]: {
      screen: 'Prompts',
    },
    [FlowName.EXPLORE_MODE]: {
      screen: 'MatchPreferences',
    },
    [FlowName.LOW_EFFORT]: {
      screen: 'MemeVibe',
      getParams: (userData) => {
        return {
          profilePic: userData?.profilePhotoUrl,
        };
      },
    },
  },
  Profession: {
    [FlowName.DEFAULT]: {
      screen: 'WatchlistPreferences',
    },
    [FlowName.EXPLORE_MODE]: {
      screen: 'PhotoUpload',
      getParams: (userData) => {
        return {
          incognitoStatus: !!userData?.incognitoStatus,
          showPicker: false,
        };
      },
    },
    [FlowName.LOW_EFFORT]: {
      screen: 'PhotoUpload',
      getParams: (userData) => {
        return {
          incognitoStatus: !!userData?.incognitoStatus,
          showPicker: false,
        };
      },
    },
  },
};
