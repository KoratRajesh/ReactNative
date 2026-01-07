import { FlowName } from '@api/v1/auth/types';

export const config = {
  DatingIntention: {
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
  MemeLanguage: {
    [FlowName.DEFAULT]: {
      screen: 'Permissions',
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
      screen: 'MatchPreferences',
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
