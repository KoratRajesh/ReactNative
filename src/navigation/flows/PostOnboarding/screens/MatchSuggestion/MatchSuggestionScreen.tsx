import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { MatchScreenFUE, SuggestionScreen } from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { MatchSuggestionScreenStackParamList } from './types';
import { useFetchInitData } from '@hooks';

const MatchSuggestionScreenStack =
  createNativeStackNavigator<MatchSuggestionScreenStackParamList>();
const MatchSuggestionScreen = () => {
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const initialRoute = config?.matchFUEShown
    ? 'SuggestionScreen'
    : 'MatchScreenFUE';
  return (
    <MatchSuggestionScreenStack.Navigator
      initialRouteName={initialRoute}
      screenOptions={navigatorOptions}
    >
      <MatchSuggestionScreenStack.Screen
        component={SuggestionScreen}
        name="SuggestionScreen"
        options={{ gestureEnabled: false }}
      />
      <MatchSuggestionScreenStack.Screen
        component={MatchScreenFUE}
        name="MatchScreenFUE"
      />
    </MatchSuggestionScreenStack.Navigator>
  );
};

export default MatchSuggestionScreen;
