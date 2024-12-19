import { createNativeStackNavigator } from '@react-navigation/native-stack';
import navigatorOptions from '@navigation/flows/navigatorOptions';

import { SchmoozedYouFlowStackParamList } from './types';
import { ReactToMatchScreen, SchmoozedYouMatchesScreen } from './screens';
import { useSchmoozedYouTabVisit } from './screens/SchmoozedYouMatches/useSchmoozedYouTabVisit';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

const SchmoozedYouStack =
  createNativeStackNavigator<SchmoozedYouFlowStackParamList>();

const SchmoozedYouFlow = () => {
  const queryClient = useQueryClient();

  useSchmoozedYouTabVisit({
    fetchNewMatches: () => {
      queryClient.invalidateQueries({
        queryKey: QueryKeyGenerator.SchmoozedYouBucketedMatches(),
        exact: true,
      });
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
// 749720
