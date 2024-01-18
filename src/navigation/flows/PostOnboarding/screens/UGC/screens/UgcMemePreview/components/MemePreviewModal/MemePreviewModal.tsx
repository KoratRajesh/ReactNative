import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { colors } from '@foundation';
import { Divider, Show, StyledText } from '@components';
import { Fragment } from 'react';
const optionsToRender = ['pin', 'privacy', 'delete'];

const MemePreviewModal = ({ onClose }: Props) => {
  const assetsMapping = {
    pin: {
      title: 'Pin',
      onPress: () => console.log('pin'),
      color: colors.black,
    },
    privacy: {
      title: 'Privacy',
      onPress: () => console.log('privacy'),
      color: colors.black,
    },
    delete: {
      title: 'Delete',
      onPress: () => console.log('delete'),
      color: colors.red,
    },
  };
  const renderOptions = optionsToRender.map((option, index) => {
    const { title, color, onPress } = assetsMapping[option];
    return (
      <Fragment key={option}>
        <Pressable
          style={{ paddingVertical: 16, alignItems: 'center' }}
          onPress={onPress}
        >
          <StyledText style={{ color }}>{title}</StyledText>
        </Pressable>
        <Show when={index !== optionsToRender.length - 1}>
          <Divider />
        </Show>
      </Fragment>
    );
  });
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>{renderOptions}</View>
    </View>
  );
};

export default MemePreviewModal;
