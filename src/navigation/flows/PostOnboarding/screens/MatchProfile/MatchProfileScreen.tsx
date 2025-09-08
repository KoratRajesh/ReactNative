import {
  BottomSheetProvider,
  PrimaryButton,
  RefreshIcon,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { Card, Header, RematchPurchaseSuccess } from './components';

import { ChatRoomIdProvider } from './providers';
import type { Props, RematchViewProps } from './types';
import { StackActions } from '@react-navigation/native';
import { Modal, Pressable, View } from 'react-native';
import { dimensions } from '@foundation';
import styles from './styles';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useBlockUserMutation,
  useFetchAvailableItems,
  useFetchInitData,
  useRematchMutation,
  useViewProfileMutation,
} from '@hooks';
import { PurchasableGroupTypes } from '@types';

const MatchProfileScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(dimensions[14], top),
  };
  const { data: availableItems } = useFetchAvailableItems();
  const { data: initData } = useFetchInitData();
  const totalTime = useMemo(() => {
    return initData?.newMatchExpiryTimeHours ?? 24;
  }, [initData?.newMatchExpiryTimeHours]);

  const availableRematch = useMemo(() => {
    return availableItems?.itemsAvailable?.rematch ?? 0;
  }, [availableItems?.itemsAvailable?.rematch]);

  const matchChatRoomId = route.params.chatRoomId;
  const matchId = route.params.userId;
  const from = route.params.from;
  const showRematch = route.params.showRematch ?? false;
  const { mutate } = useViewProfileMutation({});
  const navigateBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const { mutateAsync: deleteChatroom } = useBlockUserMutation({
    onSuccess: navigateBack,
  });

  const { mutate: rematch, isLoading: isRemathcing } = useRematchMutation({
    onSuccess: navigateBack,
  });

  //Rematch payment
  // const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);

  const onPaymentSuccess = useCallback(
    (
      type: PurchasableGroupTypes | '',
      label: string,
      didBuyAnything?: boolean
    ) => {
      if (didBuyAnything) {
        // setType(type);
        setInvoiceTitle(label);
        setIsInvoiceModalVisible(true);
      }
    },
    []
  );

  const onPressRematch = async () => {
    if (availableRematch > 0) {
      rematch({ chatRoomId: matchChatRoomId });
    } else {
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'REMATCH',
          isSwipeable: false,
          onSuccess: onPaymentSuccess,
          source: 'Rematch screen',
        },
      });
    }
  };

  const onPressDeleteChatroom = () => {
    deleteChatroom({
      userId: matchId,
      reportedFromFlow: 'expired_match',
    });
  };

  useEffect(() => {
    if (matchId)
      mutate({
        payload: {
          flow_name:
            from == 'schmoozedYou' ? 'SY_POST_MATCH_VIEW' : 'CHAT_PROFILE_VIEW',
          other_user_ids: [matchId],
        },
      });
  }, [from, matchId, mutate]);
  const navigateToPrevScreen = () => {
    if (from == 'schmoozedYou') {
      navigation.dispatch(StackActions.pop(2));
      return;
    }
    navigateBack();
  };

  return (
    <ChatRoomIdProvider chatRoomId={matchChatRoomId}>
      <BottomSheetProvider>
        <ScreenFrame screenName="Chat-Other user profile screen">
          <View style={[styles.wrapper, wrapperStyle]}>
            <Header onBackPress={navigateToPrevScreen} />
            <Card userId={matchId} />
            <Show when={showRematch}>
              <RematchView
                availableRematch={availableRematch}
                isLoading={isRemathcing}
                totalTime={totalTime}
                onPressDeleteChatroom={onPressDeleteChatroom}
                onPressRematch={onPressRematch}
              />
            </Show>
          </View>
          <Modal
            statusBarTranslucent
            transparent
            animationType="fade"
            visible={isInvoiceModalVisible}
          >
            <RematchPurchaseSuccess
              label={invoiceTitle}
              onDismiss={() => setIsInvoiceModalVisible(false)}
            />
          </Modal>
        </ScreenFrame>
      </BottomSheetProvider>
    </ChatRoomIdProvider>
  );
};

const RematchView = ({
  onPressRematch,
  onPressDeleteChatroom,
  isLoading,
  availableRematch,
  totalTime,
}: RematchViewProps) => {
  const { bottom } = useSafeAreaInsets();
  const bottomStyle = {
    paddingBottom: Math.max(dimensions[5], bottom),
  };
  const title =
    availableRematch > 0
      ? `You have ${availableRematch} rematch left!`
      : `⏱️ This match expired since you didn’t text them within ${totalTime}hrs`;

  return (
    <View style={[styles.rematchWrapper, bottomStyle]}>
      <StyledText style={styles.rematchTitle} variant="b2-m">
        {title}
      </StyledText>
      <View style={styles.buttonsWrap}>
        <PrimaryButton
          isLoading={isLoading}
          label="Rematch"
          size="lg"
          icon={
            <View style={styles.refreshIcon}>
              <RefreshIcon />
            </View>
          }
          onPress={onPressRematch}
        />
        <Pressable
          style={styles.deleteChatroom}
          onPress={onPressDeleteChatroom}
        >
          <StyledText style={styles.deleteChatroomTitle}>
            Delete chatroom
          </StyledText>
        </Pressable>
      </View>
    </View>
  );
};

export default MatchProfileScreen;
