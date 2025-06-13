import * as Updates from 'expo-updates';

import {
  ActivityIndicator,
  LogBox,
  PermissionsAndroid,
  Platform,
  StatusBar,
  UIManager,
  View,
} from 'react-native';
import React, { useEffect } from 'react';

import { AnalyticsManager } from '@managers';
import DeepLinking from '@navigation/DeepLinking';
import { EventEnum } from '@managers';
import { Navigator } from '@navigation';
import { Show } from '@components';
import { colors } from '@foundation';
import crashlytics from '@react-native-firebase/crashlytics';
import { useInit } from '@hooks';
import FaceComparisonExample from 'examples/FaceComparisonExample';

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
  useEffect(() => {
    console.log('Platform.Version', Platform.Version);
    async function requestGalleryPermission() {
      if (Platform.OS === 'android') {
        const permission = Platform.Version >= 33
          ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
          : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;
        console.log('permission', permission);
        const granted = await PermissionsAndroid.request(permission);
        console.log('Granted?', granted === PermissionsAndroid.RESULTS.GRANTED);
      }
    }
    requestGalleryPermission();
  }, []);
  return <FaceComparisonExample />;
  return (
    <>
      <View style={{ flex: 1, backgroundColor: colors.common.white }}>
        <StatusBar
          translucent
          backgroundColor={colors.common.transparent}
          barStyle="dark-content"
        />
        <Show
          when={isInitComplete}
          fallback={
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: colors.common.white,
              }}
            >
              <ActivityIndicator size="large" />
            </View>
          }
        >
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
