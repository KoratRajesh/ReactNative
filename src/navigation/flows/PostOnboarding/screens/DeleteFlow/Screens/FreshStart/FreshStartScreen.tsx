import {
  ArrowIcon,
  BackWithShaftIcon,
  BaseButton,
  InfoIcon,
  LoadingModal,
  RefreshIcon,
  ScreenFrame,
  StyledText,
  TextButton,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useAppAssets,
  useAuth,
  useDeleteAccountMutation,
  useFetchAvailableItems,
  useFetchInitData,
  useSessionDetailMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { PurchaseInfoModal } from '@navigation/flows/Common';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import { Alert, Modal, ScrollView } from 'react-native';

import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { showDeleteAlert } from '../utils';
import styles from './styles';
import { Props } from './types';
import { logTimeOnMixpanel } from '@navigation/helpers';
import { useRealm } from '@realm/react';

const ICON_COLOR = '#6A8F00';

const FreshStartScreen = ({ navigation }: Props) => {
  const { data: freshStart } = useAppAssets({
    select: (data) => data.other['freshStart.gif'],
  });
  const timeRef = useRef<number>(new Date().getTime());
  const { top, bottom } = useSafeAreaInsets();
  const { mutateAsync } = useDeleteAccountMutation({});
  const { data } = useFetchInitData();
  const { data: availableItems } = useFetchAvailableItems();
  const { mutate } = useSessionDetailMutation({});
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const purchasedAnyItems =
    availableItems?.hasPremium ||
    (availableItems?.itemsAvailable.compliment ?? 0) > 0 ||
    (availableItems?.itemsAvailable.superlike ?? 0) > 0 ||
    (availableItems?.itemsAvailable.twoXMemes ?? 0) > 0;
  const [isDeleting, setIsDeleting] = useState(false);
  const isFocused = useIsFocused();
  const onPressDelete = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.DeleteAccountPopUp,
      eventName: 'Delete Account CTA',
      properties: {
        reason_of_deletion: 'I want a fresh start',
      },
    });
    if (purchasedAnyItems) {
      setShowPurchaseModal(true);
    } else {
      openDeleteModal();
    }
  };
  const deleteAccountFromServer = useAuth((auth) => auth.deleteAccount);

  const realm = useRealm();
  const openDeleteModal = () => {
    showDeleteAlert({
      onCancel: () => {
        console.log('canceled');
      },
      onDelete: async () => {
        setIsDeleting(true);
        await logTimeOnMixpanel({
          lastScreen: 'FreshStartScreen',
          timeOfLastScreenEnter: timeRef.current,
          mutate,
          sendEventToBackend:
            data?.sendSessionTimeTrackingEventToBackend ?? true,
          sendEventToMixpanel:
            data?.sendSessionTimeTrackingEventToMixpanel ?? true,
        });
        await deleteAccountFromServer('I want a fresh start', realm);
        setIsDeleting(false);
      },
    });
  };
  const onPressReset = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.DeleteFollowUpScreen,
      eventName: 'Reset now button',
    });
    Alert.alert(
      'Are you sure you want to reset',
      'This action cannot be undone.',
      [
        {
          onPress: () => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.ResetAccountPopUp,
              eventName: 'Cancel Button',
            });
          },
          text: 'Cancel',
        },
        {
          onPress: () => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.ResetAccountPopUp,
              eventName: 'Reset Button',
            });
            mutateAsync({
              event: 'RESET',
            });
            navigation.navigate('FreshStartLoader');
          },
          text: 'Reset',
        },
      ]
    );
  };

  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),

    paddingHorizontal: dimensions[5],
    flex: 1,
  };
  useEffect(() => {
    timeRef.current = new Date().getTime();
  }, []);

  return (
    <ScreenFrame>
      <View
        style={[
          styles.header,
          {
            marginTop: Math.max(top, dimensions[14]),
            marginHorizontal: dimensions[5],
          },
        ]}
      >
        <TopNavIconButton
          colorScheme="white"
          size="md"
          icon={
            <BackWithShaftIcon color={colors.steelBlue} size={dimensions[4]} />
          }
          onPress={() => {
            navigation.goBack();
          }}
        />
      </View>
      <ScrollView style={wrapperStyle}>
        <View style={styles.outerWrapper}>
          <FastImage
            source={{ uri: freshStart }}
            style={{
              width: '100%',
              aspectRatio: 303 / 180,
            }}
          />
          <StyledText
            variant="h3"
            style={{
              textAlign: 'center',
            }}
          >
            To a new beginning! 🥂
          </StyledText>
          <StyledText
            style={{
              textAlign: 'center',
              color: colors.onyxBlue,
            }}
          >
            Do brush up your profile to match your new vibe, we’ll do the rest
            ;)
          </StyledText>
          <View style={styles.innerWrapper}>
            <View
              style={{
                justifyContent: 'flex-start',
                width: '100%',
                gap: 4,
              }}
            >
              <StyledText>✅ Keep</StyledText>
              <StyledText
                style={styles.listText}
                variant="b2-m"
              >{`\u2022 Your profile section`}</StyledText>
            </View>
            <View
              style={{
                height: 1.2,
                backgroundColor: colors.divider1,
                width: '100%',
              }}
            />
            <View
              style={{
                justifyContent: 'flex-start',
                width: '100%',
                gap: 4,
              }}
            >
              <StyledText>🔄 Reset</StyledText>
              <StyledText
                style={styles.listText}
                variant="b2-m"
              >{`\u2022 Your meme vibes`}</StyledText>
              <StyledText
                style={styles.listText}
                variant="b2-m"
              >{`\u2022 Your matches`}</StyledText>
              <StyledText
                style={styles.listText}
                variant="b2-m"
              >{`\u2022 Humor score`}</StyledText>
              <StyledText
                style={styles.listText}
                variant="b2-m"
              >{`\u2022 Chatrooms`}</StyledText>
            </View>
          </View>
          <View style={styles.infoWrapper}>
            <InfoIcon color={ICON_COLOR} />
            <StyledText
              style={{
                color: colors.onyxBlue,
                flex: 1,
              }}
            >
              Once you start fresh, you might see some memes and profiles again
            </StyledText>
          </View>
          <BaseButton
            icon={<RefreshIcon />}
            label="Reset now"
            onPress={onPressReset}
          />
          <View
            style={{
              alignSelf: 'center',
            }}
          >
            <TextButton
              colorScheme="red"
              icon={<ArrowIcon color={colors.cinnabarRed} />}
              label="No, delete my account"
              onPress={() => {
                onPressDelete();
              }}
            />
          </View>
        </View>
      </ScrollView>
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

export default FreshStartScreen;
