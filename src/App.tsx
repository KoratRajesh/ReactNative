import * as Updates from 'expo-updates';

import { colors, dimensions } from '@foundation';
import { useInit, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import React, { useEffect } from 'react';
import {
  LogBox,
  Platform,
  SafeAreaView,
  StatusBar,
  UIManager,
  View,
} from 'react-native';

import DeepLinking from '@navigation/DeepLinking';
import AnimatedLottieView from 'lottie-react-native';
import { Show } from '@components';
// import { GrowthBookProvider } from '@growthbook/growthbook-react';
// import { PrimaryButton } from '@components';
import { Navigator } from '@navigation';
import crashlytics from '@react-native-firebase/crashlytics';
// import { fetchProducts, requestPurchase } from 'react-native-iap';
// import { getDeviceKey } from '@utils';
// import growthbook from '@api/utils/GrowthBook';

if (__DEV__) {
  import('../reactotron.config');
  LogBox.ignoreAllLogs();
}
const App = () => {
  const isInitComplete = useInit();
  const { data: userData } = useUserDetailsQuery();

  const onFetchUpdateAsync = async () => {
    try {
      const update = await Updates.checkForUpdateAsync();

      if (update.isAvailable) {
        await Updates.fetchUpdateAsync();

        await Updates.reloadAsync();
      } else {
        !__DEV__ &&
          AnalyticsManager.logEvent({
            eventType: EventEnum.NoUpdateAvailable,
            eventName: 'no update found',
          });
      }
    } catch (error) {
      crashlytics().recordError(error);
    }
  };

  if (
    Platform.OS === 'android' &&
    UIManager.setLayoutAnimationEnabledExperimental
  ) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
  useEffect(() => {
    // const initGrowthBook = async () => {
    //   growthbook.init({ streaming: true });
    //   growthbook.setAttributes({
    //     userId: userData?.userId?.toString() ?? '',
    //   });
    // };
    if (isInitComplete) {
      onFetchUpdateAsync();
      // initGrowthBook();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInitComplete, userData?.userId]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.common.white }}>
      {/* <View style={{ marginTop: 40 }}>
        <PrimaryButton
          label="Primary Button"
          onPress={async () => {
            const products = await fetchProducts({
              skus: ['ps_subscription_lt_mini_tier_plus_v1767344715'],
              type: 'in-app',
            });
            const product = products?.[0];
            const offer = product?.oneTimePurchaseOfferDetailsAndroid?.find(
              (item) =>
                item.offerId ===
                'off-20-bp-sub-ps-subscription-lt-mini-tier-plus-v1767344715'
            );
            const offerToken = offer?.offerToken;
            console.log('>>product', offerToken);
            await requestPurchase({
              type: 'in-app',
              request: {
                google: {
                  skus: ['ps_subscription_lt_mini_tier_plus_v1767344715'],
                  offerToken: offerToken,
                  obfuscatedAccountId: (await getDeviceKey()).deviceKey,
                  obfuscatedProfileId: userData?.userUuid,
                },
              },
            });
          }}
        />
      </View> */}
      <StatusBar
        translucent
        backgroundColor={colors.common.transparent}
        barStyle="dark-content"
      />
      <Show fallback={<HomePageLoadingView />} when={isInitComplete}>
        {/* <GrowthBookProvider growthbook={growthbook}> */}
        <DeepLinking>
          <Navigator />
        </DeepLinking>
        {/* </GrowthBookProvider> */}
      </Show>
    </View>
  );
};

export default React.memo(App);

const HomePageLoadingView = () => {
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: colors.background.arcticBlue,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <AnimatedLottieView
        autoPlay
        cacheComposition
        loop
        source={require('@lottie/meme-preference-results/flying-doge-circle.json')}
        style={{
          aspectRatio: 1,
          width: dimensions[50],
        }}
      />
    </SafeAreaView>
  );
};
