import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from './components';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';

import styles from './styles';
import { dimensions } from '@foundation';
import { MemeOfficerCard } from '@navigation/flows/PostOnboarding/components';
import { useFetchInitData, useFetchMemeOfficerData } from '@hooks';
import type { Props } from './types';
import { CreateHandleBottomSheet } from './components';
import { useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { ScrollView } from 'react-native-gesture-handler';

// Duration of each frame if the app is run in 60 FPS.

const UserProfileOverviewScreen = ({ navigation }: Props) => {
  const handleSheetRef = useRef<BottomSheetRef>(null);
  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingBottom: Math.max(dimensions[10], bottom) };
  const { data: user } = useFetchMemeOfficerData({
    select: (data) => data.ugcUser,
    notifyOnChangeProps: ['data'],
  });

  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const navigateToCreateHandle = () => {
    handleSheetRef.current?.present();
  };

  const navigateToMemeProfile = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'My Memes',
    });
    navigation.navigate('UGC', {
      screen: 'MemeProfile',
      params: { canGoBack: true },
    });
  };

  const navigateToUgc = () => {
    if (!user) {
      return;
    }
    if (user.type === 'UGC_FEATURED_CREATOR') {
      if (user.handleName) {
        navigateToMemeProfile();
      } else {
        handleSheetRef.current?.present();
      }
    } else if (user.type === 'UGC_NORMAL_CREATOR') {
      if (!config?.ugcTncAccepted) {
        navigation.navigate('UGC', { screen: 'TnC' });
      } else {
        navigateToMemeProfile();
      }
    }
  };

  const onSuccess = () => {
    navigateToMemeProfile();
  };

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={styles.wrapper}>
          <View style={styles.headerWrapper}>
            <Header />
          </View>
          <ScrollView
            bounces={false}
            style={[wrapperStyle, styles.listWrapper]}
          >
            <StyledText> Hey there </StyledText>
            <View
              style={{
                paddingHorizontal: dimensions[5],
                paddingTop: dimensions[6],
              }}
            >
              <Show when={!!user}>
                <MemeOfficerCard
                  navigateToCreateHandle={navigateToCreateHandle}
                  navigateToMemeProfile={navigateToUgc}
                  parent="user profile"
                  user={user!}
                  navigateToAddMemes={(images) => {
                    navigation.navigate('UGC', {
                      screen: 'AddTag',
                      params: { images },
                    });
                  }}
                />
              </Show>
            </View>
          </ScrollView>
        </View>
        <BottomSheet
          ref={handleSheetRef}
          enablePanDownToClose={false}
          snapPoints={['100%']}
        >
          <CreateHandleBottomSheet
            closeBottomSheet={() => handleSheetRef.current?.dismiss()}
            onSuccess={onSuccess}
          />
        </BottomSheet>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default UserProfileOverviewScreen;
