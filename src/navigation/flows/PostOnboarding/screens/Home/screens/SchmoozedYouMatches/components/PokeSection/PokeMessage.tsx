// import { AnalyticsManager, EventEnum } from '@managers';
// import { BotIcon, PrimaryButton, RefreshIcon, StyledText } from '@components';
// import Carousel, {
//   ICarouselInstance,
//   TCarouselProps,
// } from 'react-native-reanimated-carousel';
// import {
//   Dimensions,
//   Keyboard,
//   TextInput,
//   TouchableOpacity,
//   View,
// } from 'react-native';
// import React, {
//   ComponentType,
//   ForwardRefExoticComponent,
//   RefAttributes,
//   useCallback,
//   useEffect,
//   useRef,
//   useState,
// } from 'react';
// import { colors, dimensions } from '@foundation';
// import { gradientColors, gradientProps, styles } from './styles';
// import {
//   useAIPokeComplimentQuery,
//   useFetchInitData,
//   useInitDataMutation,
// } from '@hooks';

// import AnimatedLottieView from 'lottie-react-native';
// import FastImage from '@d11/react-native-fast-image';
// import { LinearGradient } from 'expo-linear-gradient';
// import { NativeViewGestureHandlerProps } from 'react-native-gesture-handler';
// import { TextInputProps } from 'react-native';

// const WINDOW_WIDTH = Dimensions.get('window').width;
// const PokeMessage = React.memo(
//   ({
//     onSend,
//     otherUserId,
//   }: {
//     onSend: (text: string) => void;
//     otherUserId: number;
//   }) => {
//     const { mutate: initDataMutation } = useInitDataMutation();
//     const { data: configData } = useFetchInitData();
//     const inputRefs = useRef<
//       | ForwardRefExoticComponent<
//           TextInputProps &
//             NativeViewGestureHandlerProps &
//             RefAttributes<ComponentType<unknown>>
//         >
//       | null[]
//     >([]);
//     const carouselRef = useRef<(TCarouselProps & ICarouselInstance) | null>(
//       null
//     );
//     const [carouselIndex, setCarouselIndex] = useState(0);
//     const { data: pokeSuggestions, isLoading } = useAIPokeComplimentQuery({
//       otherUserId: otherUserId,
//       enabled: !!otherUserId,
//     });
//     const [retryCount, setRetryCount] = useState(1);
//     const [inputTextList, setInputTextList] = useState<string[]>([]);
//     const [keyboardHeight, setKeyboardHeight] = useState(0);
//     useEffect(() => {
//       let messages: string[] = [];
//       for (let i = 0; i < retryCount - 1; i++) {
//         messages.push(inputTextList[i]);
//       }
//       if (pokeSuggestions?.compliments?.length) {
//         messages = [
//           ...messages,
//           ...(pokeSuggestions?.compliments
//             .slice(messages.length, retryCount)
//             .map((item: { message: string }) => item?.message || '') || []),
//         ];
//       }
//       setInputTextList(messages);
//       // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [pokeSuggestions?.compliments, retryCount]);
//     const onChangeText = useCallback(
//       (text: string) => {
//         setInputTextList((prevList) => {
//           const newList = [...prevList];
//           newList[carouselIndex] = text;
//           return newList;
//         });
//       },
//       [carouselIndex]
//     );
//     const renderItem = useCallback(
//       ({ item, index }: { item: string; index: number }) => {
//         return (
//           <View style={styles.inputWrap}>
//             <TextInput
//               key={`${index}`}
//               ref={(ref) => {
//                 if (inputRefs.current) {
//                   inputRefs.current[index] = ref;
//                 }
//               }}
//               multiline
//               autoCapitalize="none"
//               autoCorrect={false}
//               autoFocus={index === carouselIndex}
//               maxLength={200}
//               placeholder=""
//               style={styles.input}
//               value={item}
//               onChangeText={onChangeText}
//             />
//           </View>
//         );
//       },
//       [carouselIndex, onChangeText]
//     );
//     useEffect(() => {
//       const keyboardShowListener = Keyboard.addListener(
//         'keyboardDidShow',
//         (event) => {
//           const { height: keyboardHeight } = event.endCoordinates;
//           setKeyboardHeight(keyboardHeight);
//         }
//       );
//       const keyboardHideListener = Keyboard.addListener(
//         'keyboardDidHide',
//         () => {
//           setKeyboardHeight(0);
//         }
//       );
//       return () => {
//         keyboardShowListener.remove();
//         keyboardHideListener.remove();
//       };
//     }, []);
//     const onSnapToItem = useCallback((index: number) => {
//       setCarouselIndex(index);
//       setTimeout(() => {
//         inputRefs.current?.[index]?.focus();
//       }, 100);
//     }, []);
//     return (
//       <View
//         style={[styles.pokeMessageContent, { paddingBottom: keyboardHeight }]}
//       >
//         <StyledText
//           style={{ textAlign: 'center', marginBottom: dimensions[5] }}
//           variant="h3"
//         >
//           Get AI’s help to Poke
//         </StyledText>
//         <LinearGradient
//           colors={gradientColors.pokeMessage}
//           {...gradientProps.pokeMessage}
//           style={styles.pokeMessageGradient}
//         >
//           <View style={styles.pokeMessageHeader}>
//             <BotIcon
//               color={colors.greenShades.gShadesGreen_10}
//               size={dimensions[5]}
//             />
//             <StyledText style={styles.pokeMessageHeaderText} variant="b2-m">
//               Schmooze AI
//             </StyledText>
//           </View>
//           <View style={{ gap: dimensions[3] }}>
//             {inputTextList?.length > 0 ? (
//               <>
//                 <Carousel
//                   ref={carouselRef}
//                   pagingEnabled
//                   data={inputTextList}
//                   defaultIndex={0}
//                   height={95}
//                   loop={false}
//                   renderItem={renderItem}
//                   style={{ marginTop: dimensions[3] }}
//                   testID={'test'}
//                   width={WINDOW_WIDTH - 48}
//                   onSnapToItem={onSnapToItem}
//                 />
//                 {inputTextList.length > 1 && (
//                   <View
//                     style={{
//                       width: '100%',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       flexDirection: 'row',
//                       alignSelf: 'center',
//                     }}
//                   >
//                     {new Array(inputTextList.length).fill(0).map((_, index) => {
//                       if (index === carouselIndex) {
//                         return (
//                           <View
//                             key={index}
//                             style={{
//                               width: 6,
//                               height: 6,
//                               borderRadius: 3,
//                               backgroundColor:
//                                 colors.greenShades.gShadesGreen_9,
//                               marginRight: dimensions[1],
//                             }}
//                           />
//                         );
//                       }
//                       return (
//                         <View
//                           key={index}
//                           style={{
//                             width: 4,
//                             height: 4,
//                             borderRadius: 2,
//                             backgroundColor: colors.common.white_50,
//                             marginRight: dimensions[1],
//                           }}
//                         />
//                       );
//                     })}
//                   </View>
//                 )}
//               </>
//             ) : (
//               <View
//                 style={[
//                   styles.pokeMessageTextInput,
//                   { marginTop: dimensions[3] },
//                 ]}
//               >
//                 <AnimatedLottieView
//                   autoPlay
//                   cacheComposition
//                   loop
//                   source={require('@lottie/match-recommendation/ai-text-shimmer.json')}
//                   style={styles.shimmerLottie}
//                 />
//               </View>
//             )}
//           </View>
//         </LinearGradient>
//         <View style={styles.pokeMessageFooter}>
//           <View style={styles.pokeMessageFooterSpacer} />
//           {retryCount < pokeSuggestions?.compliments?.length && (
//             <TouchableOpacity
//               disabled={retryCount === pokeSuggestions?.compliments?.length}
//               style={[
//                 styles.pokeMessageRetrySection,
//                 {
//                   opacity:
//                     retryCount == pokeSuggestions?.compliments?.length
//                       ? 0.5
//                       : 1,
//                 },
//               ]}
//               onPress={() => {
//                 setRetryCount((prev) => prev + 1);
//                 setTimeout(() => {
//                   carouselRef.current?.next();
//                   AnalyticsManager.logEvent({
//                     eventType: EventEnum.MatchesTab,
//                     eventName: 'Ask AI- Retry Button',
//                     properties: {
//                       retries: retryCount,
//                     },
//                   });
//                 }, 1000);
//               }}
//             >
//               <StyledText style={styles.pokeMessageRetryText} variant="b1-m">
//                 Retry
//               </StyledText>
//               <View style={{ marginTop: dimensions[1] }}>
//                 <RefreshIcon
//                   color={colors.background.tidalGreen}
//                   size={dimensions[4]}
//                 />
//               </View>
//             </TouchableOpacity>
//           )}
//           <View style={styles.pokeMessageButtonSpacer} />
//           {!isLoading && (
//             <PrimaryButton
//               borderWidth={0}
//               iconPosition="right"
//               label="Send Poke"
//               size="md"
//               icon={
//                 <FastImage
//                   source={require('@images/poke/poke.webp')}
//                   style={styles.pokeIcon}
//                 />
//               }
//               onPress={() => {
//                 AnalyticsManager.logEvent({
//                   eventType: EventEnum.MatchesTab,
//                   eventName: 'Ask AI- Send Poke',
//                   properties: {
//                     option_index: carouselIndex + 1,
//                   },
//                 });
//                 initDataMutation({
//                   poke: {
//                     previousPokeDate: Date.now(),
//                     showPokeIntro:
//                       configData?.userAppConfig?.poke?.showPokeIntro ?? false,
//                   },
//                 });
//                 onSend(inputTextList[carouselIndex]);
//               }}
//             />
//           )}
//         </View>
//       </View>
//     );
//   }
// );

// export default React.memo(PokeMessage);
