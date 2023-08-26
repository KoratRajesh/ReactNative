import { colors } from '@foundation';
import { useAuth, useUserDetailsQuery } from '@hooks';
import { NotificationManager } from '@managers';
import { useLocation } from '@navigation/flows/Blockers/hooks';
import { useNavigation } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { useCallback, useEffect } from 'react';
import { PostOnboardingFlowStackParamList } from '../../types';
import {
  InviteMemeSwipeScreen,
  ResultLoaderScreen,
  SwipeResultScreen,
  VideoFullScreen,
} from './Screens';

import { InviteFlowStackParamList } from './types';

type Props = NativeStackScreenProps<PostOnboardingFlowStackParamList>;

type NavigationProp = Props['navigation'];

const InviteFlowStack = createNativeStackNavigator<InviteFlowStackParamList>();

const InviteFlow = () => {
  const navigation = useNavigation<NavigationProp>();

  const authToken = useAuth((auth) => auth.token);
  const updateFCMToken = useCallback(async () => {
    const status = await NotificationManager.requestPermission();
    if (!authToken) {
      throw new Error('User not authenticated!');
    }

    await NotificationManager.updatePreferencesOnServer({
      isNotificationEnabled: status === 'GRANTED' ? true : false,
      authToken,
    });
  }, [authToken]);

  useEffect(() => {
    updateFCMToken();
  }, [updateFCMToken]);
  const { checkRouting, setCheckRouting } = useLocation();

  const { data: isWhitelistedUser } = useUserDetailsQuery({
    select: (data) => data.isWhitelistedUser,
    notifyOnChangeProps: ['data'],
  });

  console.log(navigation.getState());

  const checkWhitelistedRouting = useCallback(() => {
    if (checkRouting) {
      if (!navigation.getState()) return;
      setCheckRouting(false);
      if (isWhitelistedUser ?? true) {
        navigation.reset({
          index: 0,
          routes: [
            {
              name: 'Home',
            },
          ],
        });
      }
    }
  }, [checkRouting, isWhitelistedUser, navigation, setCheckRouting]);

  useEffect(() => {
    checkWhitelistedRouting();
  }, [checkWhitelistedRouting]);
  return (
    <InviteFlowStack.Navigator
      initialRouteName="MemeSwipe"
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: colors.transparent },
        orientation: 'portrait',
        freezeOnBlur: true,
      }}
    >
      <InviteFlowStack.Screen
        component={InviteMemeSwipeScreen}
        name="MemeSwipe"
      />
      <InviteFlowStack.Screen
        component={ResultLoaderScreen}
        name="ResultLoader"
        options={{ gestureEnabled: false }}
      />
      <InviteFlowStack.Screen
        component={SwipeResultScreen}
        name="SwipeResult"
        options={{ gestureEnabled: false }}
      />
      <InviteFlowStack.Screen
        component={VideoFullScreen}
        name="VideoFullScreen"
      />
    </InviteFlowStack.Navigator>
  );
};

export default InviteFlow;
