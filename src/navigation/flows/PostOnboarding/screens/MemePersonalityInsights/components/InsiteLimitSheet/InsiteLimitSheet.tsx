import { View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import Tip from '@components/oasis/Tooltip/Tip';
import { StyledText } from '@components';
import { colors } from '@foundation';

const InsiteLimitSheet = () => {
  return (
    <View style={styles.bottomSheet}>
      <View style={styles.wrapper}>
        <View style={styles.bodyWrapper}>
          <LimitInfoTooltip />
          <FastImage
            resizeMode="contain"
            source={require('@images/meme-personality-insights/insite_limit.webp')}
            style={styles.infoImageWrap}
          />
        </View>
      </View>
    </View>
  );
};

const LimitInfoTooltip = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.tipWrapper}>
        <Tip
          color={colors.typography.vampireBlack}
          size={8}
          tipPosition="down"
        />
      </View>
      <View style={styles.toolTipTextWrapper}>
        <StyledText style={styles.tooltipText} variant="b2-m">
          You can add only 10 insights to your profile. Remove an existing
          insight to add this one
        </StyledText>
      </View>
    </View>
  );
};

export default InsiteLimitSheet;
