import { PrimaryButton, ScreenFrame, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { ProfessionCard, ProfessionInput } from './components';
import { Props, RenderProfessions } from './types';

import { FlowName } from '@api/v1/auth/types';
import { useUserDetailsQuery, useWelcomeApiQuery } from '@hooks';
import { ProfileProgressBar } from '@navigation/flows/Onboarding/components';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { styles } from './styles';

const renderProfessions: RenderProfessions = [
  { id: 1, name: 'Studying' },
  { id: 2, name: 'Working' },
];

const ProfessionWrapper = ({
  selectedProfession,
  name,
  isLoading,
  isPaused,
  nameSetter,
  onSubmit,
  setSelectedProfession,
}: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const isNameEmpty = !name.school && !name.work;
  const buttonLabel = isNameEmpty ? 'Skip' : 'Continue';
  const { data: welcomeData } = useWelcomeApiQuery();
  const { data: userData } = useUserDetailsQuery();
  const renderedProfessions = renderProfessions.map((profession) => {
    const isSelected = selectedProfession === profession.name;
    const selectProfession = () => {
      setSelectedProfession(profession.name);

      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingOccupation,
        eventName: 'Selected',
        properties: {
          profession: profession.name,
          source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
          onboarding_mode: userData?.flowName,
        },
      });
    };
    return (
      <ProfessionCard
        key={profession.id}
        isSelected={isSelected}
        profession={profession.name}
        onChange={selectProfession}
      />
    );
  });
  const isAdUser =
    userData?.flowName === FlowName.EXPLORE_MODE ||
    userData?.flowName === FlowName.LOW_EFFORT;
  const getTitle = () => {
    if (isAdUser) {
      return (
        <StyledText variant="h3">What are you doing currently?</StyledText>
      );
    }
    return (
      <StyledText variant="h3">📖 What are you doing currently?</StyledText>
    );
  };
  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.contentWrapper, contentWrapperStyle]}>
        <ProfileProgressBar
          flowName={userData?.flowName}
          stepName={'Profession'}
        />
        <View style={styles.metaText}>
          <StyledText variant="h3">{getTitle()}</StyledText>
          <StyledText
            style={{ color: colors.typography.typoSecondary }}
            variant="b2-m"
          >
            Help potential matches know more about you
          </StyledText>
        </View>
        <View style={styles.professionWrapper}>{renderedProfessions}</View>
        <ProfessionInput
          name={selectedProfession == 'Studying' ? name.school : name.work}
          selectedProfession={selectedProfession}
          setName={nameSetter}
        />
        <Show when={!isAdUser ? Boolean(selectedProfession) : true}>
          <View
            style={[
              styles.buttonWrapper,
              { paddingBottom: bottom + dimensions[4] },
            ]}
          >
            <PrimaryButton
              isDisabled={isLoading}
              isLoading={!isPaused && isLoading}
              label={buttonLabel}
              onPress={onSubmit}
            />
          </View>
        </Show>
      </View>
    </ScreenFrame>
  );
};

export default ProfessionWrapper;
