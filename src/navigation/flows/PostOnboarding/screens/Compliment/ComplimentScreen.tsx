import { Modal, View } from 'react-native';
import { Bingelist, PhotoDump, Playlist, PovMemes, Prompt } from './components';
import { ComplimentGetter, type Props } from './types';
import {
  useFetchAvailableItems,
  usePendingMatches,
  useReactToMatchMutation,
} from '@hooks';
import {
  ReactNode,
  createContext,
  useCallback,
  useMemo,
  useState,
} from 'react';
import styles from './styles';
import { SchmoozedYouSheet } from '@navigation/flows/PostOnboarding/screens/MatchSuggestion/components';
import { Compliment } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';
import { StackActions } from '@react-navigation/native';
import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PaymentInvoiceModal } from '../../components';
import ComplimentHeader from '../../components/profile/PendingMatchCard/components/ComplimentHeader';
import { ScreenFrame } from '@components';
import Toast from 'react-native-toast-message';
import Animated from 'react-native-reanimated';

export const ComplimentContext = createContext<ComplimentGetter>({
  name: '',
  index: 0,
  section: '',
});

const ComplimentScreen = ({ navigation, route }: Props) => {
  const { index, section } = route.params;
  const { data: availableItems } = useFetchAvailableItems();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const { top } = useSafeAreaInsets();
  const [compliments, setCompliments] = useState<Compliment[]>();
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);

  const { mutate } = useReactToMatchMutation({
    onSuccess: (data) => {
      const complimentsLeft = data.itemsAvailable.compliment;
      Toast.show({
        topOffset: top * 2,
        type: 'infoToast',
        props: {
          text1: `${complimentsLeft} Compliments left`,
        },
      });
    },
  });

  const [type, setType] = useState<
    'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | ''
  >('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const { data: matchList } = usePendingMatches({
    select: (data) => data.pendingMatchList,
    notifyOnChangeProps: ['data'],
  });

  const logEvents = useCallback(
    (eventName: string, properties?: Record<string, unknown>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.RizzCenter,
        eventName,
        properties: properties ?? undefined,
      });
    },
    []
  );

  const onPaymentSuccess = (
    type: 'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | '',
    label: string
  ) => {
    setType(type);
    setInvoiceTitle(label);
    setIsInvoiceModalVisible(true);
  };

  const reactToMatch = (compliment: Compliment) => {
    if (availableItems && availableItems.itemsAvailable.compliment < 1) {
      logEvents('Rizz Purchase Screen Appeared');
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'COMPLIMENT',
          isSwipeable: false,
          onSuccess: onPaymentSuccess,
        },
      });
    } else {
      if (compliment.message.length > 0) {
        const compliments: Compliment[] = [];

        compliments.push(compliment);
        setIsModalVisible(true);
        setTimeout(() => {
          setIsModalVisible(false);
        }, 2500);
        setCompliments(compliments);
      }
    }
  };

  const localMatchData = useMemo(() => {
    if (matchList) {
      return matchList;
    } else {
      return [];
    }
  }, [matchList]);

  let componentToRender: ReactNode = null;
  switch (section) {
    case 'WATCHLIST':
      componentToRender = (
        <Bingelist
          bingeList={localMatchData[0].otherUserProfile.watchlist}
          index={index}
          reactToMatch={reactToMatch}
        />
      );
      break;
    case 'ARTISTS':
      componentToRender = (
        <Playlist
          index={index}
          playlist={localMatchData[0].otherUserProfile.artists}
          reactToMatch={reactToMatch}
        />
      );
      break;
    case 'POV_MEMES':
      componentToRender = (
        <PovMemes
          index={index}
          povMemes={localMatchData[0].matchCompatibility.pov}
          reactToMatch={reactToMatch}
        />
      );
      break;
    case 'PHOTO_DUMP':
      componentToRender = (
        <PhotoDump
          index={index}
          photos={localMatchData[0].otherUserProfile.userMedia}
          reactToMatch={reactToMatch}
        />
      );
      break;
    case 'PROMPTS':
      componentToRender = (
        <Prompt
          answer={localMatchData[0].otherUserProfile.bio}
          prompt={localMatchData[0].otherUserProfile.prompt}
          reactToMatch={reactToMatch}
        />
      );
      break;
    default:
      break;
  }
  const navigateToPrevScreen = () => {
    console.log(navigation.canGoBack());
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const contextValue = useMemo(() => {
    return {
      index,
      name: localMatchData[0].otherUserProfile.firstName,
      section,
    };
  }, [index, localMatchData, section]);

  const onDismissSuccessModal = useCallback(() => {
    console.log('reached dismiss modal');
    logEvents('Complement sent', {
      userId: localMatchData[0].otherUserProfile.userId,
      section,
      availableItems: availableItems?.itemsAvailable.compliment,
    });
    mutate({
      matchId: localMatchData[0].otherUserProfile.userId,
      status: 'compliment',
      type: 'pendingMatch',
      userActions: {
        compliments,
      },
    });
    navigation.dispatch(StackActions.popToTop());
  }, [
    availableItems,
    compliments,
    localMatchData,
    logEvents,
    mutate,
    navigation,
    section,
  ]);

  const wrapperStyles = { paddingTop: Math.max(dimensions[12], top) };

  return (
    <ComplimentContext.Provider value={contextValue}>
      <ScreenFrame colors={[colors.white, colors.white]}>
        <View style={[styles.wrapper, wrapperStyles]}>
          <ComplimentHeader navigateToPrevScreen={navigateToPrevScreen} />
          <KeyboardAdjustableFrame style={{ marginBottom: 20 }}>
            <Animated.ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={{
                justifyContent: 'flex-end',
                flexGrow: 1,
              }}
            >
              {componentToRender}
            </Animated.ScrollView>
          </KeyboardAdjustableFrame>
        </View>
        <Modal
          statusBarTranslucent // determines whether the modal should go under the system statusbar.
          animationType="slide"
          presentationStyle="fullScreen"
          visible={isModalVisible}
          onShow={onDismissSuccessModal}
        >
          <SchmoozedYouSheet
            metaText={`Compliment sent! It’s their turn now :)`}
            userId={localMatchData[0].otherUserProfile.userId}
            name={
              localMatchData ? localMatchData[0].otherUserProfile.firstName : ''
            }
            photoUrl={
              localMatchData
                ? localMatchData[0].otherUserProfile.userMedia[0].photoUrl
                : ''
            }
          />
        </Modal>
        <Modal transparent visible={isInvoiceModalVisible}>
          <PaymentInvoiceModal
            title={invoiceTitle}
            type={type}
            onClose={() => setIsInvoiceModalVisible(false)}
          />
        </Modal>
      </ScreenFrame>
    </ComplimentContext.Provider>
  );
};

export default ComplimentScreen;
