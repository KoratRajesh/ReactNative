import { Pressable, View } from 'react-native';
import styles from './styles';
import { InfoIcon, PlusIcon, Show, StyledText, TickIcon } from '@components';
import { colors, dimensions } from '@foundation';
import { Props } from './types';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const AddToMyProfileButtons = ({
  onTapAddToProfile,
  onTapInfo,
  isAdded,
}: Props) => {
  const showInfoIcon = !(
    primitiveStorage.getBoolean(MetaInfoStorageKeys.ShouldHidePiProfileTip) ??
    false
  );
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
            <PlusIcon
              color={colors.primary.blueShadesBlue_6}
              size={dimensions[4]}
            />
          }
        >
          <TickIcon
            color={colors.primary.blueShadesBlue_6}
            size={dimensions[4]}
          />
        </Show>
        <StyledText style={styles.buttonText} variant="b2">
          {`${isAdded ? 'Added to your profile' : 'Add to my profile'}`}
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
