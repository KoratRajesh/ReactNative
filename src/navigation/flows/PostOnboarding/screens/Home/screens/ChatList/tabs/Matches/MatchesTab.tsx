import { Show, StyledText } from '@components';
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
import { useNavigation } from '@react-navigation/native';
import { ChatListScreenNavigationProp } from '../../types';
import { AnalyticsManager, EventEnum } from '@managers';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import ComplimentPrompt from './components/ComplimentPrompt';
import { PurchasableGroupTypes } from '@types';

const MatchesTab = ({ maxVisibleConversations }: Props) => {
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const navigation = useNavigation<ChatListScreenNavigationProp>();

  const onPaymentSuccess = (
    type: PurchasableGroupTypes | '',
    label: string
  ) => {
    setType(type);
    setInvoiceTitle(label);
    setIsInvoiceModalVisible(true);
  };

  const navigateToMatchGuide = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.ChatsScreen,
    //   eventName: 'Match Guide',
    // });
    navigation.navigate('ChatMatchGuide', { screen: 'chat' });
  };

  const navigateToSchmoozedYou = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Schmoozed You',
    });
    navigation.navigate('Home', { screen: 'SchmoozedYouMatches' });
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
    if (empty && empty?.length > 0 && empty.some((item) => !item.isClosed)) {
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
        <PaddedWrapper>
          <MatchGuideTip
            navigateToMatchGuide={navigateToMatchGuide}
            navigateToSchmoozedYou={navigateToSchmoozedYou}
          />
        </PaddedWrapper>
      </Show>
      <Show
        when={!(nonEmpty?.length === 0 && empty?.length === 0)}
        fallback={
          <PaddedWrapper>
            <View style={styles.emptyWrapper}>
              <View style={styles.fallbackWrapper}>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/chat-list-screen/chat-new.webp')}
                  style={styles.image}
                />
                <StyledText style={styles.noMatchesText} variant="b2-m">
                  No matches right now 😞
                </StyledText>
              </View>
              <ComplimentPrompt navigateToCompliments={navigateToCompliments} />
            </View>
          </PaddedWrapper>
        }
      >
        <>
          <NewMatchesSection />
          <ConversationsSection
            maxVisibleCount={maxVisibleConversations}
            navigateToCompliments={navigateToCompliments}
          />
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

const PaddedWrapper = ({ children }: { children: JSX.Element }) => {
  return <View style={{ paddingHorizontal: 20 }}>{children}</View>;
};
