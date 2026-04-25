// import { View } from 'react-native';
// import styles from './styles';
// import { HighlightedText } from '@components';
// import { GradientBorderCircle } from '../../../UserProfile/screens/UserProfileOverview/components';
// import { colors } from '@foundation';
// import { ScoreCheckListProps } from '../../types';

// const ScoreCheckListTile = ({
//   title: infoText,
//   score,
//   isGreen,
//   varient = 'grey',
//   highlightedWords,
// }: ScoreCheckListProps) => {
//   return (
//     <View style={[styles.wrapper, styles[`${varient}Bg`]]}>
//       <GradientBorderCircle
//         backgroundColor={colors.common.white}
//         isGreen={isGreen}
//         score={score}
//         textColor={
//           isGreen ? colors.semantics.aquaGreen : colors.semantics.cinnamonRed
//         }
//       />
//       <HighlightedText
//         color={colors.primary.blueShadesBlue_4}
//         colorVariant="b2-m"
//         coloredWords={highlightedWords}
//         normalColor={colors.typography.vampireBlack}
//         style={styles.infoText}
//         text={infoText}
//         variant="b2-m"
//       />
//     </View>
//   );
// };

// export default ScoreCheckListTile;
