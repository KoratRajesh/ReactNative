import { Linking, Pressable, View, ViewStyle } from 'react-native';
import {
  BaseButton,
  BottomSheetRef,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';

import styles from './styles';
import { Props } from './types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MessagesPageHeader } from '../../../ChatMessages/components';
import { useAppAssets } from '@hooks';
import FastImage from '@d11/react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';

import { useCallback, useRef } from 'react';
import { CsAdminMessage } from './components';
import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';
import { AnalyticsManager, EventEnum } from '@managers';

const CsAdminMessagesScreen = ({ navigation, route }: Props) => {
  const messageList = route.params.messageList;
  const showMailBlocker = route.params.showMailBlocker;

  const { top } = useSafeAreaInsets();

  const { data: booUri } = useAppAssets({
    select: (data) => data.other['schmooze-boo-dp'],
  });

  const wrapperStyles: ViewStyle = { paddingTop: Math.max(48, top) };

  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const navigateToEditProfile = useCallback(() => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: {
        incognitoStatus: false,
      },
    });
  }, [navigation]);

  const navigateToVerifyProfile = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.VerifyProfileNudge,
      eventName: 'Clicked',
      properties: {
        flow: 'cs_notification',
      },
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: {
        incognitoStatus: false,
        scrollToSection: 'verify',
      },
    });
  }, [navigation]);

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const onClickAppAction = (action: string) => {
    switch (action) {
      case 'openReferral':
        bottomSheetRef.current?.present();
        break;
      case 'completeProfile':
        navigateToEditProfile();
        break;
      case 'verifyProfile':
        navigateToVerifyProfile();
        break;
    }
  };

  const renderItem = ({ item }) => {
    return (
      <CsAdminMessage message={item} onClickAppAction={onClickAppAction} />
    );
  };
  const navigateToEmail = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'Email pressed in admin messages',
      properties: {
        flow: 'Post Onboarding',
      },
    });
    Linking.openURL('mailto:support@schmoozedating.com');
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.header}>
          <MessagesPageHeader
            avatarUrl={booUri ?? ''}
            name="Schmooze"
            onBackPress={navigateToPrevScreen}
          />
        </View>
        <View style={{ flex: 1 }}>
          <FastImage
            source={require('@images/common/doodle-black.webp')}
            style={styles.bgDoodle}
          />
          <FlatList
            contentContainerStyle={styles.flatlist}
            data={messageList}
            renderItem={renderItem}
          />
        </View>
        <Show when={!!showMailBlocker}>
          <Pressable style={styles.mailWrapper} onPress={navigateToEmail}>
            <StyledText style={styles.mailText}>
              If you need more help, please email us
            </StyledText>
            <View style={{ alignItems: 'center' }}>
              <BaseButton
                label="support@schmoozedating.com"
                size="sm"
                variant="outline"
                icon={
                  <FastImage
                    source={require('@images/invite-crush/mail-invite.webp')}
                    style={styles.mailIcon}
                  />
                }
                onPress={navigateToEmail}
              />
            </View>
          </Pressable>
        </Show>
      </View>
      <InviteConnectionsBottomSheet
        ref={bottomSheetRef}
        showRewardCard
        source="Chats"
      />
    </ScreenFrame>
  );
};

export default CsAdminMessagesScreen;
