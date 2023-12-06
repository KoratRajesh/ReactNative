import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { SuggestionScreen } from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { MatchSuggestionScreenStackParamList } from './types';

const MatchSuggestionScreenStack =
  createNativeStackNavigator<MatchSuggestionScreenStackParamList>();
const MatchSuggestionScreen = () => {
  return (
    <MatchSuggestionScreenStack.Navigator
      initialRouteName="SuggestionScreen"
      screenOptions={navigatorOptions}
    >
      <MatchSuggestionScreenStack.Screen
        component={SuggestionScreen}
        name="SuggestionScreen"
      />
    </MatchSuggestionScreenStack.Navigator>
  );
};

export default MatchSuggestionScreen;
