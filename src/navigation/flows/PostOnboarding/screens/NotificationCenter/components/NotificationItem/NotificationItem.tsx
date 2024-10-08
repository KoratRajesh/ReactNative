import { NotificationCenterItem } from '@hooks';
import { StyledText } from '@components';
import { View } from 'react-native';

const NotificationItem = ({ data }: { data: NotificationCenterItem }) => {
  return (
    <View>
      <StyledText>{data.createdAt}</StyledText>
    </View>
  );
};

export default NotificationItem;
