import {
  BottomSheet,
  BottomSheetRef,
  CenterModal,
  CenterModalRef,
  CrossIcon,
  Divider,
  FeedbackIcon,
  LanguageIcon,
  RefreshIcon,
  ScreenFrame,
  StyledText,
} from '@components';
import BackWithShaft from '@components/oasis/Icon/BackWithShaft';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  useMatchMakerPreferencesQuery,
  useOracleFeedbackMutation,
  useOracleResetInputMutation,
  useUpdateMatchMakerPreferencesMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { LanguageSelectorModal } from '@navigation/flows/Common/ScreenWrappers/VoiceInputWrapper/components';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { primitiveStorage } from '@storage';
import { MetaInfoStorageKeys } from '@storage/keys';
import { convertBase100ToHex } from '@utils';
import { memo, useCallback, useRef, useState } from 'react';
import {
  Pressable,
  Modal as RNModal,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { PostOnboardingFlowStackParamList } from '../../types';
import { PIAccuracyFeedbackSheet } from '../MemePersonalityInsights/components';

type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'MatchMakerSettings'
>;

const MatchMakerSettingsScreen = ({ navigation }: Props) => {
  const memories = [
    'Unwinds with a short restaurant visit or movie, often with parents',
    'Prefers company but small — "a little company", not big groups',
    "Takes time to reply texts, doesn't rush back",
    'Goes with gut in life, but observes carefully before investing in people',
    'Ideal first date: car ride, drinks, food, a walk',
  ]; //todo get it from api when available
  const { top } = useSafeAreaInsets();

  const { data: matchMakerPreferences } = useMatchMakerPreferencesQuery();
  const [selectedLanguage, setSelectedLanguage] = useState(
    matchMakerPreferences?.language ?? 'English'
  );
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const { mutate: updatePreferences, isPending: isSettingLanguage } =
    useUpdateMatchMakerPreferencesMutation({
      onSuccess: () => setLanguageModalVisible(false),
    });

  const { mutate: resetInputMutation } = useOracleResetInputMutation({
    onSuccess: () => {
      primitiveStorage.delete(MetaInfoStorageKeys.MatchMakerLastUsedCta);
      Toast.show({
        type: 'successToast',
        text1: "Riya's memory has been reset",
        text2: 'Start a new conversation to help Riya learn about you again',
      });
      navigation.goBack();
    },
    onError: () => {
      Toast.show({
        type: 'warningToast',
        text1: 'Something went wrong',
        text2: 'Please try again',
      });
    },
  });

  const eraseModalRef = useRef<CenterModalRef>(null);
  const [memoryToErase, setMemoryToErase] = useState<string | null>(null);

  const onPressEraseMemory = useCallback((memory: string) => {
    setMemoryToErase(memory);
    eraseModalRef.current?.present();
  }, []);

  const onConfirmErase = useCallback(() => {
    // TODO: call delete API when available
    eraseModalRef.current?.dismiss();
    setMemoryToErase(null);
  }, []);

  const onCancelErase = useCallback(() => {
    eraseModalRef.current?.dismiss();
    setMemoryToErase(null);
  }, []);

  const feedbackSheetRef = useRef<BottomSheetRef>(null);
  const { mutate: submitFeedback, isLoading: isFeedbackLoading } =
    useOracleFeedbackMutation({
      onSuccess: () => {
        feedbackSheetRef.current?.dismiss();
        Toast.show({
          type: 'successToast',
          text1: 'Feedback submitted!',
          text2: 'Thanks for helping us improve',
        });
      },
    });

  const onPressLanguage = useCallback(() => {
    setLanguageModalVisible(true);
  }, []);

  const onLanguageSave = useCallback(() => {
    updatePreferences({ language: selectedLanguage });
  }, [selectedLanguage, updatePreferences]);

  const onPressReset = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchMakerScreen,
      eventName: 'Reset CTA',
    });
    resetInputMutation();
  }, [resetInputMutation]);

  const onPressFeedback = useCallback(() => {
    feedbackSheetRef.current?.present();
  }, []);

  const onSubmitFeedback = useCallback(
    (feedback: string) => {
      if (isFeedbackLoading) return;
      feedbackSheetRef.current?.dismiss();
      submitFeedback({ payload: { feedback_text: feedback.trim() } });
    },
    [isFeedbackLoading, submitFeedback]
  );

  return (
    <ScreenFrame screenName="matchMakerSettings">
      <View
        style={{ backgroundColor: colors.primary.blueShadesBlue_0, flex: 1 }}
      >
        <View style={[styles.header, { paddingTop: top + dimensions[3] }]}>
          <Pressable
            hitSlop={12}
            style={styles.headerIcon}
            onPress={() => navigation.goBack()}
          >
            <BackWithShaft color={colors.common.white} size={16} />
          </Pressable>
          <StyledText style={styles.headerTitle} variant="b-ultra">
            Matchmaker settings
          </StyledText>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.memorySection}>
            <View style={styles.memorySectionHeader}>
              <FastImage
                source={require('@images/common/riya-beta.webp')}
                style={styles.avatar}
              />
              <StyledText style={styles.memorySectionTitle} variant="b1-m">
                Riya's memories
              </StyledText>
            </View>

            {memories.map((memory, index) => (
              <View
                key={index}
                style={{
                  padding: dimensions[3],
                  backgroundColor: colors.others.black40,
                  marginTop: dimensions[4],
                  borderRadius: borderRadii.sm,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: dimensions[2],
                  justifyContent: 'space-between',
                }}
              >
                <StyledText
                  key={memory + index.toString()}
                  style={{ color: colors.typography.tDisabled, flexShrink: 1 }}
                  variant="b2-m"
                >
                  {memory}
                </StyledText>
                <Pressable
                  hitSlop={8}
                  onPress={() => onPressEraseMemory(memory)}
                >
                  <CrossIcon
                    color={colors.typography.tDisabled}
                    size={dimensions[4]}
                  />
                </Pressable>
              </View>
            ))}

            <View style={styles.disclaimer}>
              <StyledText style={styles.disclaimerText} variant="c1-m">
                Schmooze AI may not be 100% accurate
              </StyledText>
            </View>
          </View>
          <View style={{ marginHorizontal: dimensions[5] }}>
            <Divider color={colors.primary.blueShadesBlue_1} opacity={0.3} />
          </View>
          <View style={styles.optionsSection}>
            <Pressable style={styles.optionRow} onPress={onPressLanguage}>
              <LanguageIcon color={colors.common.white} size={18} />
              <StyledText style={styles.optionText} variant="b1-m">
                Language
              </StyledText>
            </Pressable>

            <View style={styles.divider} />

            <Pressable style={styles.optionRow} onPress={onPressReset}>
              <RefreshIcon color={colors.common.white} />
              <StyledText style={styles.optionText} variant="b1-m">
                Reset Riya’s memory
              </StyledText>
            </Pressable>

            <View style={styles.divider} />

            <Pressable style={styles.optionRow} onPress={onPressFeedback}>
              <FeedbackIcon color={colors.common.white} size={18} />
              <StyledText style={styles.optionText} variant="b1-m">
                Give feedback
              </StyledText>
            </Pressable>
          </View>
        </ScrollView>

        <BottomSheet ref={feedbackSheetRef}>
          <PIAccuracyFeedbackSheet
            baseButtonLabel="Send feedback"
            isLoading={isFeedbackLoading}
            placeholder="Help us improve"
            showSubtitle={false}
            title="Share your feedback"
            titleVariant="h4"
            onSubmit={onSubmitFeedback}
          />
        </BottomSheet>

        <CenterModal
          ref={eraseModalRef}
          wrapperStyle={{
            backgroundColor: colors.primary.blueShadesBlue_0,
          }}
        >
          <View style={styles.eraseModal}>
            <StyledText style={styles.eraseTitle} variant="h3">
              {`Erase this from ${'Riya'}'s memory?`}
            </StyledText>
            <StyledText style={styles.eraseBody} variant="b2-m">
              {`This will affect how Riya picks profiles for you. You will need to restart the conversation to share similar details with Riya again.`}
            </StyledText>
            <View style={styles.eraseActions}>
              <Pressable style={styles.eraseKeepBtn} onPress={onCancelErase}>
                <StyledText style={styles.eraseKeepText} variant="b1-m">
                  Keep
                </StyledText>
              </Pressable>
              <Pressable style={styles.eraseRemoveBtn} onPress={onConfirmErase}>
                <StyledText style={styles.eraseRemoveText} variant="b1-m">
                  Yes, remove
                </StyledText>
              </Pressable>
            </View>
          </View>
        </CenterModal>

        <RNModal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={languageModalVisible}
        >
          <LanguageSelectorModal
            isSettingLanguage={isSettingLanguage}
            languages={['English', 'Hindi', 'Others']}
            selectedLanguage={selectedLanguage}
            onClose={() => setLanguageModalVisible(false)}
            onLanguageChange={setSelectedLanguage}
            onLanguageSave={onLanguageSave}
          />
        </RNModal>
      </View>
    </ScreenFrame>
  );
};

export default memo(MatchMakerSettingsScreen);

const styles = StyleSheet.create({
  avatar: {
    borderRadius: borderRadii.full,
    height: 28,
    width: 28,
  },
  avatarFallback: {
    backgroundColor: colors.primary.blueShadesBlue_1,
  },
  disclaimer: {
    alignItems: 'center',
    marginTop: dimensions[4],
  },
  disclaimerText: {
    borderRadius: dimensions[3],
    color: colors.typography.onyx,
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  divider: {
    backgroundColor: colors.primary.blueShadesBlue_1,
    height: 1,
    opacity: 0.3,
  },
  eraseActions: {
    flexDirection: 'row',
    gap: dimensions[4],
    marginTop: dimensions[5],
  },
  eraseBody: {
    color: colors.background.arcticBlue,
    marginTop: dimensions[3],
    textAlign: 'center',
  },
  eraseKeepBtn: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    flex: 1,
    paddingVertical: dimensions[2],
  },
  eraseKeepText: {
    color: colors.primary.yaleBlue,
  },
  eraseModal: {
    alignItems: 'center',
    padding: dimensions[2],
  },
  eraseRemoveBtn: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    flex: 1,
    paddingVertical: dimensions[2],
  },
  eraseRemoveText: {
    color: colors.semantics.cinnamonRed,
  },
  eraseTitle: {
    color: colors.common.white,
    textAlign: 'center',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[4],
  },
  headerIcon: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.common.white + convertBase100ToHex(20),
    borderRadius: borderRadii.full,
    borderWidth: 1,
    height: dimensions[8],
    justifyContent: 'center',
  },
  headerSpacer: {
    width: 16,
  },
  headerTitle: {
    color: colors.common.white,
    flex: 1,
    marginLeft: dimensions[4],
  },
  memorySection: {
    borderRadius: dimensions[4],
    marginHorizontal: dimensions[4],
    marginTop: dimensions[4],
    // paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[4],
  },
  memorySectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  memorySectionTitle: {
    color: colors.common.white,
  },
  optionRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingVertical: dimensions[4],
  },
  optionText: {
    color: colors.common.white,
  },
  optionsSection: {
    borderRadius: dimensions[4],
    marginHorizontal: dimensions[4],
    paddingHorizontal: dimensions[1],
  },
  scrollContent: {
    paddingBottom: dimensions[8],
  },
});
