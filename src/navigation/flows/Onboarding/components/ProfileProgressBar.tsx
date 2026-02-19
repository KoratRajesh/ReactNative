import { ProgressBar } from '@components';
import { colors } from '@foundation';
import { FlowName } from '@api/v1/auth/types';
import { Props } from './types';

import { OnboardingFlowStackParamList } from '../types';

type OnboardingStepName = keyof OnboardingFlowStackParamList;

// onboarding flow steps : to understand the sequence of screens in each flow.
// to update the progress bar steps or order, modify the arrays below.
const ONBOARDING_FLOW_STEPS: Record<FlowName, OnboardingStepName[]> = {
  [FlowName.EXPLORE_MODE]: [
    'NameGenderForm',
    'AgeForm',
    'NotificationPermission',
    'MatchPreferences',
  ],
  [FlowName.LOW_EFFORT]: [
    'NameGenderForm',
    'AgeForm',
    'MatchPreferences',
    'DatingIntention',
    'NotificationPermission',
    'Profession',
    'PhotoUpload',
    'MemeVibe',
    'MemeLanguage',
  ],
  [FlowName.DEFAULT]: [
    'NameGenderFormNonAd',
    'GenderForm',
    'AgeFormNonAd',
    'MatchPreferences',
    'DatingIntention',
    'NotificationPermission',
    'Profession',
    'WatchlistPreferences',
    'ArtistPreferences',
    'PhotoUpload',
    'Prompts',
    'MemeVibe',
    'MemeLanguage',
  ],
};

const TOTAL_STEPS: Record<FlowName, number> = {
  [FlowName.DEFAULT]: ONBOARDING_FLOW_STEPS[FlowName.DEFAULT].length,
  [FlowName.LOW_EFFORT]: ONBOARDING_FLOW_STEPS[FlowName.LOW_EFFORT].length,
  [FlowName.EXPLORE_MODE]: ONBOARDING_FLOW_STEPS[FlowName.EXPLORE_MODE].length,
};

const ProfileProgressBar = ({
  progress,
  flowName = FlowName.DEFAULT,
  stepName,
}: Props) => {
  const totalSteps = TOTAL_STEPS[flowName];
  const getProgress = () => {
    if (progress !== undefined) return progress;
    if (stepName) {
      const stepIndex = ONBOARDING_FLOW_STEPS[flowName].indexOf(stepName);
      if (stepIndex !== -1) {
        return stepIndex + 1;
      }
    }
    return 0;
  };
  const currentStep = getProgress();

  return (
    <ProgressBar
      backgroundColor={colors.divider.dividerBlueDiv}
      borderColor={colors.common.transparent}
      color={colors.primary.yaleBlue}
      progress={(currentStep * 100) / totalSteps}
      variant="md"
    />
  );
};

export default ProfileProgressBar;
