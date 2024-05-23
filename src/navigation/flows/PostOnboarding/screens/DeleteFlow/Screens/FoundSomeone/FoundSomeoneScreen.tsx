import {
  BackWithShaftIcon,
  BaseButton,
  DeleteIcon,
  ForwardIcon,
  LoadingModal,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useAppAssets,
  useAuth,
  useFetchAvailableItems,
  useFetchInitData,
  useSessionDetailMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { PurchaseInfoModal } from '@navigation/flows/Common';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import { Linking, Modal, Platform, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { showDeleteAlert } from '../utils';
import styles from './styles';
import { Props } from './types';
import { logTimeOnMixpanel } from '@navigation/helpers';
import { useRealm } from '@realm/react';

const FoundSomeoneScreen = ({ navigation }: Props) => {
  const timeRef = useRef<number>(new Date().getTime());
  const { top, bottom } = useSafeAreaInsets();
  const { data: gif } = useAppAssets({
    select: (data) => data.other['found-someone.gif'],
  });
  const { data } = useFetchInitData();
  const { mutate } = useSessionDetailMutation({});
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
  const realm = useRealm();
  const openDeleteModal = () => {
    showDeleteAlert({
      onCancel: () => {
        console.log('canceled');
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
        ? 'https://play.google.com/store/apps/details?id=com.schmoozeapps.schmooze&hl=en_IN'
        : 'https://apps.apple.com/in/app/schmooze-meme-match-date/id1551217274'
    );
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
                color: colors.onyxBlue,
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
                    color: colors.blueTypo,
                  }}
                >
                  Rate us on {Platform.OS === 'ios' ? 'App' : 'Play'} store
                </StyledText>
                <ForwardIcon color={colors.blueTypo} size={12} />
              </Pressable>
            </View>
          </View>
        </View>
        <View
          style={{
            flex: 1,
          }}
        />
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
      </View>
      <Modal transparent animationType="fade" visible={showPurchaseModal}>
        <PurchaseInfoModal
          type={'Found Someone'}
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

export default FoundSomeoneScreen;
