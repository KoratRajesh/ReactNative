import {
  BackWithShaftIcon,
  BottomSheet,
  CenterModal,
  Chip,
  DeleteIcon,
  FeedbackIcon,
  LanguageIcon,
  LockIcon,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { styles } from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useCreateGenieChatRoomMutation,
  useFetchInitData,
  useGetGenieLanguage,
  useSetGenieLanguage,
} from '@hooks';
import { ConfirmationModal } from '@navigation/flows/Onboarding/components';
import { PIAccuracyFeedbackSheet } from '@navigation/flows/PostOnboarding/screens/MemePersonalityInsights/components';
import { clearSessionId } from '@hooks/genie/createSingleReadQuery';
import { useGenieEventParams } from '@hooks/genie';
import { AnalyticsManager, EventEnum } from '@managers';
import * as Haptics from 'expo-haptics';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import _Toast from 'react-native-toast-message';
import FastImage from '@d11/react-native-fast-image';
const GenieSettingsScreen = () => {
  const queryClient = useQueryClient();
  const { top, bottom } = useSafeAreaInsets();
  const { mutate: setGenieLanguageMutation } = useSetGenieLanguage();
  const confirmationModalRef = useRef(null);
  const [showToast, setShowToast] = useState(false);
  const params =
    useRoute<
      RouteProp<{
        params: { chatRoomId: string; getMessages: () => [unknown] };
      }>
    >().params || {};
  const navigation = useNavigation();
  const chatRoomId = params?.chatRoomId || '';
  const { getCommonProperties } = useGenieEventParams({
    chatRoomId,
    source: 'genie_settings_screen',
  });
  const createChatRoomMutation = useCreateGenieChatRoomMutation();
  const { data: frequentlySelectedLanguages = [] } = useFetchInitData({
    select: (data) => data.frequentlySelectedLanguages,
  });
  const piAccuracyFeedbackSheetRef = useRef(null);
  const { data: genieLanguageData } = useGetGenieLanguage();
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const onLanguageListChage = useCallback(
    (selectedLanguages: string[]) => {
      setSelectedLanguages(selectedLanguages);
      setGenieLanguageMutation({
        languages: selectedLanguages,
      });
      console.log('>>here', selectedLanguages);
      AnalyticsManager.logEvent({
        eventType: EventEnum.DATING_COACH_V2,
        eventName: 'Save Language',
        properties: {
          ...getCommonProperties(),
        },
      });
    },
    [getCommonProperties, setGenieLanguageMutation]
  );
  const onPressNo = useCallback(() => {
    confirmationModalRef.current?.dismiss();
  }, []);
  useEffect(() => {
    if (genieLanguageData?.languages?.length > 0) {
      setSelectedLanguages(genieLanguageData?.languages);
    }
  }, [genieLanguageData]);
  const onPressYes = useCallback(async () => {
    try {
      const result = await createChatRoomMutation.mutateAsync({
        matchChatRoomId: chatRoomId,
      });

      await clearSessionId(result.chatroom_id);
      confirmationModalRef.current?.dismiss();
      AnalyticsManager.logEvent({
        eventType: EventEnum.DATING_COACH_V2,
        eventName: 'Clear History - Yes',
      });
      setShowToast(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      queryClient.invalidateQueries({
        queryKey: QueryKeyGenerator.GenieChatMessages(result.chatroom_id),
      });
      setTimeout(() => {
        setShowToast(false);
        navigation.goBack();
      }, 4000);
    } catch (err) {
      console.log(err);
    }
  }, [chatRoomId, createChatRoomMutation, navigation, queryClient]);

  const onSubmitFeedback = useCallback(
    (feedback: string) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.DATING_COACH_V2,
        eventName: 'Submit feedback',
        properties: {
          feedback: feedback,
          ...getCommonProperties(),
        },
      });
      piAccuracyFeedbackSheetRef.current?.dismiss();
      _Toast.show({
        type: 'successToast',
        text1: 'Submitted!',
        text2: 'Thanks for your feedback',
      });
    },
    [getCommonProperties]
  );
  const messages = params?.getMessages?.() || [];
  return (
    <ScreenFrame>
      <View
        style={[
          styles.settingsContainer,
          { paddingTop: Math.max(dimensions[12], top), paddingBottom: bottom },
        ]}
      >
        <Header />
        <View style={styles.settingsInfoContainer}>
          <LockIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
          <StyledText style={styles.settingsInfoText} variant="b2-m">
            This AI chatroom is visible only to you
          </StyledText>
          {!!showToast && <Toast message="AI chat history cleared!" />}
        </View>
        <View style={styles.settingsMainContainer}>
          <FastImage
            resizeMode="contain"
            source={require('@images/chat-screen/dating-coach.webp')}
            style={{ height: 80, aspectRatio: 1, alignSelf: 'center' }}
          />
          {/* <AnimatedLottieView
            autoPlay
            // cacheComposition
            loop
            source={{ uri: LOTTIE_URI }}
            style={styles.settingsLottie}
          /> */}
          <View style={styles.settingsLanguageHeader}>
            <LanguageIcon />
            <StyledText
              style={styles.settingsLanguageHeaderText}
              variant="b1-m"
            >
              Which languages do you talk in?
            </StyledText>
          </View>
          <View style={styles.settingsLanguageChipsContainer}>
            {frequentlySelectedLanguages.map((language) => {
              const isSelected = selectedLanguages?.includes(language);
              return (
                <Chip
                  key={language}
                  isSelected={isSelected || false}
                  label={language}
                  onPress={() => {
                    if (
                      language?.toLowerCase() === 'english' &&
                      selectedLanguages?.findIndex(
                        (lang) => lang?.toLowerCase() === 'english'
                      ) !== -1
                    ) {
                      return;
                    }
                    if (
                      selectedLanguages?.length >= 2 &&
                      selectedLanguages?.findIndex(
                        (lang) =>
                          lang?.toLowerCase() === language?.toLowerCase()
                      ) === -1
                    ) {
                      return;
                    }
                    const newSelectedLanguages = selectedLanguages?.includes(
                      language
                    )
                      ? selectedLanguages.filter((lang) => lang != language)
                      : [...(selectedLanguages || []), language];
                    onLanguageListChage?.(newSelectedLanguages);
                  }}
                />
              );
            })}
          </View>
          {/* <View style={styles.settingsDivider} /> */}
          {/* {!!messages?.length && (
            <TouchableOpacity
              style={styles.settingsActionButton}
              onPress={() => {
                confirmationModalRef.current?.present();
                AnalyticsManager.logEvent({
                  eventType: EventEnum.DATING_COACH_V2,
                  eventName: 'Clear History',
                });
              }}
            >
              <DeleteIcon
                color={colors.primary.yaleBlue}
                size={dimensions[4]}
                strokeWidth={2}
              />
              <StyledText
                variant="b1-m"
                style={{
                  color: colors.primary.yaleBlue,
                  marginLeft: dimensions[2],
                }}
              >
                {`Clear ${userData?.firstName}'s AI chat history`}
              </StyledText>
            </TouchableOpacity>
          )} */}
          {!!messages?.length && <View style={styles.settingsDivider} />}
          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center' }}
            onPress={() => {
              piAccuracyFeedbackSheetRef.current?.present();
            }}
          >
            <FeedbackIcon
              color={colors.primary.yaleBlue}
              size={dimensions[4]}
            />
            <StyledText
              variant="b1-m"
              style={{
                color: colors.primary.yaleBlue,
                marginLeft: dimensions[2],
              }}
            >
              Give feedback
            </StyledText>
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1 }} />
        <View
          style={{
            marginHorizontal: dimensions[4],
            borderRadius: borderRadii.sm,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: dimensions[4],
            paddingVertical: dimensions[3],
            gap: dimensions[2],
            marginTop: dimensions[4],
            backgroundColor: colors.primary.blueShadesBlue_10,
            marginBottom: dimensions[6],
          }}
        >
          <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
            Schmooze AI may not be 100% accurate
          </StyledText>
        </View>
      </View>

      <BottomSheet ref={piAccuracyFeedbackSheetRef}>
        <PIAccuracyFeedbackSheet
          baseButtonLabel="Send feedback"
          isLoading={false}
          placeholder="Help us improve"
          showSubtitle={false}
          title="Share your feedback on schmooze AI"
          titleVariant={'h4'}
          onSubmit={onSubmitFeedback}
        />
      </BottomSheet>
      <CenterModal ref={confirmationModalRef}>
        <ConfirmationModal
          cancelText="No"
          confirmText="Yes"
          highlightWords={[]}
          subtitle="This cannot be undone"
          title={`Are you sure you want to clear the full AI chat history?`}
          icon={
            <DeleteIcon
              color={colors.semantics.typoRed}
              size={28}
              strokeWidth={2}
            />
          }
          iconWrapperStyle={{
            alignItems: 'center',
            backgroundColor: colors.semantics.cinnamonRedRed_2,
            borderRadius: borderRadii['full'],
            height: 60,
            justifyContent: 'center',
            width: 60,
          }}
          onCancel={onPressNo}
          onConfirm={onPressYes}
        />
      </CenterModal>
    </ScreenFrame>
  );
};
const Header = React.memo(() => {
  const navigation = useNavigation();
  const onBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);
  return (
    <View style={styles.header}>
      <TopNavIconButton
        icon={<BackWithShaftIcon size={dimensions[5]} />}
        size="md"
        hitSlop={{
          top: dimensions[2],
          bottom: dimensions[2],
          left: dimensions[2],
          right: dimensions[2],
        }}
        onPress={onBackPress}
      />
      <View>
        <OutlinedText shadowVariant="sm" variant="h2-pro">
          AI settings
        </OutlinedText>
      </View>
    </View>
  );
});
export default React.memo(GenieSettingsScreen);

const Toast = ({ message }: { message: string }) => {
  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        zIndex: 9999,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          backgroundColor: colors.typography.vampireBlack,
          paddingHorizontal: dimensions[2],
          paddingVertical: dimensions[1],
          borderRadius: borderRadii.xs,
        }}
      >
        <StyledText style={{ color: colors.common.white }} variant="b1-m">
          {message}
        </StyledText>
      </View>
    </View>
  );
};
