// import { View } from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { ScrollView } from 'react-native-gesture-handler';
// import { StackActions } from '@react-navigation/native';

// import { BottomSheetProvider, ScreenFrame } from '@components';
// import { dimensions, gradients } from '@foundation';
// import { useMemeTaggingData } from '@hooks';

// import { CategorySection, Header, MemeInfo } from './components';
// import { Props } from './types';
// import styles from './styles';
// import { AnalyticsManager, EventEnum } from '@managers';
// import { Group } from '@api/v3/ugc/types';

// const SpecificSeedsScreen = ({ navigation, route }: Props) => {
//   const { data: currentMeme } = useMemeTaggingData({
//     select: (data) => data.currentMeme,
//   });

//   const { top } = useSafeAreaInsets();
//   const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
//   const onPressSave = () => {
//     if (currentMeme) {
//       navigation.dispatch(StackActions.pop(2));
//       const groups: Group[] = [];
//       currentMeme.categories.forEach((category) => {
//         category.groups.forEach((group) => {
//           groups.push(group);
//         });
//       });
//       AnalyticsManager.logEvent({
//         eventType: EventEnum.UGCGroupScreen,
//         eventName: 'Save Button',
//         properties: {
//           groups,
//         },
//       });
//     }
//   };

//   return (
//     <BottomSheetProvider>
//       <ScreenFrame colors={gradients.primaryWhite}>
//         <View style={[styles.wrapper, wrapperStyles]}>
//           <Header onPressSave={onPressSave} />
//           <ScrollView
//             contentContainerStyle={{ marginTop: 8, gap: 28, paddingBottom: 32 }}
//             showsVerticalScrollIndicator={false}
//           >
//             <MemeInfo
//               imageUri={route.params.imageUri}
//               mime={route.params.mime}
//             />
//             <View style={{ gap: 24 }}>
//               {currentMeme
//                 ? Array.from(currentMeme.categories.keys()).map(
//                     (categoryId) => (
//                       <CategorySection
//                         key={categoryId}
//                         categoryId={categoryId}
//                       />
//                     )
//                   )
//                 : null}
//             </View>
//           </ScrollView>
//         </View>
//       </ScreenFrame>
//     </BottomSheetProvider>
//   );
// };
// export default SpecificSeedsScreen;
