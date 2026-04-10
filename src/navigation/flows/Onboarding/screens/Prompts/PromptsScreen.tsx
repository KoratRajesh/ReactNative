import { PrimaryButton, ScreenFrame, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import {
  useUserDetailsMutation,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
// import { Prompt } from '@types';
// import { useCallback, useMemo } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProfileProgressBar } from '../../components';
import { useProfileProgress } from '../../hooks';
// import { PickPrompt, SinglePrompt } from './components';
import styles from './styles';
import { type Props } from './types';
import BioWidget from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/components/Fields/BioWidget';

// const MAX_PROMPTS = 2;

const PromptsScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      firstImage: data.userMedia[0]?.photoUrl,
      prompts: data.bioPromptResponses,
      flowName: data.flowName,
      bio: data.userBio,
    }),
  });
  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );
  const { mutateAsync } = useUserDetailsMutation();
  // const totalPrompts = userDetails?.prompts.length ?? 0;
  const buttonLabel = userDetails?.bio ? 'Continue' : 'I’ll add later';
  /*const onPressEdit = (item: Prompt, index: number) => {
    navigation.navigate('AddPrompts', {
      promt: item.prompt,
      index: index,
      response: item.response,
      isOnboarding: true,
    });
  };

  const renderPrompts = userDetails?.prompts.map((prompt, index) => {
    return (
      <SinglePrompt
        key={prompt.prompt}
        prompt={prompt}
        onPressEdit={() => onPressEdit(prompt, index)}
      />
    );
  });

  const onPressPickPrompt = useCallback(
    (index: number) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingPrompts,
        eventName: 'Prompt Screen',
        properties: {
          action: 'add_prompt',
        },
      });
      navigation.navigate('AddPrompts', {
        promt: '',
        index: totalPrompts > 0 ? index : 0,
        response: '',
        isOnboarding: true,
      });
    },
    [navigation, totalPrompts]
  );

  const renderAddCards = useMemo(() => {
    if (totalPrompts >= MAX_PROMPTS) return null;
    return (
      <>
        {totalPrompts < 1 && (
          <Pressable onPress={() => onPressPickPrompt(0)}>
            <PickPrompt header="Add your 1st prompt" />
          </Pressable>
        )}
        {totalPrompts < 2 && (
          <Pressable onPress={() => onPressPickPrompt(1)}>
            <PickPrompt header="Add your 2nd prompt" />
          </Pressable>
        )}
      </>
    );
  }, [onPressPickPrompt, totalPrompts]);*/

  const { data: welcomeData } = useWelcomeApiQuery();
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      flowName: data.flowName,
    }),
  });

  const onSubmit = async () => {
    increaseProgress();
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingBio,
      eventName: `${buttonLabel} button`,
      properties: {
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        onboarding_mode: userData?.flowName,
      },
    });
    mutateAsync({
      isOnboarding: true,
      onboardingStatus: 'PROMPTS',
    });
    navigation.navigate('Schmoozer', {
      profilePic: userDetails?.firstImage ?? '',
    });
  };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.contentWrapper, wrapperStyle]}>
        <ProfileProgressBar
          flowName={userDetails?.flowName}
          stepName={'Prompts'}
        />
        <View style={styles.metaText}>
          <StyledText variant="h2">Add bio, get noticed!</StyledText>
          <StyledText
            style={{ color: colors.typography.typoSecondary }}
            variant="b2-m"
          >
            What’s it like to date you? Give your potential matches a reason to
            like you.
          </StyledText>
        </View>
        {/* {renderPrompts} */}
        {/* {renderAddCards} */}
        <BioWidget isOnboarding />
        <View
          style={[
            styles.buttonWrapper,
            { paddingBottom: bottom + dimensions[4] },
          ]}
        >
          <Show when={!!userDetails?.bio}>
            <StyledText style={styles.bottomText} variant="b2-m">
              You can always update these later!
            </StyledText>
          </Show>
          <PrimaryButton label={buttonLabel} onPress={onSubmit} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PromptsScreen;
