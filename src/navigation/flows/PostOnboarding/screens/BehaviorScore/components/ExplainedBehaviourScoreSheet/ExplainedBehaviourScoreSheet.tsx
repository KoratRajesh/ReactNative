// import { colors } from '@foundation';
// import { View } from 'react-native';
// import styles from './styles';
// import { HighlightedText, LockIcon, StyledText } from '@components';
// import FastImage from '@d11/react-native-fast-image';
// import { useUserDetailsQuery } from '@hooks';

// const ExplainedBehaviourScoreSheet = () => {
//   const { data: userData } = useUserDetailsQuery({
//     select: (data) => ({
//       gender: data.gender,
//     }),
//   });
//   const info = `It’s a score based on your profile, swipes and chat behavior. It shows how real, respectful, and responsive you are.`;
//   return (
//     <View style={styles.wrapper}>
//       <FastImage
//         source={require('@images/behaviour-score/meter.webp')}
//         style={styles.meterIcon}
//       />
//       <View style={styles.infoWrapper}>
//         <StyledText variant="h3">{`What's a profile rating?`}</StyledText>
//         <HighlightedText
//           color={colors.primary.blueShadesBlue_4}
//           coloredWords={[]}
//           style={styles.highlightedText}
//           text={info}
//         />
//       </View>
//       <View style={styles.scoreLogicView}>
//         <StyledText style={styles.scoreLogicText} variant="b1-mi">
//           {userData?.gender === 'Male'
//             ? `Higher score = Higher chances of getting matched`
//             : `Higher score = Higher chance to get quality matches`}
//         </StyledText>
//       </View>
//       <View style={styles.privateTag}>
//         <LockIcon
//           color={colors.primary.blueShadesBlue_4}
//           size={12}
//           strokeWidth={2}
//         />
//         <StyledText style={styles.privateText} variant="b2-m">
//           This is private & not visible to your matches
//         </StyledText>
//       </View>
//     </View>
//   );
// };

// export default ExplainedBehaviourScoreSheet;
