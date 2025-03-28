import { View, Pressable } from 'react-native';
import { styles } from './styles';
import { ForwardIcon, Show, StyledText } from '@components';
import FastImage from 'react-native-fast-image';
import { Props } from './types';
import { colors } from '@foundation';

const MemeHandle = ({
  onTapHandleName,
  showCreatorDetails,
  handleName,
  platformUrl,
  profilePhoto,
}: Props) => {
  const handle =
    handleName.length > 20 ? handleName.slice(0, 20) + '...' : handleName;
  return (
    <Pressable style={styles.IGhandle} onPress={onTapHandleName}>
      <Show
        when={showCreatorDetails}
        fallback={
          <FastImage source={{ uri: platformUrl }} style={styles.handleImage} />
        }
      >
        <Show
          when={!!profilePhoto}
          fallback={
            <FastImage
              resizeMode="contain"
              source={require('@images/UGCFlow/featured-avtar.webp')}
              style={styles.creatorImageFrame}
            />
          }
        >
          <View style={styles.creatorAvtar}>
            <FastImage
              resizeMode="contain"
              source={require('@images/UGCFlow/fc-frame.webp')}
              style={styles.creatorImageFrame}
            />
            <FastImage
              resizeMode="cover"
              style={styles.creatorPhoto}
              source={{
                uri: profilePhoto,
              }}
            />
          </View>
        </Show>
      </Show>
      <StyledText numberOfLines={1} style={styles.handleName} variant="b2-m">
        {handle}
      </StyledText>
      <Show when={showCreatorDetails}>
        <FastImage
          source={require('@images/profile-verification-screen/blue-tick.webp')}
          style={styles.handleVerifiedIcon}
        />
      </Show>
      <ForwardIcon color={colors.background.white} size={12} />
    </Pressable>
  );
};

export default MemeHandle;
