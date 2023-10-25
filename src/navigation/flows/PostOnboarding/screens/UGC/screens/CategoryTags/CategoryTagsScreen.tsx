import { colors, dimensions } from '@foundation';
import { CategoryList, Header, MemeInfo } from './components';
import { ScreenFrame } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type Props } from './types';

const CategoryTagsScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const onPressNext = () => {
    navigation.navigate('SpecificSeeds', { imageUri: route.params.imageUri });
  };
  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <Header onPressNext={onPressNext} />
        <View style={styles.innerWrapper}>
          <MemeInfo imageUri={route.params.imageUri} />
          <CategoryList />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default CategoryTagsScreen;

// import { colors } from '@foundation';
// import { useState, useRef, useEffect } from 'react';
// import {
//   Animated,
//   Dimensions,
//   FlatList,
//   Image,
//   LayoutAnimation,
//   Modal,
//   PanResponder,
//   StyleSheet,
//   TouchableOpacity,
//   View,
// } from 'react-native';

// const { width, height } = Dimensions.get('screen');

// const data = Array.from({ length: 20 }, (_, i) => i + 1);

// const ItemPopup1 = () => {
//   const [layoutData, setLayoutData] = useState(null);

//   return (
//     <View>
//       <FlatList
//         contentContainerStyle={{ paddingVertical: 20 }}
//         data={data}
//         keyExtractor={(item) => item.toString()}
//         numColumns={2}
//         renderItem={() => (
//           <RenderItem toggleModal={(data) => setLayoutData(data)} />
//         )}
//       />
//       {layoutData !== null && <ModalView close={() => setLayoutData(null)} />}
//     </View>
//   );
// };

// const ModalView = ({ close }) => {
//   const animtion = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
//   const [expanded, setExpanded] = useState(false);

//   useEffect(() => {
//     setTimeout(() => {
//       LayoutAnimation.easeInEaseOut();
//       setExpanded(true);
//     }, 10);
//   }, []);

//   const onRequestClose = () => {
//     LayoutAnimation.configureNext(
//       LayoutAnimation.create(
//         10,
//         LayoutAnimation.Types.easeInEaseOut,
//         LayoutAnimation.Properties.opacity
//       ),
//       () => {
//         close();
//       }
//     );
//     setExpanded(false);
//   };

//   const panResponder = useRef(
//     PanResponder.create({
//       onStartShouldSetPanResponder: () => true,
//       onPanResponderMove: Animated.event([null, { dy: animtion.y }], {
//         useNativeDriver: false,
//       }),
//       onPanResponderRelease: (_, gestureState) => {
//         console.log({ bt: gestureState.vy });
//         if (Math.abs(gestureState.vy) > 0.5) {
//           reset(true, gestureState.vy > 0);
//         } else {
//           reset(false, false);
//         }
//       },
//       onPanResponderTerminate: () => {
//         reset(false, false);
//       },
//     })
//   ).current;

//   const reset = (closeModal, down) => {
//     console.log({ closeModal, down });
//     Animated.spring(animtion, {
//       toValue: { x: 0, y: closeModal ? height * (down ? 1 : -1) : 0 },
//       bounciness: 0,
//       useNativeDriver: true,
//     }).start();
//     if (closeModal) {
//       setTimeout(() => {
//         close();
//       }, 100);
//     }
//   };

//   return (
//     <Modal transparent visible onRequestClose={onRequestClose}>
//       <View style={styles.center} {...panResponder.panHandlers}>
//         {expanded ? (
//           <Animated.View
//             style={[StyleSheet.absoluteFill, { backgroundColor: colors.black }]}
//           />
//         ) : null}
//         <Animated.View
//           style={[
//             expanded
//               ? {
//                   aspectRatio: 1,
//                   width: '100%',
//                   alignItems: 'center',
//                 }
//               : null,
//             {
//               overflow: 'hidden',
//               transform: animtion.getTranslateTransform(),
//             },
//           ]}
//         >
//           <Image
//             resizeMode="cover"
//             style={styles.fill}
//             source={{
//               uri: 'https://images.pexels.com/photos/1172064/pexels-photo-1172064.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500',
//             }}
//           />
//         </Animated.View>
//       </View>
//     </Modal>
//   );
// };

// const RenderItem = ({ toggleModal }) => {
//   const itemRef = useRef<TouchableOpacity>(null);

//   const onPress = () => {
//     itemRef.current?.measure((x, y, _width, _height) => {
//       toggleModal({
//         x,
//         y,
//         _width,
//         _height,
//       });
//     });
//   };

//   return (
//     <View style={styles.item}>
//       <TouchableOpacity
//         ref={itemRef}
//         activeOpacity={0.7}
//         style={{ flex: 1, backgroundColor: '#ddd' }}
//         onLongPress={onPress}
//         onPress={onPress}
//       >
//         <Image
//           resizeMode="cover"
//           style={styles.fill}
//           source={{
//             uri: 'https://images.pexels.com/photos/1172064/pexels-photo-1172064.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500',
//           }}
//         />
//       </TouchableOpacity>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   center: {
//     alignItems: 'center',
//     flex: 1,
//     justifyContent: 'center',
//   },
//   fill: {
//     aspectRatio: 1,
//     position: 'absolute',
//     width: '100%',
//   },
//   item: {
//     flex: 1,
//     height: width / 2,
//     padding: 3,
//   },
// });

// export default ItemPopup1;
