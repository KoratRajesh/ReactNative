import {
  BackWithShaftIcon,
  DeleteIcon,
  ForwardIcon,
  LinkText,
  LoadingModal,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useAppAssets,
  useAuth,
  useFetchAvailableItems,
  useFetchInitData,
  useSessionHeartbeatMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { PurchaseInfoModal } from '@navigation/flows/Common';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import { Linking, Modal, Platform, Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { showDeleteAlert } from '../utils';
import styles from './styles';
import { Props } from './types';
import { logTimeOnMixpanel } from '@navigation/helpers';
// import { useRealm } from '@realm/react';
import { Footer } from '../../Components';

const tncUri = 'https://terms-of-use.schmooze.tech/';

const FoundSomeoneScreen = ({ navigation }: Props) => {
  const timeRef = useRef<number>(new Date().getTime());
  const { top, bottom } = useSafeAreaInsets();
  const { data: gif } = useAppAssets({
    select: (data) => data.other['found-someone.gif'],
  });

  const { data: storeLinks } = useAppAssets({
    select: (data) => data.meta['appStores'],
  });

  const { data } = useFetchInitData();
  const { mutate } = useSessionHeartbeatMutation({});
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
    paddingHorizontal: dimensions[5],
    flex: 1,
  };

  const { data: availableItems } = useFetchAvailableItems();
  const [isDeleting, setIsDeleting] = useState(false);
  const isFocused = useIsFocused();
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const purchasedAnyItems =
    availableItems?.hasPremium ||
    (availableItems?.itemsAvailable.compliment ?? 0) > 0 ||
    (availableItems?.itemsAvailable.superlike ?? 0) > 0 ||
    (availableItems?.itemsAvailable.twoXMemes ?? 0) > 0;

  const onPressDelete = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.DeleteAccountPopUp,
      eventName: 'Delete Account CTA',
      properties: {
        reason_of_deletion: 'Found Someone',
      },
    });
    if (purchasedAnyItems) {
      setShowPurchaseModal(true);
    } else {
      openDeleteModal();
    }
  };
  const deleteAccountFromServer = useAuth((auth) => auth.deleteAccount);
  const realm = null; //useRealm();
  const openDeleteModal = () => {
    showDeleteAlert({
      onCancel: () => {
        return;
      },
      onDelete: async () => {
        setIsDeleting(true);
        await logTimeOnMixpanel({
          lastScreen: 'Found Someone',
          timeOfLastScreenEnter: timeRef.current,
          mutate,
          sendEventToBackend:
            data?.sendSessionTimeTrackingEventToBackend ?? true,
          sendEventToMixpanel:
            data?.sendSessionTimeTrackingEventToMixpanel ?? true,
        });
        await deleteAccountFromServer('Found Someone', realm);
        setIsDeleting(false);
      },
    });
  };

  const onPressRate = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.DeleteAccountPopUp,
      eventName: 'Rate us',
    });
    Linking.openURL(
      Platform.OS === 'android'
        ? storeLinks?.google ?? ''
        : storeLinks?.apple ?? ''
    );
  };

  const onPressManageSubscription = () => {
    setShowPurchaseModal(false);
    navigation.navigate('UserProfile', {
      screen: 'UserPurchaseManage',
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
            icon={<BackWithShaftIcon size={dimensions[5]} />}
            size="md"
            onPress={() => {
              navigation.goBack();
            }}
          />
        </View>
        <View style={styles.outerWrapper}>
          <FastImage
            source={{ uri: gif }}
            style={{
              width: '100%',
              aspectRatio: 303 / 180,
              borderRadius: 12,
            }}
          />
          <StyledText
            variant="h3"
            style={{
              textAlign: 'center',
              marginTop: 12,
            }}
          >
            {`We're so glad to hear that! Wish you the best of times ahead :)`}
          </StyledText>
          <View style={styles.innerWrapper}>
            <StyledText
              style={{
                textAlign: 'center',
                color: colors.typography.onyx,
              }}
            >
              Give us a 5-star rating and help others find their special
              someone!
            </StyledText>
            <FastImage
              source={require('@images/delete-screen/rating-illustration.webp')}
              style={{
                // width: '100%',
                width: 152,
                height: 120,
              }}
            />
            <View>
              <Pressable
                style={{
                  flexDirection: 'row',
                  gap: dimensions[1],
                  justifyContent: 'center',

                  alignItems: 'center',
                }}
                onPress={onPressRate}
              >
                <StyledText
                  variant="b1-m"
                  style={{
                    color: colors.primary.yaleBlue,
                  }}
                >
                  Rate us on {Platform.OS === 'ios' ? 'App' : 'Play'} store
                </StyledText>
                <ForwardIcon color={colors.primary.yaleBlue} size={12} />
              </Pressable>
            </View>
          </View>
        </View>
        <Show when={availableItems?.premiumDetails.validityType === 'LIFETIME'}>
          <StyledText
            style={{ textAlign: 'center', marginTop: 4 }}
            variant="b2-m"
          >
            Your lifetime subscription will be lost, refer to{' '}
            <LinkText style={{ color: colors.primary.yaleBlue }} url={tncUri}>
              Terms of use
            </LinkText>{' '}
            for details
          </StyledText>
        </Show>
        <View
          style={{
            flex: 1,
          }}
        />
      </View>
      <Footer
        mainCTA="Delete my account"
        showTextButton={false}
        icon={
          <DeleteIcon
            color={colors.common.white}
            fillColor={colors.common.transparent}
            strokeWidth={2.4}
          />
        }
        onPressMainCTA={onPressDelete}
      />
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showPurchaseModal}
      >
        <PurchaseInfoModal
          type={'Found Someone'}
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

export default FoundSomeoneScreen;
