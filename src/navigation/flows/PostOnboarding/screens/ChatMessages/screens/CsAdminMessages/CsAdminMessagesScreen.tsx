import { View, ViewStyle } from 'react-native';
import { BottomSheetRef, ScreenFrame } from '@components';

import styles from './styles';
import { Props } from './types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MessagesPageHeader } from '../../../ChatMessages/components';
import { useAppAssets } from '@hooks';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';

import { useCallback, useRef } from 'react';
import { CsAdminMessage } from './components';
import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';

const CsAdminMessagesScreen = ({ navigation, route }: Props) => {
  const messageList = route.params.messageList;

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
      </View>
      <InviteConnectionsBottomSheet ref={bottomSheetRef} showRewardCard />
    </ScreenFrame>
  );
};

export default CsAdminMessagesScreen;
