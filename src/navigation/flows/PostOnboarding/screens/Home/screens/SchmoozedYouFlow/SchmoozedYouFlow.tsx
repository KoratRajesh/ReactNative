import { createNativeStackNavigator } from '@react-navigation/native-stack';
import navigatorOptions from '@navigation/flows/navigatorOptions';

import { SchmoozedYouFlowStackParamList } from './types';
import { ReactToMatchScreen, SchmoozedYouMatchesScreen } from './screens';

const SchmoozedYouStack =
  createNativeStackNavigator<SchmoozedYouFlowStackParamList>();

const SchmoozedYouFlow = () => {
  return (
    <SchmoozedYouStack.Navigator
      initialRouteName="SchmoozedYouMatches"
      screenOptions={navigatorOptions}
    >
      <SchmoozedYouStack.Screen
        component={SchmoozedYouMatchesScreen}
        name="SchmoozedYouMatches"
      />
      <SchmoozedYouStack.Screen
        component={ReactToMatchScreen}
        name="ReactToMatch"
      />
    </SchmoozedYouStack.Navigator>
  );
};

export default SchmoozedYouFlow;
