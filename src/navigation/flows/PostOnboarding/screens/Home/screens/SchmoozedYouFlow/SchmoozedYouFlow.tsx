import { createNativeStackNavigator } from '@react-navigation/native-stack';
import navigatorOptions from '@navigation/flows/navigatorOptions';

import { SchmoozedYouFlowStackParamList } from './types';
import { ReactToMatchScreen, SchmoozedYouMatchesScreen } from './screens';
import { useSchmoozedYouMatches } from '@hooks';
import { useSchmoozedYouTabVisit } from './screens/SchmoozedYouMatches/useSchmoozedYouTabVisit';

const SchmoozedYouStack =
  createNativeStackNavigator<SchmoozedYouFlowStackParamList>();

const SchmoozedYouFlow = () => {
  const { refetch } = useSchmoozedYouMatches();

  useSchmoozedYouTabVisit({
    fetchNewMatches: () => {
      refetch().then((data) => console.log(data.data?.pages[0]));
    },
  });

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
