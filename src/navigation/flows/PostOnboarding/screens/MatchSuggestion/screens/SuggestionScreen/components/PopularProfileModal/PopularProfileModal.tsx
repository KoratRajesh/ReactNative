import { View, Pressable, Image, StyleSheet } from 'react-native';
import styles from './styles';
import { Props } from './types';
import FastImage from 'react-native-fast-image';
import {
  BaseButton,
  IconButton,
  StyledText,
  TextButton,
  UptrendIcon,
} from '@components';
import { colors, dimensions } from '@foundation';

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
        <ProfileImage uri={uri} />
        <View style={styles.section}>
          <StyledText style={styles.text} variant="h2">
            {name} is popular on Schmooze!
          </StyledText>
          <StyledText style={[styles.text, { color: colors.onyx }]}>
            To increase your chances of getting Schmoozed by {name}, try sending
            Compliments{' '}
          </StyledText>
        </View>
        <View style={[styles.section, { alignItems: 'center' }]}>
          <BaseButton
            label="Send a Compliment"
            size="md"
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
              colorScheme="emeraldGreen"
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

const ProfileImage = ({ uri }: { uri: string }) => (
  <View style={styles.image}>
    <View style={styles.iconWrapper}>
      <IconButton
        colorScheme="emeraldGreen"
        size="md"
        icon={
          <UptrendIcon
            color={colors.cardGreenColor}
            size={dimensions[5]}
            strokeWidth={2.4}
          />
        }
      />
    </View>
    <View style={[styles.image, { flex: 1, overflow: 'hidden' }]}>
      <Image
        blurRadius={50}
        source={{ uri }}
        style={{ flex: 1, ...StyleSheet.absoluteFillObject }}
      />
      <FastImage resizeMode="contain" source={{ uri }} style={{ flex: 1 }} />
    </View>
  </View>
);
