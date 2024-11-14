import { StyledText } from '@components';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
const TicketStatus = () => {
  return (
    <View style={styles.ticketStatusWrapper}>
      <View style={styles.ticketStatusText}>
        <FastImage
          source={require('@images/customer-support/ticket-empty.webp')}
          style={styles.ticketImage}
        />
        <StyledText variant="b2-m">No open tickets!</StyledText>
      </View>
    </View>
  );
};

export default TicketStatus;
