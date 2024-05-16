import { MenuHorizontalIcon, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';

const ReadReceiptGuide = ({ onDismiss, onPressButton }) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[5], bottom),
    paddingTop: Math.max(dimensions[12], top),
  };
  return (
    <Pressable style={[styles.wrapper, wrapperStyle]} onPress={onDismiss}>
      <View style={styles.headerWrapper}>
        <View style={styles.topHeader}>
          <TopNavIconButton
            size="md"
            icon={
              <MenuHorizontalIcon
                color={colors._newColors.primary.yaleBlue}
                size={dimensions[4]}
              />
            }
            onPress={() => {
              onPressButton();
            }}
          />
        </View>
      </View>
      <FastImage
        resizeMode="contain"
        source={require('@images/chat-screen/read-receipt-tooltip.webp')}
        style={styles.tooltipImage}
      />
    </Pressable>
  );
};

export default ReadReceiptGuide;
