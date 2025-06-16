import { ArrowIcon, BaseButton, Show, TextButton } from '@components';
import { colors } from '@foundation';
import { View } from 'react-native';
import { Props } from './types';
import styles from './styles';

const Footer = ({
  showTextButton,
  onPressMainCTA,
  onPressTextCTA,
  icon,
  mainCTA,
  textCTA,
  isDisabled,
}: Props) => {
  return (
    <View style={styles.shadowWrapper}>
      <View style={styles.buttonWrapper}>
        <BaseButton
          icon={icon}
          isDisabled={isDisabled}
          label={mainCTA}
          onPress={onPressMainCTA}
        />
        <Show when={showTextButton ? !!textCTA : false}>
          <View
            style={{
              alignSelf: 'center',
              marginTop: 8,
            }}
          >
            <TextButton
              colorScheme="red"
              icon={<ArrowIcon color={colors.semantics.cinnamonRed} />}
              label={textCTA!}
              onPress={onPressTextCTA}
            />
          </View>
        </Show>
      </View>
    </View>
  );
};

export default Footer;
