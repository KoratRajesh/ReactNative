import { View, Pressable } from 'react-native';
import styles from './styles';
import { Props } from './types';
import FastImage from 'react-native-fast-image';
import { BaseButton, StyledText, TextButton } from '@components';

const PopularProfileModal = ({
  name,
  onClose,
  onPressCompliment,
  onPressSchmooze,
  uri,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <FastImage source={{ uri }} style={styles.image} />
        <View style={styles.section}>
          <StyledText style={styles.text} variant="h2">
            {name} is popular on Schmooze!
          </StyledText>
          <StyledText style={styles.text}>
            To increase your chances of getting Schmoozed by {name}, try sending
            Compliments{' '}
          </StyledText>
        </View>
        <View>
          <BaseButton
            label="Send a Compliment"
            icon={
              <FastImage
                source={require('@images/common/Thunder3D.webp')}
                style={styles.flashIcon}
              />
            }
            onPress={onPressCompliment}
          />
          <View style={styles.textButton}>
            <TextButton
              label="Send schmooze anyway"
              onPress={onPressSchmooze}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default PopularProfileModal;
