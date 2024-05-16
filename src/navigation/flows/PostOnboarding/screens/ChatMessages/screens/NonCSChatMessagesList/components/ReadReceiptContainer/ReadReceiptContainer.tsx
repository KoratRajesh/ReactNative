import { ArrowIcon, CrossIcon, StyledText, TextButton } from '@components';
import { colors, dimensions } from '@foundation';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';

const ReadReceiptContainer = ({ onPressCrossIcon, onPressGetReadReceipt }) => {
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
            color: colors._newColors.typography.onyx,
          }}
        >
          Know when your messages have been read
        </StyledText>
        <Pressable onPress={onPressCrossIcon}>
          <CrossIcon color={colors._newColors.primary.yaleBlue} size={20} />
        </Pressable>
      </View>
      <View style={styles.divider} />
      <View>
        <TextButton
          label="Get read receipts"
          icon={
            <ArrowIcon
              color={colors._newColors.primary.yaleBlue}
              size={dimensions[3]}
            />
          }
          onPress={onPressGetReadReceipt}
        />
      </View>
    </View>
  );
};

export default ReadReceiptContainer;
