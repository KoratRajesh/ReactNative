import { BottomSheetProvider } from '@components';
import navigatorOptions from '@navigation/flows/navigatorOptions';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  DeleteReasonsScreen,
  FeedbackScreen,
  FoundSomeoneScreen,
  FreshStartLoaderScreen,
  FreshStartScreen,
  NeedABreakScreen,
  NoGoodMatchesScreen,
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
        <DeleteFlowStack.Screen
          component={NeedABreakScreen}
          name="NeedABreak"
        />
        <DeleteFlowStack.Screen
          component={NeedABreakScreen}
          name="MatchesNotResponding"
        />
        <DeleteFlowStack.Screen
          component={NoGoodMatchesScreen}
          name="NoGoodMatches"
        />

        {/* <DeleteFlowStack.Screen component={FeedbackScreen} name="NoGoodMemes" /> */}
        <DeleteFlowStack.Screen component={FeedbackScreen} name="Feedback" />
        {/* <DeleteFlowStack.Screen component={FeedbackScreen} name="Bugs" /> */}
        {/* <DeleteFlowStack.Screen component={NeedABreakScreen} name="Others" /> */}
        <DeleteFlowStack.Screen
          component={FreshStartLoaderScreen}
          name="FreshStartLoader"
        />
      </DeleteFlowStack.Navigator>
    </BottomSheetProvider>
  );
};

export default DeletionFlow;
