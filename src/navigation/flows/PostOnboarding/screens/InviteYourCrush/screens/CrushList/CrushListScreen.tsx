import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import { FlashList } from '@shopify/flash-list';
import { useRef } from 'react';

import { View } from 'react-native';
import { CrushInfoCard, InfoBottomSheet } from './components';
// import { Props } from './types';

const CrushListScreen = () => {
  const renderCard = ({ item }) => {
    const onPress = () => {
      openBottomSheet();
    };
    return <CrushInfoCard data={item} onPress={onPress} />;
  };

  const openBottomSheet = () => {
    bottomSheetRef.current?.present();
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const data = [
    {
      name: 'hello',
      state: 'INVITE_SENT',
    },

    {
      name: 'hello',
      state: 'CRUSH_ON_APP',
    },
    {
      name: 'asas',
      state: 'NOT_COMPATIBLE',
    },
    {
      name: 'asasasas',
      state: 'COMPATIBILITY_SURGE',
    },
    {
      name: 'left the app',
      state: 'LEFT_THE_APP',
    },
    {
      name: 'not active',
      state: 'NOT_ACTIVE',
    },
  ];

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View
          style={{
            flex: 1,
          }}
        >
          {/* <View style={styles.header}></View> */}
          <View
            style={{
              padding: 4,
              width: '100%',
            }}
          >
            <StyledText variant="b2-m">You invited 10 people</StyledText>
          </View>
          <View
            style={{
              flex: 1,
              paddingHorizontal: 16,
            }}
          >
            <FlashList
              data={data}
              numColumns={2}
              renderItem={renderCard}
              contentContainerStyle={{
                padding: 0,
                backgroundColor: colors.red,
              }}
            />
          </View>
        </View>
      </ScreenFrame>
      <BottomSheet ref={bottomSheetRef}>
        <InfoBottomSheet />
      </BottomSheet>
    </BottomSheetProvider>
  );
};

export default CrushListScreen;
