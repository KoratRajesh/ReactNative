import { ArrowIcon, StyledText, TextButton } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

const ReadReceiptContainer = () => {
  return (
    <View
      style={{
        borderRadius: 12,
        backgroundColor: colors.paleBlue,
        gap: 12,
        padding: 12,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
        }}
      >
        <FastImage />
        <StyledText>Know when your messages have been read</StyledText>
      </View>
      <View
        style={{
          height: 1.2,
          width: '100%',
          backgroundColor: colors.dividerColor,
        }}
      />
      <TextButton
        icon={<ArrowIcon color={colors.blueTypo} size={dimensions[3]} />}
        label="Get read receipts"
      />
    </View>
  );
};

export default ReadReceiptContainer;
