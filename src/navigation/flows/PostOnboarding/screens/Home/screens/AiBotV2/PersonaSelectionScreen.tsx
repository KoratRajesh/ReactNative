import * as Haptics from 'expo-haptics';

import {
  ActiveTagIcon,
  ArrowDivider,
  ChatIcon,
  OutlinedText,
  PrimaryButton,
  StyledText,
} from '@components';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  Animated,
  Dimensions,
  Image,
  LayoutAnimation,
  Modal,
  Platform,
  Pressable,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { CAROUSEL_HEIGHT, styles } from './styles';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { LinearGradient, LinearGradientProps } from 'expo-linear-gradient';
import { Path, Svg } from 'react-native-svg';
import {
  RECENTLY_CALLED_KEY,
  SELECTED_LANDUAGE_AI_COMPANION_KEY,
} from './constants';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { colors, dimensions } from '@foundation';
import useDeeplinkDataQuery, {
  DeeplinkQueryData,
} from '@hooks/useDeeplinkData';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useUserDetailsQuery,
  useInitDataMutation,
} from '@hooks';

import { AIBotV2StackParamList } from './types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlurView } from 'expo-blur';
import CrossCircle from '@components/oasis/Icon/CrossCircle';
import FastImage from '@d11/react-native-fast-image';
import LanguageSelectionModal from './components/LanguageSelectionModal';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Persona } from '@api/v1/ai-bot/types';
import { QueryKeyGenerator } from '@utils';
import firestore from '@react-native-firebase/firestore';
import { primitiveStorage } from '@storage';
import useAIBotV2Personas from '@hooks/ai-bot/useAIBotV2Personas';
import { useQueryClient } from '@providers';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Type definition for AI Companion chatroom
interface AICompanionChatroom {
  chatroomId: string;
  persona_id: number;
  user_ids: number[];
  current_conversation_id: string;
  last_message_details?: {
    sender: number;
    content: {
      text: string;
    };
    createdAt: number;
  } | null;
  [key: string]: unknown;
}

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}
const window = Dimensions.get('window');
const HEADER_LINEAR_GRADIENT_PROPS = {
  colors: ['#032235', '#093B5D'],
  start: { x: 0.5, y: 0 },
  end: { x: 0.5, y: 1 },
  style: { gap: 18 },
} as LinearGradientProps;
const PersonaSelectionScreen = () => {
  const botLanguageRef = useRef<string>('');
  const { top } = useSafeAreaInsets();
  const { data: userData } = useUserDetailsQuery();
  const { data: personaScreenData = [], isLoading: isLoadingPersonas } =
    useAIBotV2Personas({});
  const { data: initData } = useFetchInitData();
  const navigation =
    useNavigation<NativeStackNavigationProp<AIBotV2StackParamList>>();
  const route =
    useRoute<RouteProp<AIBotV2StackParamList, 'PersonaSelectionScreen'>>();
  const { isRoot = false } = route.params ?? {};
  const [selectedAgentIndex, setSelectedAgentIndex] = useState<number>(0);
  const [displayTextIndex, setDisplayTextIndex] = useState<number>(0);
  const carouselRef = useRef<ICarouselInstance>(null);
  const [allChatrooms, setAllChatrooms] = useState<AICompanionChatroom[]>([]);
  const translateXAnim = useRef(new Animated.Value(0)).current;
  const textOpacityAnim = useRef(new Animated.Value(1)).current;
  const { mutate: mutateInitData } = useInitDataMutation();
  const { data: availableItems } = useFetchAvailableItems({});
  const availableCallDuration =
    availableItems?.itemsAvailable?.aiCallSecond ?? 0;
  const selectedLanguageRef = useRef<string>('');
  const [isLanguageSelectionModalVisible, setIsLanguageSelectionModalVisible] =
    useState(false);
  // Fetch and listen to all chatrooms
  useEffect(() => {
    if (!userData?.userId || personaScreenData.length === 0) {
      return;
    }

    const bots: number[] = [];
    personaScreenData.forEach((item) => {
      bots.push(item.personaId);
    });

    if (bots.length === 0) {
      return;
    }
    const unsubscribe = firestore()
      .collection('ai-companion_chatrooms')
      .where('persona_id', 'in', bots)
      .where('user_ids', 'array-contains', userData?.userId)
      .onSnapshot(
        (snapshot) => {
          const chatrooms: AICompanionChatroom[] = (snapshot?.docs || []).map(
            (doc) => {
              const data = doc.data();
              return {
                chatroomId: doc.id,
                persona_id: data.persona_id,
                user_ids: data.user_ids,
                current_conversation_id: data.current_conversation_id,
                last_message_details: data.last_message_details,
                ...data,
              } as AICompanionChatroom;
            }
          );

          setAllChatrooms(chatrooms);

          const lastMessages: Record<
            number,
            AICompanionChatroom['last_message_details']
          > = {};
          chatrooms.forEach((chatroom) => {
            if (chatroom.last_message_details && chatroom.persona_id) {
              lastMessages[chatroom.persona_id] = chatroom.last_message_details;
            }
          });
        },
        (error) => {
          console.error('Error listening to chatrooms:', error);
        }
      );

    return () => {
      unsubscribe();
    };
  }, [personaScreenData, userData?.userId]);
  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem(SELECTED_LANDUAGE_AI_COMPANION_KEY).then(
        (language) => {
          botLanguageRef.current = language || '';
        }
      );
    }, [])
  );
  useEffect(() => {
    LayoutAnimation.configureNext(
      LayoutAnimation.create(
        200,
        LayoutAnimation.Types.easeInEaseOut,
        LayoutAnimation.Properties.scaleXY
      )
    );
  }, [displayTextIndex]);
  useEffect(() => {
    if (isChangeByDeeplink.current) return;
    setTimeout(() => {
      carouselRef.current?.scrollTo({ index: 2, animated: true });
    }, 1000);
  }, []);
  useEffect(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [selectedAgentIndex]);

  const handleProgressChange = useCallback(
    (_offsetProgress: number, absoluteProgress: number) => {
      // Calculate translateX based on carousel progress for images
      const translateValue = -absoluteProgress * (44 + dimensions[6]); // item width + gap
      translateXAnim.setValue(translateValue);

      // Calculate text opacity and which text to show based on scroll progress
      const currentIndex = Math.floor(absoluteProgress);
      const fractionalProgress = absoluteProgress - currentIndex;

      if (fractionalProgress < 0.5) {
        // First half of transition: show current text, fade out
        setDisplayTextIndex(currentIndex);
        const opacity = 1 - fractionalProgress * 2; // Goes from 1 to 0
        textOpacityAnim.setValue(opacity);
      } else {
        // Second half of transition: show next text, fade in
        const nextIndex = Math.min(
          currentIndex + 1,
          personaScreenData.length - 1
        );
        setDisplayTextIndex(nextIndex);
        const opacity = (fractionalProgress - 0.5) * 2; // Goes from 0 to 1
        textOpacityAnim.setValue(opacity);
      }
    },
    [translateXAnim, textOpacityAnim, personaScreenData.length]
  );
  const pendingSeenUser = useMemo(() => {
    const currentChatroom = allChatrooms?.find(
      (chatroom) =>
        chatroom?.persona_id ===
        personaScreenData?.[selectedAgentIndex]?.personaId
    );
    if (currentChatroom) {
      return currentChatroom?.users?.find(
        (user: { user_id: number }) => user?.user_id === userData?.userId
      );
    }
  }, [allChatrooms, personaScreenData, selectedAgentIndex, userData?.userId]);
  const currentLastMessage = useMemo(() => {
    const currentChatroom = allChatrooms?.find(
      (chatroom) =>
        chatroom?.persona_id ===
        personaScreenData?.[selectedAgentIndex]?.personaId
    );
    return currentChatroom?.last_message_details;
  }, [allChatrooms, personaScreenData, selectedAgentIndex]);
  const [isRecentlyCalled, setIsRecentlyCalled] = useState<number>(0);

  const updateIsRecentlyCalled = useCallback(() => {
    const voiceAgentId =
      personaScreenData?.[selectedAgentIndex]?.voiceAgentDetails?.voiceAgentId;
    if (voiceAgentId) {
      const recentlyCalled = primitiveStorage.getNumber(
        RECENTLY_CALLED_KEY + '_' + voiceAgentId
      );
      setIsRecentlyCalled(recentlyCalled ?? 0);
    } else {
      setIsRecentlyCalled(0);
    }
  }, [personaScreenData, selectedAgentIndex]);

  useEffect(() => {
    updateIsRecentlyCalled();
  }, [updateIsRecentlyCalled]);

  useFocusEffect(
    useCallback(() => {
      updateIsRecentlyCalled();
    }, [updateIsRecentlyCalled])
  );
  const renderItem = ({ item, index }: { item: Persona; index: number }) => {
    return (
      <Pressable
        key={index.toString()}
        style={styles.carouselItemPressable}
        onPress={() => {
          handleChatting(index);
          AnalyticsManager.logEvent({
            eventType: EventEnum.AIBotV2,
            eventName: 'Persona Card Clicked',
            properties: {
              bot_language: botLanguageRef.current,
              persona_id: item.personaId,
              type: 'card',
              screen_ab_exp_name: 'ai_companion_monetisation_experiment',
              screen_ab_exp_variant: personaScreenData?.[selectedAgentIndex]
                ?.hasFreeCallSeconds
                ? 'A'
                : 'B',
              screen_ab_platform: 'Growthbook',
            },
          });
        }}
      >
        <View style={styles.carouselItemInner}>
          <View style={styles.personaImageBorder}>
            <FastImage
              source={{ uri: item.personaImage?.trim() }}
              style={styles.personaImageStyle}
            />
            <LinearGradient
              end={{ x: 0.5, y: 1 }}
              locations={[0, 0.8548, 0.9169, 0.9564, 1]}
              start={{ x: 0.5, y: 0 }}
              style={styles.personaImageGradient}
              colors={[
                'rgba(0,0,0,0)',
                'rgba(0,0,0,0)',
                'rgba(0,0,0,0.42)',
                'rgba(0,0,0,0.595)',
                'rgba(0,0,0,0.7)',
              ]}
            />
          </View>
        </View>
        {!!(
          (!!currentLastMessage &&
            !!pendingSeenUser &&
            index === selectedAgentIndex) ||
          (isRecentlyCalled && index === selectedAgentIndex)
        ) && (
          <View
            style={[
              styles.lastMessageBadge,
              {
                backgroundColor:
                  Platform.OS === 'ios'
                    ? colors.common.whiteLight
                    : colors.common.whiteLightAndroid,
              },
            ]}
          >
            {Platform.OS === 'ios' && (
              <BlurView
                blurReductionFactor={10}
                experimentalBlurMethod="dimezisBlurView"
                intensity={10}
                style={styles.blurViewStyle}
              />
            )}
            {currentLastMessage?.created_at > pendingSeenUser?.last_read_time &&
            currentLastMessage?.sender === 0 ? (
              <View style={styles.newMessageContainer}>
                <View style={styles.newMessageContentRow}>
                  <FastImage
                    source={require('@images/chat-screen/chat-icon-blue.webp')}
                    style={styles.chatIconBlue}
                  />
                  <StyledText
                    numberOfLines={1}
                    style={styles.newMessageText}
                    variant="b2-m"
                  >
                    {' '}
                    {currentLastMessage?.content?.text ?? ''}
                  </StyledText>
                </View>
                <View style={styles.replyButtonBadge}>
                  <StyledText style={styles.replyButtonText} variant="c1-m">
                    Reply
                  </StyledText>
                </View>
              </View>
            ) : isRecentlyCalled >
              (currentLastMessage?.createdAt ||
                currentLastMessage?.created_at) ? (
              <>
                <ChatIcon color={colors.common.white} />
                <StyledText style={styles.recentlyTalkedText} variant="b2-m">
                  {' '}
                  Recently called
                </StyledText>
              </>
            ) : (
              !!currentLastMessage && (
                <>
                  <ChatIcon color={colors.common.white} />
                  <StyledText style={styles.recentlyTalkedText} variant="b2-m">
                    {' '}
                    Recently talked
                  </StyledText>
                </>
              )
            )}
          </View>
        )}
      </Pressable>
    );
  };

  const handleSetHasTried = useCallback(() => {
    if (initData && !initData?.userAppConfig?.hasTriedAiCompanion) {
      mutateInitData({ hasTriedAiCompanion: true });
    }
  }, [initData, mutateInitData]);

  const handleChatting = useCallback(
    (index?: number) => {
      if (!!index && index >= 0 && index !== selectedAgentIndex) {
        carouselRef.current?.scrollTo({ index, animated: true });
        return;
      }
      handleSetHasTried();
      navigation.navigate('ChatScreen', {
        chatroomId: '',
        selectedAgentIndex: selectedAgentIndex,
      });
      AnalyticsManager.logEvent({
        eventType: EventEnum.AIBotV2,
        eventName: 'Persona Card Clicked',
        properties: {
          bot_language: botLanguageRef.current,
          persona_id: personaScreenData?.[selectedAgentIndex]?.personaId,
          type: 'cta',
          screen_ab_exp_name: 'ai_companion_monetisation_experiment',
          screen_ab_exp_variant: personaScreenData?.[selectedAgentIndex]
            ?.hasFreeCallSeconds
            ? 'A'
            : 'B',
          screen_ab_platform: 'Growthbook',
          cta_type: 'chat',
        },
      });
    },
    [navigation, personaScreenData, selectedAgentIndex, handleSetHasTried]
  );

  const client = useQueryClient();
  const isChangeByDeeplink = useRef(false);
  const { data: deeplinkData } = useDeeplinkDataQuery();
  useEffect(() => {
    const personaId = deeplinkData?.personaId;
    if (personaId && personaScreenData.length > 0 && !isLoadingPersonas) {
      const index = personaScreenData.findIndex(
        (p) => p.personaId == personaId
      );
      if (index !== -1) {
        isChangeByDeeplink.current = true;
        setTimeout(() => {
          setSelectedAgentIndex(index);
          setDisplayTextIndex(index);
          textOpacityAnim.setValue(1);
          carouselRef.current?.scrollTo({ index, animated: false });
          setTimeout(() => {
            navigation.navigate('ChatScreen', {
              chatroomId: '',
              selectedAgentIndex: index,
            });
          }, 100);
        }, 300);
        // Clear the deeplink data
        client.setQueryData(
          QueryKeyGenerator.DeeplinkInfo(),
          (data: DeeplinkQueryData) => {
            return {
              ...data,
              personaId: undefined,
            };
          }
        );
      }
    }
  }, [
    client,
    deeplinkData?.personaId,
    handleChatting,
    isLoadingPersonas,
    navigation,
    personaScreenData,
    textOpacityAnim,
  ]);
  useEffect(() => {
    const handleSelectedLanguage = () => {
      AsyncStorage.getItem(SELECTED_LANDUAGE_AI_COMPANION_KEY).then((value) => {
        if (value) {
          selectedLanguageRef.current = value;
        }
      });
    };
    handleSelectedLanguage();
  }, []);
  const handleCalling = useCallback(() => {
    handleSetHasTried();
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIBotV2,
      eventName: 'Persona Card Clicked',
      properties: {
        bot_language: botLanguageRef.current,
        persona_id: personaScreenData?.[selectedAgentIndex]?.personaId,
        type: 'cta',
        screen_ab_exp_name: 'ai_companion_monetisation_experiment',
        screen_ab_exp_variant: personaScreenData?.[selectedAgentIndex]
          ?.hasFreeCallSeconds
          ? 'A'
          : 'B',
        screen_ab_platform: 'Growthbook',
        cta_type: 'call',
      },
    });
    if (availableCallDuration <= 0 && initData?.aiCallStatus === 'PAID') {
      navigation.navigate('Monetization', {
        screen: 'AICallTemplateScreen',
        params: {
          groupType: 'AI_CALL_SECOND',
          isSwipeable: false,
          onSuccess: (
            type: string,
            label: string,
            didBuyAnything?: boolean
          ) => {
            if (didBuyAnything) {
              handleCalling();
            }
          },
          source: 'AI Bot Chat Screen',
        },
      });
      return;
    }
    if (!selectedLanguageRef.current) {
      setIsLanguageSelectionModalVisible(true);
      return;
    }
    navigation.navigate('ChatScreen', {
      chatroomId: '',
      selectedAgentIndex: selectedAgentIndex,
    });
    navigation.navigate('CallScreen', {
      selectedAgentIndex: selectedAgentIndex,
    });
  }, [
    availableCallDuration,
    initData?.aiCallStatus,
    navigation,
    personaScreenData,
    selectedAgentIndex,
    handleSetHasTried,
  ]);
  if (isLoadingPersonas) {
    return null;
  }
  return (
    <View style={styles.personaScreenContainer}>
      <LinearGradient {...HEADER_LINEAR_GRADIENT_PROPS}>
        <View
          style={{
            ...styles.headerGradientInner,
            paddingTop: top + dimensions[6],
          }}
        >
          {isRoot ? (
            <OutlinedText variant="h2-pro">
              Choose your AI companion
            </OutlinedText>
          ) : (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginLeft: dimensions[5],
                alignSelf: 'flex-start',
                gap: dimensions[3],
                marginBottom: dimensions[2],
              }}
            >
              <TouchableOpacity
                hitSlop={16}
                onPress={() => navigation.goBack()}
              >
                <CrossCircle
                  borderColor={colors.primary.blueShadesBlue_1}
                  borderWidth={1.2}
                  color={colors.common.white}
                  size={dimensions[8]}
                />
              </TouchableOpacity>
              <StyledText
                style={{ color: colors.common.white }}
                variant="b-ultra"
              >
                Choose your AI companion
              </StyledText>
            </View>
          )}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: dimensions[2],
              justifyContent: 'center',
              marginTop: dimensions[2],
            }}
          >
            <ArrowDivider />
            <StyledText
              style={{ color: colors.typography.blueDisabled_2 }}
              variant="b2-i"
            >
              No judgement zone
            </StyledText>
            <ArrowDivider />
          </View>
        </View>
        <View style={styles.avatarSectionContainer}>
          <View style={styles.avatarListContainer}>
            <Animated.View
              style={[
                styles.animatedAvatarRow,
                { transform: [{ translateX: translateXAnim }] },
              ]}
            >
              {personaScreenData?.map((data, index) => {
                return (
                  <TouchableOpacity
                    key={data.personaId + index.toString()}
                    onPress={() => {
                      carouselRef.current?.scrollTo({ index, animated: true });
                      AnalyticsManager.logEvent({
                        eventType: EventEnum.AIBotV2,
                        eventName: 'Select Persona',
                        properties: {
                          bot_language: botLanguageRef.current,
                          persona_id: data.personaId,
                          screen_ab_exp_name:
                            'ai_companion_monetisation_experiment',
                          screen_ab_exp_variant: personaScreenData?.[
                            selectedAgentIndex
                          ]?.hasFreeCallSeconds
                            ? 'A'
                            : 'B',
                          screen_ab_platform: 'Growthbook',
                        },
                      });
                    }}
                  >
                    <FastImage
                      source={{ uri: data.personaImage?.trim() }}
                      style={[
                        styles.avatarImage,
                        {
                          transform: [
                            { scale: index === selectedAgentIndex ? 1.1 : 1 },
                          ],
                        },
                      ]}
                    />
                  </TouchableOpacity>
                );
              })}
            </Animated.View>

            <View
              pointerEvents="none"
              style={styles.avatarSelectionIndicator}
            />
          </View>

          <View style={styles.personaTypeBadge}>
            <Animated.Text
              style={[styles.personaTypeText, { opacity: textOpacityAnim }]}
            >
              {
                personaScreenData?.[displayTextIndex]?.personalityDetails
                  ?.personaType
              }
            </Animated.Text>
          </View>
        </View>
        <View style={styles.headerGradientSpacer} />
      </LinearGradient>
      <View style={styles.svgBackgroundContainer}>
        <HeaderBackgroundSvg />
      </View>

      <View style={styles.mainContentContainer}>
        <View style={styles.personaCardOuterContainer}>
          <View style={styles.personaCardTopSection}>
            <Animated.View style={{ opacity: textOpacityAnim }}>
              <View style={styles.personaNameRow}>
                <StyledText style={styles.personaNameText} variant="h4">
                  {personaScreenData?.[displayTextIndex]?.personaName}
                  {'  '}
                </StyledText>
                <ActiveTagIcon size={10} />
              </View>
              <StyledText style={styles.personaTopicsText} variant="b2">
                {
                  personaScreenData?.[displayTextIndex]?.personalityDetails
                    ?.topics
                }
              </StyledText>
            </Animated.View>
          </View>
        </View>
        <View style={styles.carouselContainer}>
          <View
            pointerEvents="none"
            style={[
              styles.carouselShadowCard,
              {
                transform: [
                  { translateX: -(window.width * 0.9 - dimensions[18]) / 2 },
                ],
              },
            ]}
          />
          <Carousel
            ref={carouselRef}
            pagingEnabled
            snapEnabled
            data={personaScreenData}
            height={CAROUSEL_HEIGHT}
            loop={false}
            mode="parallax"
            renderItem={renderItem}
            style={styles.carouselStyle}
            width={window.width * 0.9}
            containerStyle={{
              maxHeight: window.height * 0.4,
              height: CAROUSEL_HEIGHT,
            }}
            modeConfig={{
              parallaxScrollingScale: 0.95,
              parallaxScrollingOffset: 60,
            }}
            onProgressChange={handleProgressChange}
            onSnapToItem={(index) => {
              setSelectedAgentIndex(index);
              setDisplayTextIndex(index);
              textOpacityAnim.setValue(1);
            }}
          />
        </View>
        <View style={styles.bottomButtonContainer}>
          <View style={styles.bottomButtonInner}>
            <PrimaryButton
              borderWidth={1.2}
              icon={<ChatIcon />}
              label={'Chat'}
              size={'mdStreach'}
              textColor={colors.primary.yaleBlue}
              variant={'white'}
              wrapperStyle={{ borderColor: colors.primary.yaleBlue }}
              onPress={handleChatting}
            />
            {!!personaScreenData?.[selectedAgentIndex]?.voiceAgentDetails
              ?.voiceEnabled &&
              !!personaScreenData?.[selectedAgentIndex]?.voiceAgentDetails
                ?.voiceAgentId &&
              initData?.aiCallStatus !== 'DISABLED' && (
                <>
                  <View style={styles.callButtonSpacer} />
                  <PrimaryButton
                    borderWidth={1.2}
                    label={'Call'}
                    size="mdStreach"
                    variant={'aquaGreen'}
                    icon={
                      <Image
                        source={require('@images/invite-crush/call.webp')}
                        style={styles.callIcon}
                      />
                    }
                    onPress={handleCalling}
                  />
                </>
              )}
          </View>
        </View>
      </View>
      <Modal transparent visible={isLanguageSelectionModalVisible}>
        <LanguageSelectionModal
          onSelectLanguage={(language) => {
            selectedLanguageRef.current = language;
            setIsLanguageSelectionModalVisible(false);
            handleCalling();
          }}
        />
      </Modal>
    </View>
  );
};

export default PersonaSelectionScreen;
const HeaderBackgroundSvg = React.memo(() => {
  return (
    <Svg
      height={dimensions[10]}
      preserveAspectRatio="none"
      viewBox="0 0 1 1"
      width="100%"
    >
      <Path d="M 0,1 Q 0.5,0 1,1" fill={'#093B5D'} strokeWidth={0.01} />
    </Svg>
  );
});
