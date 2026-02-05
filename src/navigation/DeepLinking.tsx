import * as Linking from 'expo-linking';

import { AnalyticsManager, EventEnum } from '@managers';
import { AppState, AppStateStatus } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import {
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import {
  TimeTrackerQueryData,
  getCachedSessionDetails,
  useFetchInitData,
  useSessionDetailMutation,
} from '@hooks';
import {
  addDeepLinkListener,
  getDataFromDeeplink,
  removeDeepLinkListener,
} from '@utils/deepLinkingUtils';

import { EmbraceNavigationTracker } from '@embrace-io/react-native-navigation';
import { EventRegister } from 'react-native-event-listeners';
import { QueryKeyGenerator } from '@utils';
import { logTimeOnMixpanel } from './helpers';
import { setNavigationRef } from './NavigationService';
import { useEmbrace } from '@embrace-io/react-native';
import { useQueryClient } from '@providers';
import useScreenFlowMapQuery from '@hooks/misc/useScreenFlowMapQuery';

// import Constants from 'expo-constants';
// import { Linking as RNLinking } from 'react-native';
// import { PostOnboardingFlowRoute } from './flows';

interface Props {
  children: ReactNode;
}

// const appDomain: string = Constants.expoConfig?.extra?.appDomain;
const prefix = Linking.createURL('/');

// TODO: Configure deep linking routes.
// const screens = {
//   Home: '*',
// } satisfies Partial<{
//   [T in PostOnboardingFlowRoute]: any;
// }>;

const linking = {
  // config: { screens },
  prefixes: ['schmooze://', prefix],
};
export type TimeRef = {
  time: number;
  name: string;
};

const DeepLinking = ({ children }: Props) => {
  useEmbrace({
    ios: {
      appId: '9TV2M',
      disableAutomaticViewCapture: true,
    },
  });
  const navigationRefVal = useNavigationContainerRef();
  const navigationRef = useRef(navigationRefVal);
  const queryClient = useQueryClient();
  const routeNameRef = useRef<TimeRef>({ name: '', time: 0 });
  const [hasError, setHasError] = useState(false);
  const { data: screenFlowMap } = useScreenFlowMapQuery({});
  // Set the navigation reference for global navigation
  useEffect(() => {
    setNavigationRef(navigationRefVal);
  }, [navigationRefVal]);
  useEffect(() => {
    if (hasError) {
      throw new Error(' CRASH: Route name not registered. Please check logs');
    }
  }, [hasError, screenFlowMap]);

  const { data } = useFetchInitData();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const appState = useRef(AppState.currentState);
  const { mutate } = useSessionDetailMutation({});
  const onReady = useCallback(() => {
    if (navigationRef.current && navigationRef.current.getCurrentRoute()) {
      routeNameRef.current = {
        name: navigationRef.current.getCurrentRoute()?.name || '',
        time: new Date().getTime(),
      };
    }
  }, []);
  const inValidateQuery = useCallback(() => {
    primitiveStorage.delete(MetaInfoStorageKeys.SessionTimeInfo);
  }, []);
  const handleAppStateChange = useCallback(
    (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        const currentTime = new Date().getTime();
        primitiveStorage.set(MetaInfoStorageKeys.SessionStartTime, currentTime);
        onReady();
        inValidateQuery();
        //send the cached session details to the backend
        const cached = getCachedSessionDetails();
        if (cached.length > 0) {
          AnalyticsManager.logEvent({
            eventType: EventEnum.SessionDetails,
            eventName: 'Cached sessions found',
            properties: {
              no_of_cached_sessions: cached.length,
            },
          });
          cached.forEach((sessionDetail) => {
            mutate({ ...sessionDetail, isRetry: true });
          });
        }
      }
      if (appState.current === 'active' && nextAppState === 'background') {
        logTimeOnMixpanel({
          lastScreen: routeNameRef.current.name,
          timeOfLastScreenEnter: routeNameRef.current.time,
          mutate,
          sendEventToBackend:
            data?.sendSessionTimeTrackingEventToBackend ?? true,
          sendEventToMixpanel:
            data?.sendSessionTimeTrackingEventToMixpanel ?? true,
        });
      }
    },
    [
      data?.sendSessionTimeTrackingEventToBackend,
      data?.sendSessionTimeTrackingEventToMixpanel,
      inValidateQuery,
      mutate,
      onReady,
    ]
  );
  useEffect(() => {
    const listener = AppState.addEventListener('change', handleAppStateChange);
    primitiveStorage.set(
      MetaInfoStorageKeys.SessionStartTime,
      new Date().getTime()
    );
    return () => {
      inValidateQuery();
      listener.remove();
    };
  }, [handleAppStateChange, inValidateQuery]);
  const onStateChange = useCallback(async () => {
    queryClient.setQueryData(QueryKeyGenerator.NavigationState(), {
      state: {
        ...navigationRef.current.getState(),
      },
    });
    const sessionId = AnalyticsManager.sessionId;
    const previousRouteName = routeNameRef.current?.name;
    const currentRouteName = navigationRef.current.getCurrentRoute()?.name;
    if (__DEV__ && screenFlowMap && !screenFlowMap[currentRouteName || '']) {
      console.error(
        `🚨 CRASH: Invalid route name "${currentRouteName}" - App will crash for debugging`
      );
      setHasError(true);
    }
    // currenly used for schmoozed you tab visit, since we need to read it on component mount, currentRouteName will give previous route name
    primitiveStorage.set(
      MetaInfoStorageKeys.LastRouteName,
      currentRouteName || ''
    );

    if (previousRouteName !== currentRouteName) {
      const timeOnLastScreen =
        new Date().getTime() - routeNameRef.current?.time;
      const prevData =
        primitiveStorage.getString(MetaInfoStorageKeys.SessionTimeInfo) ?? '{}';
      const prevDataObj: TimeTrackerQueryData = JSON.parse(prevData);
      const prevMap = prevDataObj?.timeSplitMap ?? {};
      const prevTime = prevMap[previousRouteName];
      const newTime = prevTime ? prevTime + timeOnLastScreen : timeOnLastScreen;
      const newData = {
        sessionId,
        totalTime: prevDataObj?.totalTime
          ? prevDataObj.totalTime + timeOnLastScreen
          : timeOnLastScreen,
        timeSplitMap: {
          ...prevMap,
          [previousRouteName]: newTime,
        },
        latestScreen: currentRouteName,
      };
      primitiveStorage.set(
        MetaInfoStorageKeys.SessionTimeInfo,
        JSON.stringify(newData)
      );
    }
    routeNameRef.current = {
      name: currentRouteName || '',
      time: new Date().getTime(),
    };
  }, [queryClient, screenFlowMap]);

  // saperate useeffect hook for Deep linking event listener
  useEffect(() => {
    const deepLinkListener = addDeepLinkListener((data: DeepLinkData) => {
      if (data?.type === 'chat' && data?.chatRoomId) {
        if (navigationRef.current) {
          const navigation = navigationRef.current;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (navigation as any).navigate('ChatMessages', {
            screen: 'NonCSChatMessagesList',
            params: {
              chatRoomId: data.chatRoomId,
              lastMessage: data.lastMessage || null,
              selectedTab: data.selectedTab,
            },
          });
        }
      } else if (data?.type === 'GenieSettings') {
        if (navigationRef.current) {
          const navigation = navigationRef.current;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (navigation as any).navigate('GenieSettings', {
            chatRoomId: data.chatRoomId,
          });
        }
      }
    });

    return () => {
      if (typeof deepLinkListener === 'string') {
        removeDeepLinkListener(deepLinkListener);
      }
    };
  }, []);
  const handleDeepLink = useCallback((result, componentId: string) => {
    if (!result || !result['type'] || !result.name) {
      return;
    }
    console.log('DeepLinking.tsx', result, componentId);
    const navigation = navigationRef.current;
    const { name, data } = result; //eslint-disable-line @typescript-eslint/no-unused-vars
    if (
      name?.toLowerCase() == 'howtouseschmooze' ||
      name?.toLowerCase() == 'howtoschmooze'
    ) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('BehaviorScore', {
        screen: 'HowToUseSchmooze',
        params: {
          ...data,
        },
      });
    } else if (name?.toLowerCase() === 'userprofileedit') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: {
          openCompletetionModal: data.openCompletetionModal ?? false,
          params: {
            ...data,
          },
        },
      });
    } else if (name?.toLowerCase() === 'verificationtodos') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('ProfileVerification', {
        screen: 'VerificationTodos',
        params: {
          ...data,
        },
      });
    } else if (name?.toLowerCase() === 'chatrooms') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('ChatList', {
        param: {
          ...data,
        },
      });
    } else if (name?.toLowerCase() === 'chats') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('ChatMessages', {
        screen: 'NonCSChatMessagesList',
        params: {
          chatRoomId: data.chatRoomId,
          lastMessage: data.lastMessage || null,
          selectedTab: data.selectedTab,
          ...data,
        },
      });
    } else if (name?.toLowerCase() === 'schmoozedyou') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('Home', {
        screen: 'SchmoozedYou',
        params: {
          ...data,
        },
      });
    } else if (name?.toLowerCase() === 'insights') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('MemePersonalityInsights', {
        screen: 'PersonalityInsightsHome',
        params: { ...data },
      });
    } else if (name?.toLowerCase() === 'shortcut') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('Home', {
        screen: 'Shortcut',
      });
    } else if (name?.toLowerCase() === 'matchprofile') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('MatchProfile', {
        screen: 'MatchProfile',
        params: { ...data },
      });
    } else if (name?.toLowerCase() === 'pricing') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      // (navigation as any).navigate('Monetization', {
      //   screen: 'Pricing',
      //   params: {
      //     groupType: 'ALL',
      //     isSwipeable: true,
      //     ...data,
      //   },
      // });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('Monetization', {
        screen: 'PremiumTiers',
        params: {
          groupType: 'SUBSCRIPTION_PLUS',
          source: 'Widget Deeplink',
        },
      });
    }
  }, []);
  //for backend driven deeplinks
  useEffect(() => {
    EventRegister.addEventListener(
      'deeplink',
      ({ url, componentId }: { url: string; componentId: string }) => {
        const result = getDataFromDeeplink(url);
        if (result['type'] == 'deeplink') {
          handleDeepLink(result, componentId);
        }
      }
    );
    return () => {
      EventRegister.removeAllListeners();
    };
  }, [handleDeepLink]);
  return (
    <NavigationContainer
      ref={navigationRefVal}
      linking={linking}
      onReady={onReady}
      onStateChange={onStateChange}
    >
      {/* <TouchableOpacity style={{height:200,width:200,backgroundColor:'red'}}
      onPress={()=>EventRegister.emit('deeplink',{url:'schmooze://pricing?filter="all"&showFilterNudge=true',componentId:'MatchProfile'})}
      >
        <StyledText>Go to</StyledText>
      </TouchableOpacity>  */}
      <EmbraceNavigationTracker
        ref={navigationRef}

        // screenAttributes={{

        // }}
      >
        {children}
      </EmbraceNavigationTracker>
    </NavigationContainer>
  );
};

export default DeepLinking;
