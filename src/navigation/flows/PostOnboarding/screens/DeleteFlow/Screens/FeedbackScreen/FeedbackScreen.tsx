import {
  BackWithShaftIcon,
  BaseButton,
  DeleteIcon,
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
import { useEffect, useState } from 'react';
import FastImage from 'react-native-fast-image';
import { Bubble } from '../../../ChatMessages/components';
import {
  useAuth,
  useDeleteAccountMutation,
  useFetchAvailableItems,
} from '@hooks';
import { showDeleteAlert } from '../utils';
import { PurchaseInfoModal } from '@navigation/flows/Common';

const FeedbackScreen = ({ navigation, route }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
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

  const { mutateAsync } = useDeleteAccountMutation({});

  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
    paddingHorizontal: dimensions[5],
    flex: 1,
  };

  useEffect(() => {
    if (type === 'OTHERS') {
      setSubmittedFeedback(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPressTooltip = () => {
    if (type === 'MEMES') {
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
  const deleteAccountFromServer = useAuth((auth) => auth.deleteAccount);
  const onPressDelete = async () => {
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
        await deleteAccountFromServer(reason, feedback);
      },
    });
  };
  return (
    <ScreenFrame>
      <View style={wrapperStyle}>
        <View style={styles.header}>
          <TopNavIconButton
            colorScheme="white"
            size="md"
            icon={
              <BackWithShaftIcon color={colors.tfBlue} size={dimensions[4]} />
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
            </View>
          }
        >
          <View style={styles.wrapper}>
            <View
              style={{
                gap: dimensions[6],
                backgroundColor: colors.white,
                width: '100%',
                padding: 16,
                borderRadius: 12,
              }}
            >
              <StyledText
                variant="h3"
                style={{
                  textAlign: 'center',
                }}
              >
                Help us improve?
              </StyledText>
              <StyledText
                style={{
                  textAlign: 'center',
                }}
              >
                Please share any details that can help us understand what you
                didn’t like about the matches you were shown.
              </StyledText>
              <TextArea
                autoFocus
                isSingleLine
                blurOnSubmit={false}
                isTextEmpty={feedback?.length === 0 ?? true}
                placeholder="Write your feedback"
                placeholderTextColor={colors.mediumGray}
                onChangeText={setFeedback}
                onPress={async () => {
                  mutateAsync({
                    event: 'DELETE_FEEDBACK',
                    reason: reason,
                    reasonMoreText: feedback,
                  });
                  setSubmittedFeedback(true);
                }}
              />

              <View
                style={{
                  height: 1.2,
                  backgroundColor: colors.divider1,
                }}
              />
              <InfoContainer type={type} onPress={onPressTooltip} />
            </View>
          </View>
        </Show>
        <View
          style={{
            flex: 1,
          }}
        />
        <BaseButton
          isDisabled={!submittedFeedback}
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
      </View>
      <Modal transparent animationType="fade" visible={showPurchaseModal}>
        <PurchaseInfoModal
          type={'Feedback'}
          onDismiss={() => {
            setShowPurchaseModal(false);
          }}
          onPressButton={() => {
            openDeleteModal();
          }}
        />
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

          justifyContent: 'space-between',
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
      }}
      onPress={onPress}
    >
      <FastImage
        resizeMode="contain"
        source={require('@images/common/schmooze-boo-button.webp')}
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
    </Pressable>
  );
};

export default FeedbackScreen;
