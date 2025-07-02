import * as Updates from 'expo-updates';

import {
  ActivityIndicator,
  LogBox,
  Platform,
  StatusBar,
  UIManager,
  View,
  Dimensions,
} from 'react-native';
import React, { useEffect } from 'react';
import { AnalyticsManager } from '@managers';
import DeepLinking from '@navigation/DeepLinking';
import { EventEnum } from '@managers';
import { Navigator } from '@navigation';
import { OutlinedText, Show } from '@components';
import { colors, dimensions } from '@foundation';
import crashlytics from '@react-native-firebase/crashlytics';
import { useInit } from '@hooks';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

if (__DEV__) {
  import('../reactotron.config');
  LogBox.ignoreAllLogs();
}
const App = () => {
  const isInitComplete = useInit();
  // const [updateModal, showUpdateModal] = useState(false);
  // const widthAnim = useState(new Animated.Value(0))[0];
  const onFetchUpdateAsync = async () => {
    try {
      const update = await Updates.checkForUpdateAsync();

      if (update.isAvailable) {
        // showUpdateModal(true);
        // animate(0, 90, 10000);
        await Updates.fetchUpdateAsync();
        // widthAnim.stopAnimation((currentValue) => {
        //   animate(currentValue, 100, 2000);
        // });
        // setTimeout(() => {
        //   Updates.reloadAsync();
        //   showUpdateModal(false);
        // }, 2000);
        await Updates.reloadAsync();
      } else {
        !__DEV__ &&
          AnalyticsManager.logEvent({
            eventType: EventEnum.NoUpdateAvailable,
            eventName: 'no update found',
          });
        // showUpdateModal(false);
      }
    } catch (error) {
      crashlytics().recordError(error);
      // showUpdateModal(false);
    }
  };

  if (
    Platform.OS === 'android' &&
    UIManager.setLayoutAnimationEnabledExperimental
  ) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
  // Hide the splash screen after the initialization completes.
  useEffect(() => {
    if (isInitComplete) {
      onFetchUpdateAsync();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInitComplete]);
  // const animate = useCallback((from: number, to: number, duration: number) => {
  //   if (updateModal) {
  //     widthAnim.setValue(from);
  //     Animated.timing(widthAnim, {
  //       toValue: to,
  //       duration: duration,
  //       useNativeDriver: false,
  //     }).start();
  //   }
  // }, [updateModal, widthAnim]);

  return (
    <>
      <View style={{ flex: 1, backgroundColor: colors.common.white }}>
        <StatusBar
          translucent
          backgroundColor={colors.common.transparent}
          barStyle="dark-content"
        />
        <Show fallback={<HomePageLoadingView />} when={isInitComplete}>
          <DeepLinking>
            <Navigator />
          </DeepLinking>
        </Show>
      </View>
      {/* <Modal visible={updateModal} onRequestClose={() => { }} transparent={true} animationType="fade">
        <View style={{ flex: 1, backgroundColor: colors.common.transparent, padding: 20, alignItems: "center", justifyContent: "center",backgroundColor:"#000000CC" }}>
          <View style={{ backgroundColor: colors.common.white, borderRadius: 20,width:"100%",opacity:1,alignItems:"center",justifyContent:"center",overflow:"hidden"}}>
            <LinearGradient
              colors={['#FFFFFF', '#FFFFFF', '#BDD5E5']}
              locations={[0, 0.1922, 0.9717]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={{width:"100%", alignItems:"center",justifyContent:"center"}}
            >
              <FastImage source={require('@assets/images/OTA-update.webp')} style={{width:200,height:212,marginTop:44}}/>
            </LinearGradient>
            <View style={{width:"100%",backgroundColor:colors.background.white,padding:20}}>
                <StyledText style={{fontWeight:"500",fontSize:14, color: colors.typography.onyx, textAlign:"center"}}>
                We are updating the app to deliver a better experience
                </StyledText>
            </View>
            <View style={{
              width:"90%",
              backgroundColor: colors.divider.dividerWhiteDiv,height:dimensions[1.5],
              borderRadius: dimensions[90],
              marginBottom: dimensions[5],
              marginLeft: dimensions[5],
              marginRight: dimensions[5],
              overflow:"hidden"
            }}>
              <Animated.View style={{
                width: widthAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%']
                }),
                height: '100%',
                backgroundColor: colors.others.queenBlue
              }}/>
            </View>
          </View>
        </View>
      </Modal> */}
    </>
  );
};

export default React.memo(App);

const HomePageLoadingView = () => {
  const { top } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background.arcticBlue }}>
      <View
        style={{
          flex: 1,
          marginTop: top,
        }}
      >
        <StatusBar
          translucent
          backgroundColor={colors.common.transparent}
          barStyle="dark-content"
        />
        <View
          style={{
            alignItems: 'center',
            flexDirection: 'row',
            paddingHorizontal: dimensions[6],
            justifyContent: 'flex-start',
          }}
        >
          <ShimmerPlaceholder
            location={[0.3, 0.5, 0.7]}
            style={{
              width: 34,
              height: 34,
              borderRadius: 16,
              marginRight: dimensions[3],
            }}
          />
          <OutlinedText>SCHMOOZE</OutlinedText>
        </View>
        <View
          style={{
            height: Dimensions.get('window').height * 0.75,
            alignItems: 'center',
            justifyContent: 'center',
            marginVertical: dimensions[6],
            borderWidth: 1,
            borderColor: colors.typography.blueDisabled_2,
            margin: dimensions[4],
            borderRadius: dimensions[4],
            padding: dimensions[4],
          }}
        >
          <View
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
          >
            <ActivityIndicator
              color={colors.primary.blueShadesBlue_1}
              size="large"
            />
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-evenly',
              width: '100%',
            }}
          >
            <View
              style={{
                width: dimensions[10],
                height: dimensions[10],
                borderRadius: dimensions[5],
                backgroundColor: colors.common.black,
                opacity: 0.08,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShimmerPlaceholder
                style={{
                  width: dimensions[5],
                  height: dimensions[5],
                  borderRadius: dimensions[2.5],
                }}
              />
            </View>
            <View
              style={{
                width: dimensions[10],
                height: dimensions[10],
                borderRadius: dimensions[5],
                backgroundColor: colors.common.black,
                opacity: 0.08,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShimmerPlaceholder
                style={{
                  width: dimensions[5],
                  height: dimensions[5],
                  borderRadius: dimensions[2.5],
                }}
              />
            </View>
            <View
              style={{
                width: dimensions[10],
                height: dimensions[10],
                borderRadius: dimensions[5],
                backgroundColor: colors.common.black,
                opacity: 0.08,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShimmerPlaceholder
                style={{
                  width: dimensions[5],
                  height: dimensions[5],
                  borderRadius: dimensions[2.5],
                }}
              />
            </View>
          </View>
          <View
            style={{
              position: 'absolute',
              bottom: dimensions[4],
              right: dimensions[3],
            }}
          >
            <ShimmerPlaceholder
              location={[0.3, 0.5, 0.7]}
              style={{
                width: dimensions[6],
                height: dimensions[6],
                borderRadius: dimensions[3],
              }}
            />
            <ShimmerPlaceholder
              location={[0.3, 0.5, 0.7]}
              style={{
                width: dimensions[6],
                height: dimensions[6],
                borderRadius: dimensions[3],
                marginTop: dimensions[6],
              }}
            />
            <ShimmerPlaceholder
              location={[0.3, 0.5, 0.7]}
              style={{
                width: dimensions[6],
                height: dimensions[6],
                borderRadius: dimensions[3],
                marginTop: dimensions[6],
              }}
            />
          </View>
        </View>
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'space-evenly',
            backgroundColor: colors.greenShades.gShadesGreen_9,
            flexDirection: 'row',
          }}
        >
          <View
            style={{
              width: dimensions[6],
              height: dimensions[6],
              borderRadius: dimensions[2],
              backgroundColor: colors.greenShades.matchRecCard,
            }}
          />
          <View
            style={{
              width: dimensions[6],
              height: dimensions[6],
              borderRadius: dimensions[2],
              backgroundColor: colors.greenShades.matchRecCard,
            }}
          />
          <View
            style={{
              width: dimensions[6],
              height: dimensions[6],
              borderRadius: dimensions[2],
              backgroundColor: colors.greenShades.matchRecCard,
            }}
          />
          <View
            style={{
              width: dimensions[6],
              height: dimensions[6],
              borderRadius: dimensions[2],
              backgroundColor: colors.greenShades.matchRecCard,
            }}
          />
          <View
            style={{
              width: dimensions[6],
              height: dimensions[6],
              borderRadius: dimensions[2],
              backgroundColor: colors.greenShades.matchRecCard,
            }}
          />
        </View>
      </View>
    </View>
  );
};
