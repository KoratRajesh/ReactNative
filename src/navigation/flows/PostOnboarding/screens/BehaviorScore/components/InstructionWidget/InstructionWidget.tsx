// import { ArrowIcon, StyledText } from '@components';
// import FastImage, { Source } from '@d11/react-native-fast-image';
// import { colors } from '@foundation';
// import { LinearGradient } from 'expo-linear-gradient';
// import { Pressable, View } from 'react-native';
// import { useNavigation } from '@react-navigation/native';
// import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';
// import LottieView from 'lottie-react-native';
// import styles from './styles';
// import { FlatList } from 'react-native-gesture-handler';
// import { BoostScorActionType } from '../../types';
// import { PreferenceTypes } from '../../../Preferences/types';
// import { AnalyticsManager, EventEnum } from '@managers';

// type InstructionWidgetProps = {
//   heading: string;
//   items: item[];
//   onTapAction?: () => void;
// };
// type item = {
//   title: string;
//   description: string;
//   icon: Source;
//   action: BoostScorActionType;
// };

// const InstructionWidget = ({
//   heading,
//   items,
//   onTapAction,
// }: InstructionWidgetProps) => {
//   const navigation = useNavigation<PostOnboardingNavigationProp>();

//   const sendEvent = (section: string) => {
//     AnalyticsManager.logEvent({
//       eventType: EventEnum.BehaviourScore,
//       eventName: 'Quick action',
//       properties: {
//         section,
//       },
//     });
//   };

//   const navigateToProfileEdit = (item: item) => {
//     if (!item) return;
//     sendEvent(item.action);
//     if (item.action === BoostScorActionType.updateProfile) {
//       navigation.navigate('UserProfile', {
//         screen: 'UserProfileEdit',
//         params: {
//           openCompletetionModal: true,
//         },
//       });
//     } else if (item.action === BoostScorActionType.uploadPhotos) {
//       navigation.navigate('UserProfile', {
//         screen: 'UserProfileEdit',
//         params: {
//           addPhoto: true,
//         },
//       });
//     } else if (item.action === BoostScorActionType.verifyProfile) {
//       navigation.navigate('UserProfile', {
//         screen: 'UserProfileEdit',
//         params: {
//           scrollToSection: 'verify',
//         },
//       });
//     } else if (item.action === BoostScorActionType.ageRange) {
//       navigation.navigate('Preferences', {
//         preference: PreferenceTypes.MATCH_PREFERENCE,
//         scrollToPauseAccount: false,
//       });
//     } else if (item.action === BoostScorActionType.swipeMemes) {
//       navigation.navigate('Home', { screen: 'MemeSwipe' });
//     }
//     if (onTapAction) onTapAction();
//   };

//   const renderItem = ({ item, index }: { item: item; index: number }) => {
//     if (!item) {
//       return null;
//     }
//     return (
//       <>
//         <Pressable
//           key={index + item.title}
//           style={styles.itemContainer}
//           onPress={() => navigateToProfileEdit(item)}
//         >
//           <View style={styles.itemContent}>
//             <FastImage
//               resizeMode="contain"
//               source={item.icon}
//               style={styles.itemIcon}
//             />
//             <StyledText style={styles.itemTitle} variant="b1-m">
//               {item.title}
//             </StyledText>
//             <View style={styles.pipe} />
//             <StyledText style={styles.itemDescription} variant="b2">
//               {`${item.description} points`}
//             </StyledText>
//           </View>
//           <ArrowIcon color={colors.background.tidalGreen} />
//         </Pressable>
//         <View style={styles.divider} />
//       </>
//     );
//   };

//   return (
//     <View style={styles.wrapper}>
//       <LottieView
//         autoPlay
//         loop
//         source={require('@assets/lottie/behaviour-score/boost-score.json')}
//         style={styles.lottieAnimation}
//       />
//       <View style={styles.container}>
//         <LinearGradient
//           colors={['#0E5E91', '#0D3B5C']}
//           style={styles.linearGradient}
//         />
//         <StyledText style={styles.heading} variant="h4">
//           {heading}
//         </StyledText>
//         <FlatList
//           contentContainerStyle={styles.listWrapper}
//           data={items}
//           renderItem={renderItem}
//           scrollEnabled={false}
//           showsVerticalScrollIndicator={false}
//         />
//       </View>
//     </View>
//   );
// };

// export default InstructionWidget;
