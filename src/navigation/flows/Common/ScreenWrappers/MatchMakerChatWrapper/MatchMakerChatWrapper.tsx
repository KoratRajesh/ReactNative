import {
  CenterModal,
  CenterModalRef,
  CrossIcon,
  Divider,
  LanguageIcon,
  LockIcon,
  ScreenFrame,
  SendIcon,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import FastImage, { Source } from '@d11/react-native-fast-image';
import { FlashList, FlashListRef } from '@shopify/flash-list';
import firestore from '@react-native-firebase/firestore';
import { usePaginatedAIBotQuery, useUserDetailsQuery } from '@hooks';
import { LeftAngleTriangle2 } from '@components/shapes/Triangle/Triangle';
import { Props } from './types';
import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
// import { AIBotV2Message } from '@api/v1/ai-bot/types';
import { ReplyProvider } from '@navigation/flows/PostOnboarding/screens/ChatMessages/providers';
import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import { ChatInputBox } from '@navigation/flows/PostOnboarding/components';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type MatchMakerChatListItem = {
  id: number;
  type: 'AI' | 'USER' | 'THINKING' | 'CHAT_ENDED';
  message: string;
  senderName?: string;
  senderAvatar?: Source;
};

const leftTriangle = <LeftAngleTriangle2 color={'#264A67'} size={12} />;
const rightTriangle = <LeftAngleTriangle2 color={'#050505'} size={12} />;

const TypingMessage = ({
  message,
  isAI,
  isLast,
}: {
  message: string;
  isAI: boolean;
  isLast: boolean;
}) => {
  const [displayText, setDisplayText] = useState(isAI && isLast ? '' : message);
  const [isTyping, setIsTyping] = useState(isAI && isLast);

  useEffect(() => {
    if (!isAI || !isLast) {
      setDisplayText(message);
      setIsTyping(false);
      return;
    }

    if (displayText.length < message.length) {
      setIsTyping(true);
      let index = 0;
      const interval = setInterval(() => {
        setDisplayText(message.substring(0, index + 1));
        index++;
        if (index >= message.length) {
          clearInterval(interval);
          setIsTyping(false);
        }
      }, 15);
      return () => clearInterval(interval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message, isAI, isLast]);

  return (
    <StyledText style={styles.messageText} variant="b2">
      {displayText}
      {isTyping ? ' █' : null}
    </StyledText>
  );
};

export const MatchMakerChatWrapper = ({
  type,
  source,
  onSuccess,
  onClose,
}: Props) => {
  const textInputRef = useRef<ChatInputboxRef>(null);
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(dimensions[12], top),
    paddingBottom: bottom,
  };

  const { data: userData } = useUserDetailsQuery();
  const userName = userData?.firstName || 'You';

  // const [lastMessageDetails, setLastMessageDetails] =
  //   useState<AIBotV2Message | null>(null);
  const [chatroomId, setChatroomId] = useState<string | undefined>(undefined);
  const [conversationId, setConversationId] = useState<string | null>(null);

  useEffect(() => {
    setChatroomId(undefined);
    console.log(
      'MatchMakerChatWrapper mounted with source:',
      source,
      !!onSuccess
    );
  }, [source, onSuccess]);

  const { refetch } = usePaginatedAIBotQuery({
    chatroomId: chatroomId,
    conversationId: conversationId ?? '',
  });

  useEffect(() => {
    if (chatroomId) {
      const unsubscribe = firestore()
        .collection('ai-companion_chatrooms')
        .doc(chatroomId)
        .onSnapshot((snapshot) => {
          if (snapshot && snapshot.exists()) {
            const data = snapshot.data();
            if (data) {
              setConversationId(data.current_conversation_id);
              setTimeout(() => {
                refetch();
              }, 1000);
            }
          }
        });

      return () => unsubscribe();
    }
  }, [chatroomId, conversationId, refetch]);

  const title =
    type === 'about_me'
      ? 'Share your story with Riya'
      : 'Riya find your "Best match"';

  const confirmationModalRef = useRef<CenterModalRef>(null);
  const onPressEndCall = () => {
    confirmationModalRef.current?.present();
  };
  const onPressKeepTalking = () => {
    confirmationModalRef.current?.dismiss();
  };
  const onPressSaveMyResponses = useCallback(async () => {
    confirmationModalRef.current?.dismiss();
    onClose?.();
  }, [onClose]);

  const [chatMessage, setChatMessage] = useState('');

  const chatData = useMemo(() => {
    const results: MatchMakerChatListItem[] = [
      {
        id: 1,
        type: 'AI',
        senderName: 'Riya',
        senderAvatar: require('@images/common/bot-riya.webp'),
        message:
          'Hi! I’m Riya, your personal AI matchmaker. I’m here to help you find someone you’ll truly vibe with.',
      },
      {
        id: 2,
        type: 'AI',
        senderName: 'Riya',
        senderAvatar: require('@images/common/bot-riya.webp'),
        message:
          'To get started, tell me a bit about what makes you, well... you! What does a perfect Sunday look like for you?',
      },
      {
        id: 3,
        type: 'USER',
        senderName: userName,
        senderAvatar: { uri: userData?.userMedia?.[0]?.photoUrl ?? '' },
        message:
          'I love lazy Sundays! Wake up late, have a brunch at Hole in the Wall, and binge watch a new show 🍿',
      },
      {
        id: 4,
        type: 'AI',
        senderName: 'Riya',
        senderAvatar: require('@images/common/bot-riya.webp'),
        message:
          'That sounds cozy! I love a good binge-watch session. What kind of shows are you into lately? Any favorites?',
      },
      {
        id: 5,
        type: 'USER',
        senderName: userName,
        senderAvatar: { uri: userData?.userMedia?.[0]?.photoUrl ?? '' },
        message:
          'I actually just finished "The Bear". It was so intense but so good! Now I’m looking for something lighter.',
      },
      {
        id: 6,
        type: 'AI',
        senderName: 'Riya',
        senderAvatar: require('@images/common/bot-riya.webp'),
        message:
          'The Bear is amazing! Maybe something like "Ted Lasso" or "Schitt’s Creek" next? They’re definitely a lighter vibe. The Bear is amazing! Maybe something like "Ted Lasso" or "Schitt’s Creek" next? They’re definitely a lighter vibe.',
      },
      // {
      //   id: 7,
      //   type: 'CHAT_ENDED',
      //   message: 'You chat has ended.',
      // },
    ];
    return results;
  }, [userName, userData?.userMedia]);

  useEffect(() => {
    if (chatData.length > 0) {
      chatListRef.current?.scrollToEnd({ animated: true });
    }
  }, [chatData.length]);

  const chatListRef = useRef<FlashListRef<MatchMakerChatListItem>>(null);
  const headerView = (
    <View style={styles.headerView}>
      <StyledText style={styles.headerTitle} variant="c1-m">
        Quick things to know:
      </StyledText>
      <View style={styles.footerInfoWrap}>
        <View style={styles.footerIconWrap}>
          <LanguageIcon color={colors.typography.typoSecondary} size={14} />
        </View>
        <StyledText style={styles.footerText} variant="b2">
          {`Riya responds in English but she understands any language you speak.`}
        </StyledText>
      </View>
      <View style={styles.divider} />
      <View style={styles.footerInfoWrap}>
        <View style={styles.footerIconWrap}>
          <LockIcon color={colors.typography.typoSecondary} size={12} />
        </View>
        <StyledText style={styles.footerText} variant="b2">
          {`Voice data stay private.`}
        </StyledText>
      </View>
    </View>
  );

  const footerView = (
    <View
      style={{
        backgroundColor: colors.primary.yaleBlue,
      }}
    />
  );

  const progressAnim = useRef(new Animated.Value(100)).current;
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: 0,
      duration: 20000,
      useNativeDriver: false,
    }).start();
    return () => progressAnim.stopAnimation();
  }, [progressAnim]);

  const analysingPreferenceView = () => (
    <View
      style={{
        backgroundColor: colors.typography.vampireBlack,
        marginHorizontal: 20,
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      <StyledText style={{ color: colors.common.white }} variant="b2-m">
        Riya is analysing your preference
      </StyledText>
      <View
        style={{
          backgroundColor: colors.typography.onyx,
          height: 3,
          left: 0,
          position: 'absolute',
          right: 0,
          bottom: 0,
        }}
      >
        <Animated.View
          style={{
            backgroundColor: colors.background.tidalGreen,
            height: '100%',
            width: progressAnim.interpolate({
              inputRange: [0, 100],
              outputRange: ['0%', '100%'],
            }),
          }}
        />
      </View>
    </View>
  );

  const renderListItem = useCallback(
    ({ item, index }: { item: MatchMakerChatListItem; index: number }) => {
      const { type, message, senderName, senderAvatar } = item;
      const isLast = index === chatData.length - 1;
      const isAI = type === 'AI';
      if (type === 'CHAT_ENDED') {
        return (
          <StyledText style={styles.chatEndText} variant="b2">
            {message}
          </StyledText>
        );
      }
      if (type === 'THINKING') {
        return (
          <View style={styles.thinkingContainer}>
            <FastImage source={senderAvatar} style={styles.avatar} />
            <StyledText style={styles.thinkingText}>{message}</StyledText>
          </View>
        );
      }
      return (
        <View
          style={[
            styles.bubbleContainer,
            isAI ? styles.aiContainer : styles.userContainer,
          ]}
        >
          {isAI ? (
            <View style={styles.botTriangleContainer}>{leftTriangle}</View>
          ) : (
            <View style={styles.userTriangleContainer}>{rightTriangle}</View>
          )}
          <View
            style={[styles.bubble, isAI ? styles.aiBubble : styles.userBubble]}
          >
            <View style={styles.bubbleHeader}>
              <FastImage source={senderAvatar} style={styles.avatar} />
              <StyledText style={styles.senderName} variant="c1-m">
                {senderName}
              </StyledText>
            </View>
            <TypingMessage isAI={isAI} isLast={isLast} message={message} />
          </View>
        </View>
      );
    },
    [chatData.length]
  );

  const onPressSend = () => {
    console.log('====>>>', chatMessage);
  };

  const handleChangeChatMessage = useCallback((text: string) => {
    setChatMessage(text);
  }, []);

  return (
    <ReplyProvider>
      <ScreenFrame>
        <KeyboardAdjustableFrame>
          <View style={styles.wrapper}>
            <LinearGradient
              colors={['#050505', '#04111B', '#06292D']}
              end={{ x: 0, y: 0 }}
              start={{ x: 0, y: 1 }}
              style={styles.bgOverlay}
            />
            <FastImage
              source={require('@images/common/voice-input-bg.webp')}
              style={styles.bgImage}
            />
            <View style={[styles.header, wrapperStyle]}>
              <View style={styles.headerWrapper}>
                <Pressable style={styles.closeButton} onPress={onPressEndCall}>
                  <CrossIcon color={colors.common.white} size={dimensions[5]} />
                </Pressable>
                <StyledText style={styles.title}>{title}</StyledText>
              </View>
            </View>
            <View style={styles.listWrapper}>
              <FlashList<MatchMakerChatListItem>
                ref={chatListRef}
                ListFooterComponent={footerView}
                ListHeaderComponent={headerView}
                contentContainerStyle={styles.contentContainerStyle}
                data={chatData}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderListItem}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
                onContentSizeChange={() =>
                  chatListRef.current?.scrollToEnd({ animated: true })
                }
              />
              {analysingPreferenceView()}
            </View>
            <View style={styles.chatInputWrapper}>
              <View style={styles.footer}>
                <ChatInputBox
                  ref={textInputRef}
                  boxContentStyle={{ paddingVertical: 6 }}
                  placeholder="Write answer"
                  otherRenderedMessageOptions={
                    <Pressable style={styles.sendButton} onPress={onPressSend}>
                      <SendIcon
                        color={colors.common.white}
                        fillColor={colors.divider.dividerBlueDiv}
                        size={26}
                      />
                    </Pressable>
                  }
                  onChangeText={handleChangeChatMessage}
                  onSend={onPressSend}
                />
              </View>
            </View>
          </View>
        </KeyboardAdjustableFrame>
        <CenterModal
          ref={confirmationModalRef}
          wrapperStyle={styles.confirmationModal}
        >
          <StyledText style={styles.confirmationTitle} variant="h3">
            End this call?
          </StyledText>
          <View style={styles.confirmationOptions}>
            <TouchableOpacity
              style={styles.confirmationOption}
              onPress={onPressSaveMyResponses}
            >
              <StyledText style={styles.confirmationOptionText}>
                Yes, save my responses
              </StyledText>
            </TouchableOpacity>
            <Divider color={colors.divider.dividerWhiteDiv} />
            <TouchableOpacity
              style={styles.confirmationOption}
              onPress={onPressKeepTalking}
            >
              <StyledText style={styles.confirmationOptionText}>
                Keep talking
              </StyledText>
            </TouchableOpacity>
          </View>
        </CenterModal>
      </ScreenFrame>
    </ReplyProvider>
  );
};
