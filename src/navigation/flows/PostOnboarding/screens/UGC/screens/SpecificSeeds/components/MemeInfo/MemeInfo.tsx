// import { Pressable, View } from 'react-native';
// import type { Props } from './types';
// import FastImage from '@d11/react-native-fast-image';
// import { AnimatedModal, Show, StyledText } from '@components';
// import styles from './styles';
// import { useEffect, useState } from 'react';
// import { useNavigation } from '@react-navigation/native';
// import { SpecificSeedsNavigationProp } from '../../types';
// import { colors } from '@foundation';
// import { Image } from 'react-native';

// const MemeInfo = ({ imageUri, mime }: Props) => {
//   const navigation = useNavigation<SpecificSeedsNavigationProp>();
//   const isVideo = mime === 'video/mp4';
//   const onPressItem = () => {
//     if (!isVideo) {
//       setIsModalVisible(true);
//     } else {
//       const meme = {
//         bookmark: true,
//         id: 0,
//         shareUrl: imageUri,
//         type: 'video' as 'image' | 'video',
//         url: imageUri,
//         ugcMemeId: 0,
//         screen: 'UGC meme tag Screen',
//       };

//       navigation.navigate('Shared', {
//         screen: 'SingleMeme',
//         params: {
//           meme: meme,
//         },
//       });
//     }
//   };

//   useEffect(() => {
//     const listener = navigation.addListener('beforeRemove', (e) => {
//       if (e.data.action.type === 'GO_BACK' || e.data.action.type === 'POP') {
//         setIsModalVisible(false);
//       }
//     });
//     return listener;
//   }, [navigation]);

//   const [isModalVisible, setIsModalVisible] = useState(false);
//   return (
//     <>
//       <Pressable style={styles.wrapper} onPress={onPressItem}>
//         <Show
//           when={!isVideo}
//           fallback={
//             <Image
//               resizeMode="cover"
//               source={{ uri: imageUri }}
//               style={styles.memeImage}
//             />
//           }
//         >
//           <FastImage source={{ uri: imageUri }} style={styles.memeImage} />
//         </Show>
//         <View style={styles.textGroup}>
//           <StyledText variant="h4">What is this meme about?</StyledText>
//           <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
//             Select upto 3 categories
//           </StyledText>
//         </View>
//       </Pressable>
//       <Show when={isModalVisible}>
//         <AnimatedModal
//           uri={imageUri}
//           onClose={() => setIsModalVisible(false)}
//         />
//       </Show>
//     </>
//   );
// };

// export default MemeInfo;
