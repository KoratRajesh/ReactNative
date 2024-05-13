import {
  ArrowIcon,
  BackWithShaftIcon,
  BaseButton,
  DeleteIcon,
  LoadingModal,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Props } from './types';
import { TextArea } from '../../Components';
import { useEffect, useRef, useState } from 'react';
import FastImage from 'react-native-fast-image';
import { Bubble } from '../../../ChatMessages/components';
import {
  useAuth,
  useDeleteAccountMutation,
  useFetchAvailableItems,
  useFetchInitData,
  useSessionDetailMutation,
} from '@hooks';
import { showDeleteAlert } from '../utils';
import { PurchaseInfoModal } from '@navigation/flows/Common';
import { AnalyticsManager, EventEnum } from '@managers';
import { useIsFocused } from '@react-navigation/native';
import { logTimeOnMixpanel } from '@navigation/helpers';
import { useRealm } from '@realm/react';

const FeedbackScreen = ({ navigation, route }: Props) => {
  const timeRef = useRef<number>(new Date().getTime());
  const { top, bottom } = useSafeAreaInsets();
  const { data } = useFetchInitData();
  const { type, reason } = route.params;
  const { data: availableItems } = useFetchAvailableItems();
  const purchasedAnyItems =
    availableItems?.hasPremium ||
    (availableItems?.itemsAvailable.compliment ?? 0) > 0 ||
    (availableItems?.itemsAvailable.superlike ?? 0) > 0 ||
    (availableItems?.itemsAvailable.twoXMemes ?? 0) > 0;
  const [feedback, setFeedback] = useState<string>('');
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [submittedFeedback, setSubmittedFeedback] = useState(false);

  const [isDeleting, setIsDeleting] = useState(false);
  const isFocused = useIsFocused();

  const { mutateAsync } = useDeleteAccountMutation({});

  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
    paddingHorizontal: dimensions[5],
    flex: 1,
  };
  const { mutate } = useSessionDetailMutation({});
  let descText = '';

  switch (type) {
    case 'BUGS':
      descText =
        'Please share details about what went wrong, it will help us improve the product for everyone.';
      break;
    case 'MATCHES':
      descText =
        'Please share any details that can help us understand what you didn’t like about the matches you were shown.';
      break;
    case 'MEMES':
      descText =
        'We’re always working to give you the best meme experience. Let us know what we can do better for you!';
      break;
    case 'OTHERS':
      descText =
        'Please share any details that can help us understand your experience better.';
  }

  const onPressTooltip = () => {
    if (type === 'MEMES') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.DeleteAccountPopUp,
        eventName: 'Update Meme Vibe CTA',
      });
      navigation.reset({
        index: 0,
        routes: [
          {
            name: 'Home',
          },
          {
            name: 'MemePreferences',
            params: {},
          },
        ],
      });
    } else if (type === 'BUGS') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.DeleteAccountPopUp,
        eventName: 'Schmooze Customer Support CTA',
      });
      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });
      setTimeout(() => {
        navigation.navigate('ChatMessages', {
          screen: 'CSChatMessagesList',
        });
      }, 1000);
    }
  };

  const realm = useRealm();
  const deleteAccountFromServer = useAuth((auth) => auth.deleteAccount);
  const onPressDelete = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.DeleteAccountPopUp,
      eventName: 'Delete Account CTA',
      properties: {
        reason_of_deletion: reason,
      },
    });
    if (purchasedAnyItems) {
      setShowPurchaseModal(true);
    } else {
      openDeleteModal();
    }
  };

  const openDeleteModal = () => {
    showDeleteAlert({
      onCancel: () => {
        console.log('canceled');
      },
      onDelete: async () => {
        setIsDeleting(true);
        await logTimeOnMixpanel({
          lastScreen: 'Feedback',
          timeOfLastScreenEnter: timeRef.current,
          mutate,
          sendEventToBackend:
            data?.sendSessionTimeTrackingEventToBackend ?? true,
          sendEventToMixpanel:
            data?.sendSessionTimeTrackingEventToMixpanel ?? true,
        });
        await deleteAccountFromServer(reason, realm, feedback);
        setIsDeleting(false);
      },
    });
  };
  useEffect(() => {
    timeRef.current = new Date().getTime();
  }, []);
  return (
    <ScreenFrame>
      <View style={wrapperStyle}>
        <View style={styles.header}>
          <TopNavIconButton
            colorScheme="white"
            size="md"
            icon={
              <BackWithShaftIcon
                color={colors.steelBlue}
                size={dimensions[4]}
              />
            }
            onPress={() => {
              navigation.goBack();
            }}
          />
        </View>
        <Show
          when={!submittedFeedback}
          fallback={
            <View
              style={{
                gap: dimensions[6],
                backgroundColor: colors.white,
                width: '100%',
                padding: 16,
                marginTop: 12,
                alignItems: 'center',
                borderRadius: 12,
              }}
            >
              <FastImage
                source={require('@images/delete-screen/feedback-submitted.webp')}
                style={{
                  height: 92,
                  width: 92,
                }}
              />
              <StyledText
                variant="h3"
                style={{
                  color: colors.vampireBlack,
                  textAlign: 'center',
                }}
              >
                Feedback received
              </StyledText>
              <StyledText
                style={{
                  textAlign: 'center',
                }}
              >
                Thank you for sharing details. We will work to address this soon
                and give you a better experience in a few days!
              </StyledText>
              <Show when={type === 'MATCHES'}>
                <View
                  style={{
                    width: '100%',
                    height: 1.2,
                    backgroundColor: colors.dividerBlue,
                  }}
                />
              </Show>
              <Show when={type === 'MATCHES'}>
                <InfoContainer type={type} onPress={onPressTooltip} />
              </Show>
            </View>
          }
        >
          <View style={styles.wrapper}>
            <View
              style={{
                gap: dimensions[3],
                backgroundColor: colors.white,
                width: '100%',
                paddingHorizontal: 16,
                paddingVertical: 20,
                borderRadius: 20,
              }}
            >
              <StyledText
                variant="h3"
                style={{
                  textAlign: 'center',
                }}
              >
                {type === 'BUGS' ? 'Report Bugs' : `Help us improve?`}
              </StyledText>
              <StyledText
                style={{
                  textAlign: 'center',
                  marginBottom: 12,
                }}
              >
                {descText}
              </StyledText>
              <TextArea
                isSingleLine
                autoFocus={type === 'OTHERS'}
                blurOnSubmit={false}
                isTextEmpty={feedback?.length === 0 ?? true}
                placeholder="Write your feedback"
                placeholderTextColor={colors.mediumGray}
                showButton={type !== 'OTHERS'}
                onChangeText={setFeedback}
                onPress={async () => {
                  if (!feedback || feedback.trim().length === 0) {
                    return;
                  }
                  mutateAsync({
                    event: 'DELETE_FEEDBACK',
                    reason: reason,
                    reasonMoreText: feedback,
                  });
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.DeleteFollowUpScreen,
                    eventName: 'Feedback Given',
                    properties: {
                      reason_of_deletion: reason,
                    },
                  });
                  setSubmittedFeedback(true);
                }}
              />
              <Show when={type === 'OTHERS'}>
                <View style={{ marginTop: 12 }}>
                  <BaseButton
                    isDisabled={feedback.length === 0}
                    label="Delete my account"
                    variant="white"
                    icon={
                      <DeleteIcon
                        color={colors.dGray}
                        fillColor={colors.transparent}
                        strokeWidth={2.4}
                      />
                    }
                    onPress={onPressDelete}
                  />
                </View>
              </Show>
              <Show when={type !== 'OTHERS'}>
                <View
                  style={{
                    height: 1.2,
                    marginBottom: 12,
                    marginTop: 12,
                    backgroundColor: colors.dividerBlue,
                  }}
                />
              </Show>
              <Show when={type !== 'OTHERS'}>
                <InfoContainer type={type} onPress={onPressTooltip} />
              </Show>
            </View>
          </View>
        </Show>

        <View
          style={{
            flex: 1,
          }}
        />
        <Show when={type !== 'OTHERS'}>
          <BaseButton
            label="Delete my account"
            icon={
              <DeleteIcon
                color={colors.white}
                fillColor={colors.transparent}
                strokeWidth={2.4}
              />
            }
            onPress={onPressDelete}
          />
        </Show>
      </View>

      <Modal transparent animationType="fade" visible={showPurchaseModal}>
        <PurchaseInfoModal
          type={'Feedback'}
          onDismiss={() => {
            setShowPurchaseModal(false);
          }}
          onPressButton={() => {
            setShowPurchaseModal(false);
            openDeleteModal();
          }}
        />
      </Modal>
      <Modal
        transparent
        animationType="fade"
        visible={isDeleting ? isFocused : false}
      >
        <LoadingModal />
      </Modal>
    </ScreenFrame>
  );
};

const InfoContainer = ({ type, onPress }) => {
  if (type === 'MATCHES') {
    return (
      <View
        style={{
          flexDirection: 'row',

          // justifyContent: 'space-between',
          gap: 8,
          alignItems: 'flex-end',
        }}
      >
        <FastImage
          resizeMode="contain"
          source={require('@images/common/schmooze-boo-button.webp')}
          style={{
            width: 44,
            height: 44,
          }}
        />
        <Bubble isSentBySelf={false} maxWidth={'80%'}>
          <StyledText style={{}}>
            1000’s of users join Schmooze every day. Stick around a few days and
            see who you find?
          </StyledText>
        </Bubble>
      </View>
    );
  }
  return (
    <Pressable
      style={{
        borderRadius: 12,
        padding: 12,
        gap: 8,
        flexDirection: 'row',
        backgroundColor: colors.blueL5,
        alignItems: 'center',
      }}
      onPress={onPress}
    >
      <FastImage
        resizeMode="contain"
        source={require('@images/delete-screen/feedback-info.webp')}
        style={{
          width: 44,
          height: 44,
        }}
      />

      <StyledText
        style={{
          flex: 1,
        }}
      >
        {type == 'MEMES'
          ? `Update meme vibe to see the memes you like. `
          : type === 'BUGS'
          ? 'Talk to us? We’ll work on the resolving the bug asap!'
          : ''}
        {type === 'MEMES' ? (
          <StyledText
            style={{
              color: colors.blueTypo,
            }}
          >
            Try now?
          </StyledText>
        ) : null}
      </StyledText>
      <ArrowIcon color={colors.blueTypo} size={20} strokeWidth={2.4} />
    </Pressable>
  );
};

export default FeedbackScreen;
