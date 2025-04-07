import {
  AllPersonalityInsightsCards,
  FirstPersonalityInsights,
  PersonalityFTU,
  PersonalityInsightsHome,
} from './screens';

import { MpiScreenStackParamList } from './types';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import navigatorOptions from '../../../navigatorOptions';

const MemePersonalityInsightsStack =
  createNativeStackNavigator<MpiScreenStackParamList>();

const MemePersonalityInsightsFlow = () => {
  return (
    <MemePersonalityInsightsStack.Navigator
      initialRouteName="PersonalityInsightsHome"
      screenOptions={navigatorOptions}
    >
      <MemePersonalityInsightsStack.Screen
        component={PersonalityFTU}
        name="PersonalityFTU"
        options={{
          animation: 'fade_from_bottom',
          animationDuration: 300,
        }}
      />
      <MemePersonalityInsightsStack.Screen
        component={PersonalityInsightsHome}
        name="PersonalityInsightsHome"
      />
      <MemePersonalityInsightsStack.Screen
        component={FirstPersonalityInsights}
        name="FirstPersonalityInsights"
      />
      <MemePersonalityInsightsStack.Screen
        component={AllPersonalityInsightsCards}
        name="AllPersonalityInsightsCards"
      />
    </MemePersonalityInsightsStack.Navigator>
  );
};

export default MemePersonalityInsightsFlow;
