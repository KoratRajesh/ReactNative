import { useRef } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';

import {
  BottomSheet,
  BottomSheetRef,
  OutlinedText,
  PlusIcon,
  Show,
  TopNavIconButton,
} from '@components';
import { AnalyticsManager, EventEnum } from '@managers';
import { useFetchInitData, useFetchUgcProfile } from '@hooks';
import { colors, dimensions } from '@foundation';

import { HeaderProfileButton } from '../../../../components';

import styles from './styles';
import { NavigationProp } from '../../types';
import { MemeOfficerCard } from '@navigation/flows/PostOnboarding/components';
import { CreateHandleBottomSheet } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';

const Header = () => {
  const ugcSheetRef = useRef<BottomSheetRef>(null);
  const createHandleRef = useRef<BottomSheetRef>(null);
  const navigateToCreateHandle = () => {
    createHandleRef.current?.present();
  };

  const { data: configData } = useFetchInitData({
    select: (data) => ({
      isUgcEnabled: data.isUgcEnabled,
      userAppConfig: data.userAppConfig,
    }),
  });

  const { data: ugcUser } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });

  const navigation = useNavigation<NavigationProp>();

  const navigateToProfileScreen = () => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: { initialCard: 'SUBSCRIPTION' },
    });
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.FeedScreen,
    //   eventName: 'Profile Button',
    //   properties: {
    //     screen: 'Feed screen',
    //   },
    // });
  };
  const navigateToMemeProfile = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FeedScreen,
      eventName: 'My Memes',
    });
    navigation.navigate('UGC', {
      screen: 'MemeProfile',
      params: { canGoBack: true },
    });
  };

  const navigateToMemePreferencesScreen = () => {
    navigation.navigate('MemePreferences', {});
  };

  const onPressPlusIcon = () => {
    if (!ugcUser) {
      return;
    }
    if (ugcUser.type === 'UGC_FEATURED_CREATOR') {
      if (ugcUser.handleName) {
        navigateToMemeProfile();
      } else {
        ugcSheetRef.current?.present();
      }
    } else if (ugcUser.type === 'UGC_NORMAL_CREATOR') {
      if (
        (configData && !configData?.userAppConfig.ugcTncAccepted) ||
        ugcUser.state === 'NO_UGC_MEME_UPLOADED'
      ) {
        ugcSheetRef.current?.present();
      } else {
        navigateToMemeProfile();
      }
    }
  };
  const navigateToAddMemes = (images) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCPopUp,
      eventName: 'Upload a meme',
    });
    navigation.navigate('UGC', {
      screen: 'MemeTagging',
      params: { images },
    });
  };

  return (
    <View style={styles.header}>
      <HeaderProfileButton onPress={navigateToProfileScreen} />
      <View style={styles.headerText}>
        <OutlinedText shadowVariant="sm" variant="h2-pro">
          SCHMOOZE
        </OutlinedText>
      </View>
      <Show when={configData?.isUgcEnabled ?? false}>
        <TopNavIconButton
          icon={
            <PlusIcon
              color={colors._newColors.primary.yaleBlue}
              size={dimensions[5]}
            />
          }
          onPress={onPressPlusIcon}
        />
      </Show>

      <TopNavIconButton
        icon={
          <FastImage
            source={require('@assets/images/meme-swipe-screen/sparkles.webp')}
            style={styles.headerIcon}
          />
        }
        onPress={navigateToMemePreferencesScreen}
      />
      <BottomSheet ref={createHandleRef} snapPoints={['100%']}>
        <CreateHandleBottomSheet
          closeBottomSheet={() => createHandleRef.current?.dismiss()}
          onSuccess={() => {
            createHandleRef.current?.dismiss();
            setTimeout(() => {
              navigateToMemeProfile();
            }, 10);
          }}
        />
      </BottomSheet>
      <BottomSheet ref={ugcSheetRef}>
        <View style={{ paddingHorizontal: 20 }}>
          <MemeOfficerCard
            navigateToAddMemes={navigateToAddMemes}
            navigateToCreateHandle={navigateToCreateHandle}
            navigateToMemeProfile={navigateToMemeProfile}
          />
        </View>
      </BottomSheet>
    </View>
  );
};

export default Header;
