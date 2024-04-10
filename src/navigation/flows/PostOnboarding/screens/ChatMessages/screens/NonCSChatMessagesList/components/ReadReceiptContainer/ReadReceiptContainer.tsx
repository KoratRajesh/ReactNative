import { ArrowIcon, CrossIcon, StyledText, TextButton } from '@components';
import { colors, dimensions } from '@foundation';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { useFetchInitData } from '@hooks';

const ReadReceiptContainer = ({ onPressCrossIcon }) => {
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  if (
    !userAppConfig ||
    (userAppConfig && !userAppConfig.showReadReceiptContainer)
  ) {
    return null;
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.innerWrapper}>
        <FastImage
          source={require('@images/common/read-receipt-icon.webp')}
          style={styles.iconImage}
        />
        <StyledText
          style={{
            flex: 1,
            color: colors.onyxBlue,
          }}
        >
          Know when your messages have been read
        </StyledText>
        <Pressable onPress={onPressCrossIcon}>
          <CrossIcon color={colors.steelBlue} size={20} />
        </Pressable>
      </View>
      <View style={styles.divider} />
      <View>
        <TextButton
          icon={<ArrowIcon color={colors.blueTypo} size={dimensions[3]} />}
          label="Get read receipts"
        />
      </View>
    </View>
  );
};

export default ReadReceiptContainer;
