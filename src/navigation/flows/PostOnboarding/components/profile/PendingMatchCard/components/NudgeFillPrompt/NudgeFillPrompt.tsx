import { Pressable, View, ViewStyle } from 'react-native';
import { colors, dimensions } from '@foundation';
import {
  BottomSheet,
  BottomSheetRef,
  HighlightedText,
  PlusIcon,
  TopNavIconButton,
} from '@components';
import type { Props } from './types';
import styles from './styles';
import AddPromptSheetContent from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/components/Fields/Prompts/components/AddPromptSheetContent';
import { useMemo, useRef } from 'react';
import {
  useAiProfileFeatureStatus,
  useAiProfileVisibilityBits,
  useUserDetailsQuery,
} from '@hooks';
import { BioPromtType } from '@navigation/flows/Onboarding/screens/AddPrompts/types';
import { MatchSuggestionScreenNavigationProp } from '@navigation/flows/PostOnboarding/screens/MatchRec/types';
import { useNavigation } from '@react-navigation/native';
import { AnalyticsManager, EventEnum } from '@managers';

const NudgeFillPrompt = ({
  borderRadius,
  variant,
  matchUserPic,
  nudgeMessage,
  nudgeHighlightedWords,
}: Props) => {
  const navigation = useNavigation<MatchSuggestionScreenNavigationProp>();

  const addPromptSheetRef = useRef<BottomSheetRef>(null);

  const { data: prompts = [] } = useUserDetailsQuery({
    select: (data) => data.bioPromptResponses,
  });

  const isBioAdded = useMemo(() => {
    const promptsMap = prompts?.map((prompt) => prompt.prompt) ?? [];
    return promptsMap.includes('Bio');
  }, [prompts]);
  const {
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
  } = useAiProfileVisibilityBits();
  const onPressNudge = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfileInterventionPrompt,
      eventName: 'Update Profile Nudge Clicked',
      properties: {
        action: 'plus_button',
        type: 'u1_match_rec_prompt',
        is_ai_tag_visible: true,
        is_ai_for_profile_visible: isAiForProfileVisible,
        is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
        is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
      },
    });
    addPromptSheetRef.current?.present();
  };

  const wrapeprStyles: ViewStyle = {
    backgroundColor: colors.typography.vampireBlack,
    borderBottomLeftRadius: borderRadius,
    borderBottomRightRadius: borderRadius,
  };
  const topNotchBGStyles: ViewStyle = {
    backgroundColor:
      variant === 'blue'
        ? colors.background.arcticBlue
        : colors.background.tidalGreen,
    borderBottomLeftRadius: borderRadius,
    borderBottomRightRadius: borderRadius,
  };

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      poseChallengeLog: data.poseChallengeLog,
      verificationState: data.verificationState,
    }),
  });
  const { isAiProfileLifetime } = useAiProfileFeatureStatus();
  const selectPromtTypeCloseSheet = (type: BioPromtType) => {
    addPromptSheetRef.current?.dismiss();
    AnalyticsManager.logEvent({
      eventType: EventEnum.PromptBottomSheet,
      eventName: 'Option Selected',
      properties: {
        option: type,
        from: 'u1_match_rec',
        is_ai_for_profile_purchased: isAiProfileLifetime,
        is_profile_verified: userData?.verificationState === 'VERIFIED',
        is_ai_for_profile_visible: isAiForProfileVisible,
        is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
        is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
        //"option : Write with AI
      },
    });
    setTimeout(() => {
      navigation.navigate('UserProfile', {
        screen: 'AddPrompts',
        params: {
          type: type,
          promt: type === BioPromtType.AddBio ? 'Bio' : '',
          index: prompts.length > 0 ? 1 : 0,
          response: '',
          matchUserPic: matchUserPic,
          showToast: true,
        },
      });
    }, 250);
  };

  return (
    <>
      <View style={styles.topNotchWrapper}>
        <View style={[styles.topNotchView, topNotchBGStyles]} />
      </View>
      <View style={[styles.wrapper, wrapeprStyles]}>
        <Pressable style={styles.complimentView} onPress={onPressNudge}>
          <TopNavIconButton
            withBackground
            size="sm"
            icon={
              <PlusIcon color={colors.primary.yaleBlue} size={dimensions[3]} />
            }
            onPress={onPressNudge}
          />
          <HighlightedText
            color={colors.background.tidalGreen}
            colorVariant="b2-m"
            coloredWords={nudgeHighlightedWords}
            normalColor={colors.background.white}
            style={styles.complimentText}
            text={nudgeMessage}
            variant="b2-m"
          />
        </Pressable>
      </View>
      <BottomSheet ref={addPromptSheetRef}>
        <AddPromptSheetContent
          showAddBio={isBioAdded}
          showAiMode={isAiProfileLifetime}
          onSelect={selectPromtTypeCloseSheet}
        />
      </BottomSheet>
    </>
  );
};

export default NudgeFillPrompt;
