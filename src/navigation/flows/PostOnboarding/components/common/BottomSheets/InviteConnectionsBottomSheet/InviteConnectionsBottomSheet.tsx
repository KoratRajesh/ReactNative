/* eslint-disable react/jsx-no-leaked-render */
import {
  BottomSheetRef,
  ForwardIcon,
  Show,
  StyledText,
  TextButton,
} from '@components';
import Backdrop from '@components/oasis/BottomSheet/Backdrop';
import { colors, dimensions } from '@foundation';
import {
  ANIMATION_CONFIGS,
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetDynamicSnapPoints,
} from '@gorhom/bottom-sheet';
import { Suggestions, useAuth, useContactsDiscoveryQuery } from '@hooks';
import { AnalyticsManager, ContactsManager, EventEnum } from '@managers';
import { useQueryClient } from '@providers';

import { Logger, QueryKeyGenerator } from '@utils';
import AnimatedLottieView from 'lottie-react-native';

import React, {
  forwardRef,
  JSX,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Linking } from 'react-native';
import { AppState, Dimensions, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';

import {
  ContactPermissionCard,
  ContactTile,
  InviteRewardCard,
  NoConnectionCard,
  PlatformList,
} from './components';

import styles from './styles';
import { ReduceMotion } from 'react-native-reanimated';

const animationConfig = {
  ...ANIMATION_CONFIGS,
  reduceMotion: ReduceMotion.Never,
};

const InviteConnectionsBottomSheet = forwardRef<
  BottomSheetRef,
  { showRewardCard: boolean; onClose?: () => void }
>(({ showRewardCard, onClose }, ref) => {
  const [enableContactDiscovery, setEnableContactDiscovery] = useState(false);
  const { data, isFetching, isLoading } = useContactsDiscoveryQuery({
    enabled: enableContactDiscovery,
  });

  const {
    animatedHandleHeight,
    animatedSnapPoints,
    animatedContentHeight,
    handleContentLayout,
  } = useBottomSheetDynamicSnapPoints(['CONTENT_HEIGHT']);
  const animatedProps = {
    contentHeight: animatedContentHeight,
    handleHeight: animatedHandleHeight,
  };

  const bottomSheetContentStyle = {
    flex: 1,
    marginTop: 12,
  };
  const scrollRef = useRef<FlatList>(null);
  const [isPrompted, setIsPrompted] = useState(false);
  useEffect(() => {
    ContactsManager.getPermissionStatus().then((status) => {
      if (status === 'NOT_PROMPTED') {
        setIsPrompted(false);
      } else {
        setIsPrompted(true);
      }
    });
  }, []);
  const [isContactsEnabled, setIsContactsEnabled] = useState(false);

  const authToken = useAuth((auth) => auth.token);

  useEffect(() => {
    const updateContactsPreference = async () => {
      try {
        const status = await ContactsManager.getPermissionStatus();
        setIsContactsEnabled(status === 'GRANTED');
      } catch (error) {
        Logger.error({ error });
      }
    };

    updateContactsPreference();
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') {
        updateContactsPreference();
      }
    });

    return subscription.remove;
  }, [authToken]);
  const queryClient = useQueryClient();

  const onAllowAccess = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.InviteConnectionsBottomSheet,
      eventName: isPrompted ? 'Open Settings' : 'Allow Access to Contacts',
    });

    if (data?.suggestionState === 'USER_CONTACTS_UNAVAILABLE') {
      const status = await ContactsManager.requestPermission();
      if (status !== 'GRANTED') {
        Linking.openSettings();
        return;
      } else {
        queryClient.setQueryData(
          QueryKeyGenerator.ContactSuggestions(),
          (prev: Suggestions) => {
            return {
              ...prev,
              suggestionState: 'LOADING_IN_PROGRESS',
            };
          }
        );
        setIsContactsEnabled(true);
        await ContactsManager.syncContactsIfChanged(authToken ?? '');
      }
    } else {
      const status = await ContactsManager.requestPermission();
      if (status !== 'GRANTED') {
        Linking.openSettings();
        return;
      } else {
        setIsContactsEnabled(true);
        await ContactsManager.syncContactsIfChanged(authToken ?? '');

        // queryClient.setQueryData(
        //   QueryKeyGenerator.ContactSuggestions(),
        //   (prev: Suggestions) => {
        //     return {
        //       ...prev,
        //       suggestionState: 'LOADING_IN_PROGRESS',
        //     };
        //   }
        // );

        // queryClient.invalidateQueries(QueryKeyGenerator.ContactSuggestions());
      }
      // Only perform the work (requesting permissions) if the switch is enabled.
    }
  };
  const handleChange = useCallback((index: number) => {
    if (index == 0) {
      setEnableContactDiscovery(true);
    }
  }, []);
  return (
    <BottomSheetModal
      ref={ref}
      enablePanDownToClose
      animationConfigs={animationConfig}
      handleIndicatorStyle={styles.handle}
      snapPoints={animatedSnapPoints}
      backgroundStyle={{
        backgroundColor: colors.common.white,
      }}
      onChange={handleChange}
      {...animatedProps}
      //   onChange={onChangeIndex}
      backdropComponent={(props) => (
        <Backdrop {...props} opacity={0.6} pressBehaviour={'close'} />
      )}
    >
      <BottomSheetView
        style={bottomSheetContentStyle}
        onLayout={handleContentLayout}
      >
        <View
          style={{
            width: Dimensions.get('screen').width,
            alignContent: 'center',
            justifyContent: 'center',
            alignItems: 'center',
            // paddingHorizontal: 20,
            gap: 20,
          }}
        >
          <Show when={showRewardCard}>
            <StyledText variant="h3">Invite to Schmooze</StyledText>
          </Show>
          <Show when={showRewardCard}>
            <PaddedWrapper>
              <InviteRewardCard />
            </PaddedWrapper>
          </Show>
          <Show when={showRewardCard}>
            <PaddedWrapper>
              <View
                style={{
                  backgroundColor: colors.divider.dividerWhiteDiv,
                  width: Dimensions.get('screen').width - 40,
                  height: 1.2,
                }}
              />
            </PaddedWrapper>
          </Show>
          <Show when={!isContactsEnabled}>
            <PaddedWrapper>
              <Show
                when={showRewardCard}
                fallback={
                  <View
                    style={{
                      alignItems: 'center',
                      gap: 8,
                      alignContent: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FastImage
                      source={require('@images/common/invite-friends-new.webp')}
                      style={{
                        width: 90,
                        height: 81,
                      }}
                    />
                    <StyledText variant="h4">Invite your friends</StyledText>
                    <StyledText
                      variant="b2-m"
                      style={{
                        color: colors.typography.onyx,
                        textAlign: 'center',
                      }}
                    >
                      Wondering who to invite? Share your contacts and see who
                      has more friends on Schmooze!
                    </StyledText>
                    <View
                      style={{
                        alignSelf: 'center',
                      }}
                    >
                      <TextButton
                        colorScheme="blue"
                        label={isPrompted ? 'Open settings' : 'Allow access'}
                        size="lg"
                        icon={
                          <ForwardIcon
                            color={colors.primary.yaleBlue}
                            size={dimensions[3]}
                          />
                        }
                        onPress={onAllowAccess}
                      />
                    </View>
                  </View>
                }
              >
                <ContactPermissionCard onAllowAccess={onAllowAccess} />
              </Show>
            </PaddedWrapper>
          </Show>
          <Show
            when={
              !showRewardCard &&
              !isFetching &&
              isContactsEnabled &&
              data?.suggestionState === 'NO_SUGGESTION_FOUND'
            }
          >
            <PaddedWrapper>
              <View
                style={{
                  alignContent: 'center',
                  alignItems: 'center',
                }}
              >
                <FastImage
                  source={require('@images/common/invite-friends-new.webp')}
                  style={{
                    width: 90,
                    height: 81,
                  }}
                />
                <StyledText
                  variant="h4"
                  style={{
                    marginTop: 12,
                  }}
                >
                  Invite your friends
                </StyledText>
                <StyledText
                  variant="b2-m"
                  style={{
                    color: colors.typography.onyx,
                    marginTop: 8,
                  }}
                >
                  Once they join Schmooze, you can connect on DMs
                </StyledText>
              </View>
            </PaddedWrapper>
          </Show>
          <Show
            when={
              data?.suggestionState === 'NO_SUGGESTION_FOUND' &&
              isContactsEnabled
            }
          >
            <PaddedWrapper>
              <NoConnectionCard />
            </PaddedWrapper>
          </Show>
          <Show
            when={
              data?.suggestionState === 'SUGGESTION_FOUND' &&
              isContactsEnabled &&
              !isFetching &&
              !isLoading
            }
          >
            <View
              style={{
                width: Dimensions.get('screen').width - 40,
                borderRadius: 8,
                backgroundColor: colors.primary.blueShadesBlue_10,
                padding: 12,
                top: 0,
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <View>
                <StyledText
                  variant="h4"
                  style={{
                    color: colors.typography.vampireBlack,
                  }}
                >
                  Invite your friends
                </StyledText>
                <StyledText
                  variant="b2"
                  style={{
                    color: colors.typography.onyx,
                  }}
                >
                  Showing top suggestions
                </StyledText>
              </View>

              <FastImage
                source={require('@images/common/invite-friends-new.webp')}
                style={{
                  height: 43,
                  width: 48,
                }}
              />
            </View>
          </Show>
          <Show
            when={
              data?.suggestionState === 'SUGGESTION_FOUND' &&
              isContactsEnabled &&
              !isFetching
            }
          >
            <FlatList
              ref={scrollRef}
              bounces={false}
              data={data?.contacts}
              renderItem={({ item, index }) => {
                return (
                  <ContactTile
                    commonConnections={item.commonConnections}
                    fullName={item.fullName}
                    hasInvited={item.inviteSent}
                    inviteText={data?.inviteMessageDetails.invite.message ?? ''}
                    isLast={index === (data?.contacts?.length ?? 0) - 1}
                    mobileNumber={item.mobileNumber}
                    remindText={data?.inviteMessageDetails.remind.message ?? ''}
                  />
                );
              }}
              style={{
                // flex: 1,
                maxHeight: Dimensions.get('screen').height * 0.35,
                width: '100%',
                paddingHorizontal: 20,
              }}
            />
          </Show>
          <Show
            when={isFetching || data?.suggestionState === 'LOADING_IN_PROGRESS'}
          >
            <View
              style={{
                padding: 20,
                gap: 12,
              }}
            >
              <AnimatedLottieView
                autoPlay
                cacheComposition={false}
                source={require('@lottie/common/loading-chat-shimmer.json')}
                style={{
                  width: Dimensions.get('screen').width - 40,
                  height: 120,
                }}
              />
              <StyledText
                variant="b2-m"
                style={{
                  textAlign: 'center',
                  color: colors.typography.onyx,
                }}
              >
                We are processing your contacts to show top suggestions. This
                will take a couple of minutes!
              </StyledText>
            </View>
          </Show>
          <PlatformList onTapPlatform={onClose} />
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
});

const PaddedWrapper = React.memo(({ children }: { children: JSX.Element }) => {
  return (
    <View style={{ paddingHorizontal: dimensions[5], flex: 1 }}>
      {children}
    </View>
  );
});

export default React.memo(InviteConnectionsBottomSheet);
