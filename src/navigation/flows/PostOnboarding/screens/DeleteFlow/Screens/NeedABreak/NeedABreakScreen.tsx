import { AnalyticsManager, EventEnum } from '@managers';
import {
  BackWithShaftIcon,
  LoadingModal,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { Dimensions, Modal, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import {
  useAppAssets,
  useAuth,
  useFetchAvailableItems,
  useFetchInitData,
  useInterventionQueue,
  useSessionDetailMutation,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { useEffect, useRef, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { Footer } from '../../Components';
import { Props } from './types';
import { PurchaseInfoModal } from '@navigation/flows/Common';
import { logTimeOnMixpanel } from '@navigation/helpers';
import { showDeleteAlert } from '../utils';
import styles from './styles';
import { useIsFocused } from '@react-navigation/native';
import { useRealm } from '@realm/react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const NeedABreakScreen = ({ navigation }: Props) => {
  const timeRef = useRef<number>(new Date().getTime());
  const { top, bottom } = useSafeAreaInsets();
  const { data } = useFetchInitData();
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
    paddingHorizontal: dimensions[5],
    flex: 1,
    gap: dimensions[2],
  };
  const { mutate } = useSessionDetailMutation({});
  const { data: gif } = useAppAssets({
    select: (data) => data.other['pause-account.gif'],
  });
  const { data: profile } = useUserDetailsQuery();
  const { mutateAsync, isLoading } = useUserDetailsMutation();
  const { data: availableItems } = useFetchAvailableItems();
  const isFocused = useIsFocused();
  const [isDeleting, setIsDeleting] = useState(false);

  const { addIntervention } = useInterventionQueue(profile?.userId ?? 0);
  const purchasedAnyItems =
    availableItems?.hasPremium ||
    (availableItems?.itemsAvailable.compliment ?? 0) > 0 ||
    (availableItems?.itemsAvailable.superlike ?? 0) > 0 ||
    (availableItems?.itemsAvailable.twoXMemes ?? 0) > 0;
  const [type, setType] = useState('PAUSE');
  const onPressDelete = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.DeleteAccountPopUp,
      eventName: 'Delete Account CTA',
      properties: {
        reason_of_deletion: 'I Need a break',
      },
    });
    if (purchasedAnyItems) {
      setType('OTHER');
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
        return;
      },
      onDelete: async () => {
        setIsDeleting(true);
        await logTimeOnMixpanel({
          lastScreen: 'NeedABreakScreen',
          timeOfLastScreenEnter: timeRef.current,
          mutate,
          sendEventToBackend:
            data?.sendSessionTimeTrackingEventToBackend ?? true,
          sendEventToMixpanel:
            data?.sendSessionTimeTrackingEventToMixpanel ?? true,
        });
        await deleteAccountFromServer('Need a break', realm);
        setIsDeleting(false);
      },
    });
  };

  const onPressPause = async () => {
    if (purchasedAnyItems) {
      setType('PAUSE');
      setShowPurchaseModal(true);
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.DeleteFollowUpScreen,
        eventName: 'Pause account button',
      });
      await mutateAsync({
        pauseStatus: true,
      });
      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [
            {
              name: 'Home',
              params: {},
            },
          ],
        });
      }, 1000);

      setTimeout(() => {
        addIntervention({
          is_local: true,
          type: 'SHOW_PAUSE_MODE_INTERVENTION',
        });
        // client.setQueryData(
        //   QueryKeyGenerator.Intervention(),
        //   (data: InterventionQueryData) => {
        //     return {
        //       ...data,
        //       showPauseModeIntervention: true,
        //     };
        //   }
        // );
      }, 2200);
    }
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
        <View
          style={{
            width: '100%',
            padding: 16,
            borderRadius: 20,
            marginTop: 12,
            marginBottom: 12,
            // alignItems: 'center',
            backgroundColor: colors.common.white,
            gap: dimensions[4],
          }}
        >
          <FastImage
            source={{ uri: gif }}
            style={{
              width: '100%',
              aspectRatio: 303 / 200,
              borderRadius: 12,
            }}
          />
          <View
            style={{
              height: 128,
              width: 128,
              borderRadius: 64,
              position: 'absolute',
              borderColor: colors.common.white,
              borderWidth: 4,
              alignSelf: 'center',
              // overflow: 'hidden',
              top: (200 / 303) * (Dimensions.get('screen').width - 40) - 61,
            }}
          >
            <FastImage
              source={{ uri: profile?.userMedia[0].photoUrl }}
              style={{
                height: 120,
                width: 120,
                borderRadius: 60,
              }}
            />
            <View
              style={{
                height: 32,
                width: 32,
                borderRadius: 16,
                backgroundColor: colors.semantics.cosmicYellowCosmicYellow,
                position: 'absolute',
                bottom: 8,
                right: 0,
                padding: 8,
              }}
            >
              <FastImage
                source={require('@images/common/pause-icon.webp')}
                style={{
                  flex: 1,
                }}
              />
            </View>
          </View>
          <StyledText
            variant="h2"
            style={{
              alignSelf: 'center',
              marginTop: 64,
            }}
          >
            Pause account
          </StyledText>
          <StyledText
            style={{
              textAlign: 'center',
              color: colors.typography.onyx,
            }}
          >
            Your profile won’t be shown to others and other profiles won’t be
            shown to you. You can unpause your account once you’re ready to date
            again :)
          </StyledText>
          <StyledText
            variant="h4"
            style={{
              textAlign: 'center',
              marginBottom: 12,
            }}
          >
            🏝️ You can still enjoy memes 🏝️
          </StyledText>
        </View>
      </View>
      <Footer
        showTextButton
        isDisabled={profile?.pauseStatus}
        mainCTA="Pause Account"
        textCTA="No, delete my account"
        onPressMainCTA={onPressPause}
        onPressTextCTA={onPressDelete}
      />
      <Modal transparent animationType="fade" visible={showPurchaseModal}>
        <PurchaseInfoModal
          type={type}
          onDismiss={() => {
            setShowPurchaseModal(false);
          }}
          onPressButton={async () => {
            if (type === 'PAUSE') {
              setShowPurchaseModal(false);
              setTimeout(async () => {
                AnalyticsManager.logEvent({
                  eventType: EventEnum.DeleteFollowUpScreen,
                  eventName: 'Pause account button',
                });
                await mutateAsync({
                  pauseStatus: true,
                });
                setTimeout(() => {
                  navigation.reset({
                    index: 0,
                    routes: [
                      {
                        name: 'Home',
                        params: {},
                      },
                    ],
                  });
                }, 1000);

                setTimeout(() => {
                  addIntervention({
                    is_local: true,
                    type: 'SHOW_PAUSE_MODE_INTERVENTION',
                  });
                  // client.setQueryData(
                  //   QueryKeyGenerator.Intervention(),
                  //   (data: InterventionQueryData) => {
                  //     return {
                  //       ...data,
                  //       showPauseModeIntervention: true,
                  //     };
                  //   }
                  // );
                }, 2200);
              }, 500);
            } else {
              setShowPurchaseModal(false);
              openDeleteModal();
            }
          }}
          onPressText={() => {
            if (type !== 'PAUSE') {
              openDeleteModal();
            } else {
              setShowPurchaseModal(false);
            }
          }}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading || isDeleting ? isFocused : false}
      >
        <LoadingModal />
      </Modal>
    </ScreenFrame>
  );
};

export default NeedABreakScreen;
