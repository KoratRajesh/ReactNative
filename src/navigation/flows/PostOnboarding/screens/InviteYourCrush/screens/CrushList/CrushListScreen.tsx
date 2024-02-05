import {
  BaseButton,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  CrossIcon,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { CrushData } from '@hooks';
import { FlashList } from '@shopify/flash-list';
import { useRef, useState } from 'react';

import { Dimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CrushInfoCard, InfoBottomSheet } from './components';
import styles from './styles';
import { Props } from './types';

const CrushListScreen = ({ navigation }: Props) => {
  const renderCard = ({ item }) => {
    const onPress = () => {
      setSelectedData(item);
      if (item.state === 'MATCH_CREATED') {
        navigation.navigate('ChatMessages', {
          screen: 'NonCSChatMessagesList',
          params: {
            chatRoomId: item.chatroomId,
          },
        });
      } else bottomSheetRef.current?.present();
    };
    return <CrushInfoCard data={item} onPress={onPress} />;
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const data = [
    {
      name: 'hello',
      state: 'INVITE_SENT',
      profilePic: 'string',
      crushDetails: {
        providerMeta: '+919407552095',
        description: '',
        invitedDateMsg: 'Invited 3 days ago',
      },
    },

    {
      name: 'hello',
      state: 'CRUSH_ON_APP',
      crushDetails: {
        providerMeta: '+919407552095',
        description: '',
        invitedDateMsg: 'Invited 3 days ago',
      },
    },
    {
      name: 'asas',
      state: 'NOT_COMPATIBLE',
      crushDetails: {
        providerMeta: '+919407552095',
        description: '',
        invitedDateMsg: 'Invited 3 days ago',
      },
    },
    {
      name: 'asasasas',
      state: 'COMPATIBILITY_SURGE',
      crushDetails: {
        providerMeta: '+919407552095',
        description: '',
        invitedDateMsg: 'Invited 3 days ago',
      },
    },
    {
      name: 'left the app',
      state: 'LEFT_THE_APP',
      crushDetails: {
        providerMeta: '+919407552095',
        description: '',
        invitedDateMsg: 'Invited 3 days ago',
      },
    },
    {
      name: 'not active',
      state: 'NOT_ACTIVE',
      crushDetails: {
        providerMeta: '+919407552095',
        description: 'On schmooze',
        invitedDateMsg: 'Invited 3 days ago',
      },
    },
    {
      name: 'hello',
      state: 'INVITE_SENT',
      profilePic: 'string',
      crushDetails: {
        providerMeta: '+919407552095',
        description: '',
        invitedDateMsg: 'Invited 3 days ago',
      },
    },

    {
      name: 'hello',
      state: 'CRUSH_ON_APP',
      crushDetails: {
        providerMeta: '+919407552095',
        description: '',
        invitedDateMsg: 'Invited 3 days ago',
      },
    },
    {
      name: 'asas',
      state: 'NOT_COMPATIBLE',
      crushDetails: {
        providerMeta: '+919407552095',
        description: '',
        invitedDateMsg: 'Invited 3 days ago',
      },
    },
    {
      name: 'asasasas',
      state: 'COMPATIBILITY_SURGE',
      crushDetails: {
        providerMeta: '+919407552095',
        description: '',
        invitedDateMsg: 'Invited 3 days ago',
      },
    },
    {
      name: 'left the app',
      state: 'USER_SCHMOOZED',
      crushDetails: {
        providerMeta: '+919407552095',
        description: '',
        invitedDateMsg: 'Invited 3 days ago',
      },
    },
    {
      name: 'not active',
      state: 'MATCH_CREATED',
      crushDetails: {
        providerMeta: '+919407552095',
        description: 'On schmooze',
        invitedDateMsg: 'Invited 3 days ago',
      },
    },
  ];

  // const { data: crushData } = useCrushListQuery();

  const [selectedData, setSelectedData] = useState<CrushData>();

  const { top } = useSafeAreaInsets();

  const onGoBack = () => {
    navigation.goBack();
  };

  const onPressInvite = () => {
    navigation.navigate('InviteInstructions');
  };

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View
          style={{
            flex: 1,
            top: Math.max(top, 48),
          }}
        >
          <View style={styles.header}>
            <TopNavIconButton
              icon={<CrossIcon color={colors.steelBlue} size={dimensions[5]} />}
              onPress={onGoBack}
            />
            <OutlinedText>Your crushes</OutlinedText>
            <View style={{ flex: 1 }} />
            <BaseButton label="💌 Invite" size="sm" onPress={onPressInvite} />
          </View>
          <View
            style={{
              padding: 4,
              width: Dimensions.get('screen').width - 40,
              alignContent: 'center',
              alignItems: 'center',
              backgroundColor: colors.blueL5,
              alignSelf: 'center',
              marginVertical: 12,
              borderRadius: 20,
            }}
          >
            <StyledText variant="b2-m">You invited 10 people</StyledText>
          </View>
          <Show when={!!data}>
            <View
              style={{
                flex: 1,
                paddingHorizontal: 16,
              }}
            >
              <FlashList
                data={data}
                estimatedItemSize={(Dimensions.get('screen').width - 48) / 2}
                numColumns={2}
                renderItem={renderCard}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                  paddingBottom: 120,
                }}
              />
            </View>
          </Show>
        </View>
      </ScreenFrame>
      <BottomSheet ref={bottomSheetRef}>
        <InfoBottomSheet data={selectedData} />
      </BottomSheet>
    </BottomSheetProvider>
  );
};

export default CrushListScreen;
