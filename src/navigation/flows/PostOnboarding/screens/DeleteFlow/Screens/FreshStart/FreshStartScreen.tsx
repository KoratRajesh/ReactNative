import {
  BackWithShaftIcon,
  InfoIcon,
  LoadingModal,
  RefreshIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useAppAssets,
  useAuth,
  useDeleteAccountMutation,
  useFetchAvailableItems,
  useFetchInitData,
  useSessionHeartbeatMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { PurchaseInfoModal } from '@navigation/flows/Common';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import { Alert, Modal, ScrollView } from 'react-native';

import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { showDeleteAlert } from '../utils';
import styles from './styles';
import { Props } from './types';
import { logTimeOnMixpanel } from '@navigation/helpers';
// import { useRealm } from '@realm/react';
import { Footer } from '../../Components';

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
  const { mutate } = useSessionHeartbeatMutation({});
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

  const realm = null; // useRealm();
  const openDeleteModal = () => {
    showDeleteAlert({
      onCancel: () => {
        return;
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

  const onPressManageSubscription = () => {
    setShowPurchaseModal(false);
    navigation.navigate('UserProfile', {
      screen: 'UserPurchaseManage',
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
    paddingBottom: Math.max(dimensions[10], bottom * 2),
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
          icon={<BackWithShaftIcon size={dimensions[5]} />}
          size="md"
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
          <View style={{ gap: 12 }}>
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
                color: colors.typography.onyx,
              }}
            >
              Do brush up your profile to match your new vibe, we’ll do the rest
              ;)
            </StyledText>
          </View>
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
                backgroundColor: colors.divider.dividerBlueDiv,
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
            <View style={{ transform: [{ scaleY: -1 }] }}>
              <InfoIcon color={ICON_COLOR} />
            </View>
            <StyledText
              style={{
                color: colors.typography.onyx,
                flex: 1,
              }}
            >
              Once you start fresh, you might see some memes and profiles again
            </StyledText>
          </View>
        </View>
      </ScrollView>
      <Footer
        showTextButton
        icon={<RefreshIcon />}
        mainCTA="Reset Now"
        textCTA="Delete account"
        onPressMainCTA={onPressReset}
        onPressTextCTA={onPressDelete}
      />
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showPurchaseModal}
      >
        <PurchaseInfoModal
          type={'Feedback'}
          onPressManageSubscription={onPressManageSubscription}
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
        statusBarTranslucent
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
