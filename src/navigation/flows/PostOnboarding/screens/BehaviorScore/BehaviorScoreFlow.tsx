import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BehaviorScoreScreenStackParamList } from './types';
import navigatorOptions from '@navigation/flows/navigatorOptions';
import { BehaviorScoreHome, RecentScoreImpact } from './screens';

const BehaviorScoreStack =
  createNativeStackNavigator<BehaviorScoreScreenStackParamList>();

const BehaviorScoreFlow = () => {
  return (
    <BehaviorScoreStack.Navigator
      initialRouteName="BehaviorScoreHome"
      screenOptions={navigatorOptions}
    >
      <BehaviorScoreStack.Screen
        component={BehaviorScoreHome}
        name="BehaviorScoreHome"
      />
      <BehaviorScoreStack.Screen
        component={RecentScoreImpact}
        name="RecentScoreImpact"
      />
    </BehaviorScoreStack.Navigator>
  );
};

export default BehaviorScoreFlow;
