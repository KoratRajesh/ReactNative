import { View, Pressable } from 'react-native';
import styles from './styles';
import { StyledText } from '@components';
import { Props } from './types';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import { useFetchInitData } from '@hooks';

const DateSafetyModal = ({ onClose }: Props) => {
  const { data: dateSafelyData = [] } = useFetchInitData({
    select: (data) => data.dateSafelyData,
  });
  const renderItem = ({ item }) => (
    <View style={styles.itemWrapper}>
      <FastImage source={{ uri: item.blurredUrl }} style={styles.blurImage} />
      <View style={styles.itemDataWrapper}>
        <FastImage source={{ uri: item.url }} style={styles.image} />
        <View style={styles.textWrapper}>
          <StyledText style={styles.whiteText} variant="h4">
            {item.title}
          </StyledText>
          <StyledText style={styles.whiteText} variant="b2-m">
            {item.description}
          </StyledText>
        </View>
      </View>
    </View>
  );
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <View style={styles.topWrapper}>
          <View>
            <StyledText style={styles.safelyTitle} variant="h3">
              Date Safely
            </StyledText>
            <StyledText style={styles.grayText} variant="b2-m">
              by Schmooze Security
            </StyledText>
          </View>
          <FastImage
            source={require('@images/common/safety-badge.webp')}
            style={styles.badge}
          />
        </View>
        <View style={styles.flatlistContainer}>
          <FlatList
            horizontal
            contentContainerStyle={styles.scrollView}
            data={dateSafelyData}
            renderItem={renderItem}
          />
        </View>
      </View>
    </View>
  );
};

export default DateSafetyModal;
