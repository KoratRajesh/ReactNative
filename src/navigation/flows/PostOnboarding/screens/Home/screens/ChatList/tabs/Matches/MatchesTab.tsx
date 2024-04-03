import { Show, StyledText, BaseButton } from '@components';
import FastImage from 'react-native-fast-image';
import { useChatListQuery } from '@hooks';
import { useCallback, useMemo, useState } from 'react';
import { Modal, RefreshControl, ScrollView, View } from 'react-native';

import {
  ConversationsSection,
  MatchGuideTip,
  NewMatchesSection,
} from './components';

import styles from './styles';

import type { Props } from './types';
import { colors, dimensions } from '@foundation';
import { useNavigation } from '@react-navigation/native';
import { ChatListScreenNavigationProp } from '../../types';
import { AnalyticsManager, EventEnum } from '@managers';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';

const MatchesTab = ({ maxVisibleConversations }: Props) => {
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const [type, setType] = useState<
    'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | ''
  >('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const navigation = useNavigation<ChatListScreenNavigationProp>();

  const onPaymentSuccess = (
    type: 'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | '',
    label: string
  ) => {
    setType(type);
    setInvoiceTitle(label);
    setIsInvoiceModalVisible(true);
  };
  const navigateToMemesTab = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Swipe Memes',
    });
    navigation.navigate('MemeSwipe');
  };

  const navigateToMatchGuide = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Match Guide',
    });
    navigation.navigate('ChatMatchGuide', { screen: 'chat' });
  };

  const navigateToSchmoozedYou = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Schmoozed You',
    });
    navigation.navigate('Home', { screen: 'SchmoozedYouMatches' });
  };

  const navigateToProfileEdit = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Profile Edit',
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { incognitoStatus: false },
    });
  };

  const navigateToCompliments = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Compliments',
    });
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'COMPLIMENT',
        isSwipeable: false,
        onSuccess: onPaymentSuccess,
      },
    });
  };

  const [refreshing, setRefreshing] = useState(false);
  const { data: nonEmpty, refetch: refreshConversations } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });
  const { data: empty, refetch: refetchNewMatches } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'empty',
  });
  const isOnlyOutreach = useMemo(() => {
    if (empty && empty?.length > 0) {
      return false;
    }
    if (!nonEmpty) return false;
    for (let i = 0; i < nonEmpty.length; i++) {
      const element = nonEmpty[i];
      if (element.type !== 'OUTREACH') {
        return false;
      }
    }
    return true;
  }, [empty, nonEmpty]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      refetchNewMatches();
      refreshConversations();
      setRefreshing(false);
    }, 2000);
  }, [refetchNewMatches, refreshConversations]);

  return (
    <ScrollView
      contentContainerStyle={styles.wrapper}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Show when={isOnlyOutreach}>
        <MatchGuideTip
          navigateToCompliments={navigateToCompliments}
          navigateToMatchGuide={navigateToMatchGuide}
          navigateToProfileEdit={navigateToProfileEdit}
          navigateToSchmoozedYou={navigateToSchmoozedYou}
        />
      </Show>
      <Show
        when={!(nonEmpty?.length === 0 && empty?.length === 0)}
        fallback={
          <View
            style={{
              alignContent: 'center',
              gap: dimensions[3],
            }}
          >
            <StyledText variant="b2-b">Conversations</StyledText>
            <FastImage
              resizeMode="contain"
              source={require('@images/chat-list-screen/loading.webp')}
              style={{
                height: 130,
                marginTop: dimensions[2],
                width: '100%',
              }}
            />
            <StyledText
              variant="b2-m"
              style={{
                textAlign: 'center',
                color: colors.mediumGray,
                marginTop: dimensions[1],
              }}
            >
              Swipe memes to see compatible profiles. It’s a match if you both
              Schmooze!
            </StyledText>
            <View style={{ alignSelf: 'center', marginTop: dimensions[2] }}>
              <BaseButton
                label="Swipe memes"
                size="sm"
                variant="outlined"
                onPress={navigateToMemesTab}
              />
            </View>
          </View>
        }
      >
        <>
          <NewMatchesSection />
          <ConversationsSection maxVisibleCount={maxVisibleConversations} />
        </>
      </Show>

      <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
        <PaymentInvoiceModal
          title={invoiceTitle}
          type={type}
          onClose={() => setIsInvoiceModalVisible(false)}
        />
      </Modal>
    </ScrollView>
  );
};

export default MatchesTab;
