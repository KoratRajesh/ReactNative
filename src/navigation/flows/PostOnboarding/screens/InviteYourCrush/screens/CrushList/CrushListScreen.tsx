import { ScreenFrame, StyledText } from '@components';
import { FlashList } from '@shopify/flash-list';

import { View } from 'react-native';
import { CrushInfoCard } from './components';

const CrushListScreen = () => {
  const renderCard = () => {
    return <CrushInfoCard />;
  };

  return (
    <ScreenFrame>
      <View
        style={{
          flex: 1,
          padding: 20,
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
        <FlashList numColumns={2} renderItem={renderCard} />
      </View>
    </ScreenFrame>
  );
};

export default CrushListScreen;
