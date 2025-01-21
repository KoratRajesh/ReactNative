import { createNativeStackNavigator } from '@react-navigation/native-stack';
import navigatorOptions from '../../../navigatorOptions';
import { MpiScreenStackParamList } from './types';
import { PersonalityFTU, PersonalityInsightsHome } from './screens';

const MemePersonalityInsightsStack =
  createNativeStackNavigator<MpiScreenStackParamList>();

const MemePersonalityInsightsFlow = () => {
  return (
    <MemePersonalityInsightsStack.Navigator
      initialRouteName="PersonalityFTU"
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
    </MemePersonalityInsightsStack.Navigator>
  );
};

export default MemePersonalityInsightsFlow;
