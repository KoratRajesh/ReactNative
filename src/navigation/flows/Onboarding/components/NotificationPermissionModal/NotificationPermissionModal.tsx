import { View } from 'react-native';
import styles from './styles';
import { BaseButton, StyledText } from '@components';
import { Props } from './types';
import FastImage from 'react-native-fast-image';

const NotificationPermissionModal = ({ onTapAllowNotification }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.bottomWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/notification-center/empty-notification.webp')}
          style={styles.notifIcon}
        />
        <StyledText style={styles.title} variant="b1-m">
          Turn notifications ON to know when your DOB is updated
        </StyledText>
        <StyledText style={styles.title} variant="b1-m">
          We will review your ID proof and get back to you soon.
        </StyledText>
        <BaseButton
          label={'Allow notification'}
          onPress={onTapAllowNotification}
        />
      </View>
    </View>
  );
};

export default NotificationPermissionModal;
