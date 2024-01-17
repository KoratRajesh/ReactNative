/* eslint-disable react/jsx-no-leaked-render */
import {
  BottomSheetRef,
  ForwardIcon,
  Show,
  StyledText,
  TextButton,
} from '@components';
import Backdrop from '@components/oasis/BottomSheet/Backdrop';
import { colors, dimensions, GTMaruFont } from '@foundation';
import {
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetDynamicSnapPoints,
} from '@gorhom/bottom-sheet';
import { Suggestions, useAuth, useContactsDiscoveryQuery } from '@hooks';
import { ContactsManager } from '@managers';
import { useQueryClient } from '@providers';

import { Logger, QueryKeyGenerator } from '@utils';
import AnimatedLottieView from 'lottie-react-native';

import { forwardRef, useEffect, useState } from 'react';
import { Linking } from 'react-native';
import { AppState, Dimensions, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';

import {
  ContactPermissionCard,
  ContactTile,
  InviteRewardCard,
  NoConnectionCard,
  PlatformList,
} from './components';

import styles from './styles';

const InviteConnectionsBottomSheet = forwardRef<
  BottomSheetRef,
  { onDismiss: () => void; showRewardCard: boolean }
>(({ showRewardCard }, ref) => {
  const { data, isFetching, isLoading } = useContactsDiscoveryQuery({});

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
  };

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
    if (data?.suggestionState === 'USER_CONTACTS_UNAVAILABLE') {
      const status = await ContactsManager.requestPermission();
      if (status !== 'GRANTED') {
        Linking.openSettings();
        return;
      } else {
        await ContactsManager.syncContactsIfChanged(authToken ?? '');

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
      }
    } else {
      const status = await ContactsManager.requestPermission();
      if (status !== 'GRANTED') {
        Linking.openSettings();
        return;
      } else {
        setIsContactsEnabled(true);
        await ContactsManager.syncContactsIfChanged(authToken ?? '');

        queryClient.setQueryData(
          QueryKeyGenerator.ContactSuggestions(),
          (prev: Suggestions) => {
            return {
              ...prev,
              suggestionState: 'LOADING_IN_PROGRESS',
            };
          }
        );

        queryClient.invalidateQueries(QueryKeyGenerator.ContactSuggestions());
      }
      // Only perform the work (requesting permissions) if the switch is enabled.
    }
  };

  return (
    <BottomSheetModal
      ref={ref}
      enablePanDownToClose
      handleIndicatorStyle={styles.handle}
      snapPoints={animatedSnapPoints}
      backgroundStyle={{
        backgroundColor: colors.white,
      }}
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
                        color: colors.onyxBlue,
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
                        icon={<ForwardIcon size={dimensions[3]} />}
                        label={'Allow access'}
                        size="lg"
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
              data?.suggestionState === 'NO_SUGGESTION_FOUND' &&
              !isFetching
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
                    color: colors.onyxBlue,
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
                backgroundColor: colors.blueL5,
                padding: 12,
                top: 8,
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <View>
                <StyledText
                  variant="h4"
                  style={{
                    color: colors.vampireBlack,
                  }}
                >
                  Invite your friends
                </StyledText>
                <StyledText
                  variant="b2"
                  style={{
                    color: colors.onyxBlue,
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
            <>
              <FlatList
                data={data?.contacts}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                  return (
                    <ContactTile
                      commonConnections={item.commonConnections}
                      fullName={item.fullName}
                      hasInvited={item.inviteSent}
                      mobileNumber={item.mobileNumber}
                      inviteText={
                        data?.inviteMessageDetails.invite.message ?? ''
                      }
                      remindText={
                        data?.inviteMessageDetails.remind.message ?? ''
                      }
                    />
                  );
                }}
                style={{
                  // flex: 1,
                  maxHeight: Dimensions.get('screen').height * 0.5,
                  width: '100%',
                  paddingHorizontal: 20,
                }}
              />
              <PaddedWrapper>
                <StyledText
                  style={{
                    fontSize: 8,
                    lineHeight: 12,
                    fontFamily: GTMaruFont.Italic,
                    color: colors.mediumGray,
                  }}
                >
                  ★ These are top suggestions from your phone contacts,
                  considering their likelihood to join Schmooze, giving you the
                  chance to earn referral perks
                </StyledText>
              </PaddedWrapper>
            </>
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
                  color: colors.onyxBlue,
                }}
              >
                We are processing your contacts to show top suggestions. This
                will take a couple of minutes!
              </StyledText>
            </View>
          </Show>
          <PlatformList />
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
});

const PaddedWrapper = ({ children }: { children: JSX.Element }) => {
  return (
    <View style={{ paddingHorizontal: dimensions[5], flex: 1 }}>
      {children}
    </View>
  );
};

export default InviteConnectionsBottomSheet;
