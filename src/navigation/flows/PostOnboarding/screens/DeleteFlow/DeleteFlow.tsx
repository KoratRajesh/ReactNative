import { BottomSheetProvider } from '@components';
import navigatorOptions from '@navigation/flows/navigatorOptions';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  DeleteReasonsScreen,
  FoundSomeoneScreen,
  FreshStartScreen,
} from './Screens';

import { DeleteFlowStackParamList } from './types';

const DeleteFlowStack = createNativeStackNavigator<DeleteFlowStackParamList>();

const DeletionFlow = () => {
  return (
    <BottomSheetProvider>
      <DeleteFlowStack.Navigator
        initialRouteName={'DeleteReasons'}
        screenOptions={navigatorOptions}
      >
        <DeleteFlowStack.Screen
          component={DeleteReasonsScreen}
          name="DeleteReasons"
        />
        <DeleteFlowStack.Screen
          component={FoundSomeoneScreen}
          name="FoundSomeone"
        />
        <DeleteFlowStack.Screen
          component={FreshStartScreen}
          name="FreshStart"
        />
      </DeleteFlowStack.Navigator>
    </BottomSheetProvider>
  );
};

export default DeletionFlow;
