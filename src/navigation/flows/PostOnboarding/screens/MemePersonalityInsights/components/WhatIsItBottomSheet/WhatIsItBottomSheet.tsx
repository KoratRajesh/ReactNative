import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';

const WhatIsItBottomSheet = () => {
  return (
    <View style={styles.bottomSheet}>
      <View style={styles.bottomSheetContent}>
        <View style={styles.headerWrap}>
          <StyledText variant="h4">What is Schmooze personality?</StyledText>
          <StyledText style={styles.infoText} variant="b2-m">
            Schmooze uses AI to analyse your meme swipe, conversation with riya
            and derive insights from it
          </StyledText>
        </View>
        <View style={styles.headerWrap}>
          <StyledText variant="h4">Where can I find this?</StyledText>
          <StyledText style={styles.infoText} variant="b2-m">
            You can find your personality insights on the profile page
          </StyledText>
        </View>
      </View>
      <FastImage
        resizeMode="contain"
        source={require('@images/meme-personality-insights/find-insights.webp')}
        style={{
          marginTop: 20,
          alignSelf: 'center',
          height: 282,
          width: 233,
        }}
      />
    </View>
  );
};

export default WhatIsItBottomSheet;
