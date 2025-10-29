import {
  BlockersFlow,
  LoginFlow,
  OnboardingFlow,
  PostOnboardingFlow,
} from './flows';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  Show,
} from '@components';
import { StorageKeys, primitiveStorage } from '@storage';
import {
  useAuth,
  useNoAuthForceUpdateVersion,
  useOnboardingStatus,
  useSignInStatus,
  useUpdateUserOnboardedStatus,
} from '@hooks';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ForceUpdateIntervention } from './flows/PostOnboarding/interventions';
import GlobalBlocker from './flows/Common/GlobalBlocker';
import LiveAIChat from './flows/PostOnboarding/screens/Home/screens/AIBotFlow/screens/LiveAIChat';
import Toast from 'react-native-toast-message';

const Navigator = () => {
  const { isSignedIn } = useSignInStatus();
  const { isOnboardingComplete } = useOnboardingStatus();
  const forceUpdateRef = useRef<BottomSheetRef>(null);
  // The onboarding status provided by the server.
  const updateOnboardingStatus = useUpdateUserOnboardedStatus();
  const finishOnboarding = () => updateOnboardingStatus(true);

  const [isAssasinBlocked, setIsAssasinBlocked] = useState(
    primitiveStorage.getBoolean(StorageKeys.IsAssasinBlocked) ?? false
  );

  // const swapOldAuthToken = useAuth((auth) => auth.swapOldAuthToken);

  const clearAuthData = useAuth((state) => state.clearAuthData);

  const showBlockerToast = (flow: 'assasin' | '401-blocked') => {
    Toast.show({
      type: 'warningToast',
      text1:
        flow === 'assasin'
          ? 'Due to suspicious activity, you have been disabled from using this app.'
          : 'You have been logged out of the app.',
    });
  };

  const onValueChangeListener = useCallback(
    async (key: string) => {
      switch (key) {
        case StorageKeys.Is401Blocked: {
          const is401Blocked =
            primitiveStorage.getBoolean(StorageKeys.Is401Blocked) ?? false;
          if (is401Blocked) {
            clearAuthData();
            showBlockerToast('401-blocked');
          }
          break;
        }
        case StorageKeys.IsAssasinBlocked: {
          const isAssasinBlocked =
            primitiveStorage.getBoolean(StorageKeys.IsAssasinBlocked) ?? false;
          setIsAssasinBlocked(isAssasinBlocked);
          if (isAssasinBlocked) {
            showBlockerToast('assasin');
          }
          break;
        }
        case StorageKeys.RotateRefreshToken: {
          // const rotateRefreshToken =
          //   primitiveStorage.getBoolean(StorageKeys.RotateRefreshToken) ??
          //   false;
          // if (rotateRefreshToken && !isRefreshingToken.current) {
          //   isRefreshingToken.current = true;
          //   primitiveStorage.set(StorageKeys.RotateRefreshToken, false);
          //   await refreshAuthToken({});
          //   isRefreshingToken.current = false;
          // }
          break;
        }
        default:
          break;
      }
    },
    [clearAuthData]
  );

  // useEffect(() => {
  //   const refreshToken = primitiveStorage.getString(StorageKeys.RefreshToken);
  //   if (!refreshToken && isSignedIn) {
  //     swapOldAuthToken();
  //   }
  // }, [isSignedIn, swapOldAuthToken]);

  useEffect(() => {
    const listener = primitiveStorage.addOnValueChangedListener(
      onValueChangeListener
    );

    return () => {
      listener.remove();
    };
  }, [onValueChangeListener]);

  const { data: forceUpdateData } = useNoAuthForceUpdateVersion();

  useEffect(() => {
    if (forceUpdateData?.show && !__DEV__) {
      forceUpdateRef.current?.present();
    }
  }, [forceUpdateData]);

  return (
    <BottomSheetProvider>
      <Show fallback={<GlobalBlocker />} when={!isAssasinBlocked}>
        <>
          <Show fallback={<LoginFlow />} when={isSignedIn}>
            <Show
              when={!isOnboardingComplete}
              fallback={
                <BlockersFlow>
                  <LiveAIChat />
                </BlockersFlow>
              }
            >
              <OnboardingFlow onComplete={finishOnboarding} />
            </Show>
          </Show>
          <BottomSheet
            ref={forceUpdateRef}
            autoClose={false}
            enableDismissOnClose={false}
            enableHandlePanningGesture={false}
            enablePanDownToClose={false}
            pressBehaviour={'none'}
          >
            <ForceUpdateIntervention
              header={forceUpdateData?.header ?? ''}
              moreText={forceUpdateData?.moreText ?? ''}
            />
          </BottomSheet>
        </>
      </Show>
    </BottomSheetProvider>
  );
};

export default Navigator;
