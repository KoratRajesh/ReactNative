import { ArrowIcon, BaseButton, BlurView, Show, TextButton } from '@components';
import { colors } from '@foundation';
import { View, Platform } from 'react-native';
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
      <Show when={Platform.OS == 'android'}>
        <View style={{ height: 2, opacity: 0.08 }}>
          <BlurView />
        </View>
      </Show>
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
              label={textCTA!}
              icon={
                <ArrowIcon color={colors._newColors.semantics.cinnamonRed} />
              }
              onPress={onPressTextCTA}
            />
          </View>
        </Show>
      </View>
    </View>
  );
};

export default Footer;
