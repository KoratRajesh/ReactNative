import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';

const EmptyNotificationContainer = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.imageWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/notification-center/empty-notification.webp')}
          style={{
            flex: 1,
          }}
        />
      </View>
      <StyledText
        variant="h3"
        style={{
          textAlign: 'center',
        }}
      >
        No notifications yet
      </StyledText>
    </View>
  );
};

export default EmptyNotificationContainer;
