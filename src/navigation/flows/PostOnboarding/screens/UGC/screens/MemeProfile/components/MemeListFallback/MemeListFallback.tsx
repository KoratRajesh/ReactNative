import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { PlusIcon, Show, StyledText, BaseButton } from '@components';
import styles from './styles';
import { Props } from './types';
import { colors, dimensions } from '@foundation';

const MemeListFallback = ({
  title,
  subtitle,
  showAddButton,
  onAddPress,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={require('@images/UGCFlow/cat-box.webp')}
        style={styles.catBox}
      />
      <View style={styles.infoWrap}>
        <StyledText style={styles.titleText} variant="b1-m">
          {title}
        </StyledText>
        <StyledText style={styles.subtitleText} variant="b1">
          {subtitle}
        </StyledText>
      </View>
      <Show when={showAddButton}>
        <View style={{ alignItems: 'center' }}>
          <BaseButton
            icon={<PlusIcon color={colors.common.white} size={dimensions[4]} />}
            label="Add meme"
            size="sm"
            onPress={onAddPress}
          />
        </View>
      </Show>
    </View>
  );
};

export default MemeListFallback;
