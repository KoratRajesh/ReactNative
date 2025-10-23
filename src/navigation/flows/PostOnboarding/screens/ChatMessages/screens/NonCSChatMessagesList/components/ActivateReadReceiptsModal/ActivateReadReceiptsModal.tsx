import { PrimaryButton, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { Props } from './types';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';

const ActivateReadReceiptsModal = ({
  onClose,
  balance,
  onPressActivateForThisChat,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <View style={styles.topInfoWrap}>
          <FastImage
            source={require('@images/common/read-receipt-icon.webp')}
            style={styles.image}
          />
          {balance && balance > 0 ? (
            <View style={styles.balanceInfoView}>
              <StyledText>{`${balance} Left`}</StyledText>
            </View>
          ) : null}
        </View>
        <StyledText style={styles.title}>
          Activate Read Receipts to know when your messages are seen
        </StyledText>
        <PrimaryButton
          label={'Activate for this chat'}
          onPress={onPressActivateForThisChat}
        />
      </View>
    </View>
  );
};

export default ActivateReadReceiptsModal;
