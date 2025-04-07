import { InfoIcon, ShareIcon, Show, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';

import { Props } from './types';
import styles from './styles';

const AddToMyProfileButtons = ({
  onTapAddToProfile,
  onTapInfo,
  isAdded,
}: Props) => {
  const showInfoIcon = false;
  return (
    <View style={styles.wrapper}>
      <Pressable
        style={[
          styles.buttonWrapper,
          !showInfoIcon && { justifyContent: 'center' },
        ]}
        onPress={isAdded ? null : onTapAddToProfile}
      >
        <Show
          when={isAdded}
          fallback={
            <ShareIcon
              color={colors.primary.blueShadesBlue_6}
              size={dimensions[4]}
            />
          }
        >
          <ShareIcon
            color={colors.primary.blueShadesBlue_6}
            size={dimensions[4]}
          />
        </Show>
        <StyledText style={styles.buttonText} variant="b2">
          {`Share with friends`}
        </StyledText>
      </Pressable>
      <Show when={showInfoIcon}>
        <Pressable style={styles.infoWrap} onPress={onTapInfo}>
          <InfoIcon
            color={colors.primary.blueShadesBlue_6}
            size={dimensions[4.5]}
          />
        </Pressable>
      </Show>
    </View>
  );
};

export default AddToMyProfileButtons;
