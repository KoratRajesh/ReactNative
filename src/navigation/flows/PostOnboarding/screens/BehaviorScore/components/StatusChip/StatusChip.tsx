// import { StyledText } from '@components';
// import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
// import { View } from 'react-native';

// const StatusChip = ({ status }: { status: string }) => {
//   const isGood = status === 'Good';
//   return (
//     <View
//       style={[
//         {
//           height: dimensions[4],
//           alignItems: 'center',
//           borderRadius: borderRadii.full,
//           borderWidth: borderWidths.thin,
//           paddingHorizontal: dimensions[1],
//         },
//         {
//           backgroundColor: isGood
//             ? colors.semantics.aquaGreenGreen_2
//             : colors.semantics.cinnamonRedRed_2,
//           borderColor: isGood
//             ? colors.semantics.aquaGreenGreen_1
//             : colors.semantics.cinnamonRedRed_1,
//         },
//       ]}
//     >
//       <StyledText
//         variant="c1-m"
//         style={{
//           color: isGood ? colors.semantics.typoGreen : colors.semantics.typoRed,
//         }}
//       >
//         {status}
//       </StyledText>
//     </View>
//   );
// };

// export default StatusChip;
