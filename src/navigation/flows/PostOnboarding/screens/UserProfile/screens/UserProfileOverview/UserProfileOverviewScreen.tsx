import { View } from 'react-native';
import Animated, {
  useAnimatedRef,
  useScrollViewOffset,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from './components';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
  Show,
} from '@components';

import styles from './styles';
import { dimensions } from '@foundation';
import { MemeOfficerCard } from '@navigation/flows/PostOnboarding/components';
import { useFetchMemeOfficerData } from '@hooks';
import type { Props } from './types';
import { CreateHandleBottomSheet } from './components';
import { useRef } from 'react';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
// Duration of each frame if the app is run in 60 FPS.
const SINGLE_FRAME_DURATION_IN_MS = 16;

const UserProfileOverviewScreen = ({ navigation }: Props) => {
  const handleSheetRef = useRef<BottomSheetRef>(null);
  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingBottom: Math.max(dimensions[10], bottom) };
  const { data: user } = useFetchMemeOfficerData({
    select: (data) => data.ugcUser,
    notifyOnChangeProps: ['data'],
  });

  const scrollViewRef = useAnimatedRef<Animated.ScrollView>();
  const scrollOffset = useScrollViewOffset(scrollViewRef);

  const navigateToCreateHandle = () => {
    handleSheetRef.current?.present();
  };

  const navigateToUgc = () => {
    const tncAgreed = primitiveStorage.getBoolean(
      MetaInfoStorageKeys.UgcTnCAgreed
    );
    if (tncAgreed) {
      navigateToMemeProfile();
    } else {
      navigation.navigate('UGC', { screen: 'TnC' });
    }
  };

  const navigateToMemeProfile = () => {
    navigation.navigate('UGC', { screen: 'MemeProfile' });
  };

  // const navigateToPrevScreen = () => {
  //   if (navigation.canGoBack()) {
  //     navigation.goBack();
  //   }
  // };
  const onSuccess = () => {
    handleSheetRef.current?.dismiss();
  };

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={styles.wrapper}>
          <View style={styles.headerWrapper}>
            <Header scrollOffset={scrollOffset} />
          </View>
          <Animated.ScrollView
            ref={scrollViewRef}
            contentContainerStyle={[wrapperStyle, styles.listWrapper]}
            decelerationRate="fast"
            scrollEventThrottle={SINGLE_FRAME_DURATION_IN_MS}
          >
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
          </Animated.ScrollView>
        </View>
        <BottomSheet
          ref={handleSheetRef}
          enablePanDownToClose={false}
          snapPoints={['100%']}
          onDismiss={() =>
            navigation.navigate('UGC', { screen: 'MemeProfile' })
          }
        >
          <CreateHandleBottomSheet
            navigateToPrevScreen={() => handleSheetRef.current?.dismiss()}
            onSuccess={onSuccess}
          />
        </BottomSheet>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default UserProfileOverviewScreen;
