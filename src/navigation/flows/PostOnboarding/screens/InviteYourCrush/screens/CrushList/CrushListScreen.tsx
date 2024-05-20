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
import { CrushData, useCrushListQuery } from '@hooks';
import { FlashList } from '@shopify/flash-list';
import { useMemo, useRef, useState } from 'react';

import { Dimensions, RefreshControl, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CrushInfoCard, InfoBottomSheet } from './components';
import styles from './styles';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const CrushListScreen = ({ navigation }: Props) => {
  const onPress = (item) => {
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
  const renderCard = ({ item }) => {
    return <CrushInfoCard data={item} onPress={() => onPress(item)} />;
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const {
    data: crushData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = useCrushListQuery();
  const dataToRender = useMemo(() => {
    if (!crushData) return [];
    return crushData.pages.flatMap((each) => each.candidateDetails);
  }, [crushData]);
  const totalCountToRender = useMemo(() => {
    if (!crushData) return 0;
    return crushData.pages[0].totalCount;
  }, [crushData]);

  const [selectedData, setSelectedData] = useState<CrushData>();

  const { top } = useSafeAreaInsets();

  const onGoBack = () => {
    navigation.goBack();
    AnalyticsManager.logEvent({
      eventType: EventEnum.InviteYourCrushScreen,
      eventName: 'Cross button',
    });
  };

  const onPressInvite = () => {
    navigation.navigate('InviteInstructions');
    AnalyticsManager.logEvent({
      eventType: EventEnum.InviteYourCrushScreen,
      eventName: 'Invite Top Button',
    });
  };
  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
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
              icon={
                <CrossIcon
                  color={colors._newColors.primary.yaleBlue}
                  size={dimensions[5]}
                />
              }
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
              backgroundColor: colors._newColors.others.blueL5,
              alignSelf: 'center',
              marginVertical: 12,
              gap: 16,
              borderRadius: 20,
            }}
          >
            <StyledText variant="b2-m">
              You invited {totalCountToRender} people
            </StyledText>
          </View>
          <Show when={!!dataToRender}>
            <View
              style={{
                flex: 1,
                paddingHorizontal: 16,
              }}
            >
              <FlashList
                data={dataToRender}
                estimatedItemSize={(Dimensions.get('screen').width - 48) / 2}
                numColumns={2}
                renderItem={renderCard}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                  paddingBottom: 120,
                }}
                refreshControl={
                  <RefreshControl
                    refreshing={isRefetching}
                    onRefresh={refetch}
                  />
                }
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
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
