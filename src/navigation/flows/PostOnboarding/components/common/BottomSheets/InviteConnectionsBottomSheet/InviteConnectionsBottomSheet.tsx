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
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetDynamicSnapPoints,
} from '@gorhom/bottom-sheet';
import { useAuth, useContactsDiscoveryQuery } from '@hooks';
import { ContactsManager } from '@managers';

import { Logger } from '@utils';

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
  const { data } = useContactsDiscoveryQuery({});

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
        if (status === 'GRANTED' && authToken) {
          await ContactsManager.syncAllContacts(authToken);
        }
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

  const onAllowAccess = async () => {
    // Only perform the work (requesting permissions) if the switch is enabled.

    const status = await ContactsManager.requestPermission();
    if (status !== 'GRANTED') {
      Linking.openSettings();
      return;
    }

    await ContactsManager.syncAllContacts(authToken ?? '');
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
          <StyledText variant="h3">Invite to Schmooze</StyledText>
          <Show when={showRewardCard}>
            <PaddedWrapper>
              <InviteRewardCard />
            </PaddedWrapper>
          </Show>
          <Show when={!isContactsEnabled}>
            <PaddedWrapper>
              <Show
                when={!showRewardCard}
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
                    <TextButton
                      colorScheme="blue"
                      icon={<ForwardIcon size={dimensions[3]} />}
                      label={'Allow access'}
                      size="lg"
                      onPress={onAllowAccess}
                    />
                  </View>
                }
              >
                <ContactPermissionCard onAllowAccess={onAllowAccess} />
              </Show>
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
              data?.suggestionState === 'SUGGESTION_FOUND' && isContactsEnabled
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
              data?.suggestionState === 'SUGGESTION_FOUND' && isContactsEnabled
            }
          >
            <FlatList
              data={data?.contacts}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                return (
                  <ContactTile
                    commonConnections={item.commonConnections}
                    fullName={item.fullName}
                    mobileNumber={item.mobileNumber}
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
