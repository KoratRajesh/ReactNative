// import { BaseButton, ScreenFrame, StyledText, UploadIcon } from '@components';
// import { borderRadii, colors, dimensions } from '@foundation';
// import { Pressable, View } from 'react-native';
// import FastImage from 'react-native-fast-image';

// const RejectedPhotoUploadScreen = ({ navigation, route }: Props) => {
//   const navigateToCSChatRoom = () => {};

//   return (
//     <ScreenFrame>
//       <View
//         style={{
//           backgroundColor: colors.paleBlue,
//           borderRadius: 12,
//           width: '100%',
//           gap: dimensions[4],
//           padding: dimensions[4],
//           alignSelf: 'center',
//         }}
//       >
//         <FastImage
//           source={{
//             uri: route.params.photoUrl,
//           }}
//           style={{
//             borderRadius: borderRadii['full'],
//             height: 160,
//             width: 160,
//           }}
//         />
//         <StyledText variant="h3">{`Your photos don't follow Schmooze Guidelines`}</StyledText>
//         <StyledText variant="b1-m">
//           Upload a photo of your real face! Help us keep Schmooze safe &
//           authentic!
//         </StyledText>
//         <View
//           style={{
//             width: '100%',
//           }}
//         >
//           <BaseButton icon={<UploadIcon />} label="Upload your photo" />
//         </View>
//       </View>
//       <Pressable
//         style={{
//           aspectRatio: 1 / 1,

//           bottom: dimensions[2],
//           elevation: 10,

//           height: dimensions[13],
//           position: 'absolute',
//           right: dimensions[3],
//         }}
//         onPress={navigateToCSChatRoom}
//       >
//         <FastImage
//           resizeMode="contain"
//           source={require('@images/common/schmooze-boo-button.webp')}
//           style={{
//             flex: 1,
//             height: dimensions[16],
//           }}
//         />
//       </Pressable>
//     </ScreenFrame>
//   );
// };

// export default RejectedPhotoUploadScreen;
