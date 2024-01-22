import { Fragment, useCallback, useMemo } from 'react';
import { Pressable, View } from 'react-native';

import {
  DeleteIcon,
  Divider,
  SelectIcon,
  SettingsIcon,
  Show,
  StyledText,
  PinIcon,
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { MemeProfileNavigationProp } from '../../types';
import { Props } from './types';

const assetsMapping = {
  select: {
    icon: <SelectIcon color={colors.black} size={dimensions[4]} />,
    label: 'Select',
  },
  delete: {
    icon: (
      <DeleteIcon color={colors.red} size={dimensions[5]} strokeWidth={2} />
    ),
    label: 'Delete',
  },
  settings: {
    icon: <SettingsIcon color={colors.black} size={dimensions[4]} />,
    label: 'Settings',
  },
  pin: {
    icon: <PinIcon color={colors.black} size={dimensions[4]} />,
    label: 'Pin',
  },
};

const optionsToRender = ['select', 'pin', 'settings', 'delete'];

const MemeOptions = ({ index, onClose }: Props) => {
  const navigation = useNavigation<MemeProfileNavigationProp>();

  const navigateToUgcActions = useCallback(() => {
    onClose();
    setTimeout(() => {
      navigation.navigate('UgcActions', { index });
    }, 200);
  }, [index, navigation, onClose]);

  const functionsMap = useMemo(() => {
    return {
      select: navigateToUgcActions,
      delete: navigateToUgcActions,
      settings: navigateToUgcActions,
      pin: navigateToUgcActions,
    };
  }, [navigateToUgcActions]);
  const renderedOptions = optionsToRender.map((option, index) => {
    const { icon, label } = assetsMapping[option];
    const isLast = index === optionsToRender.length - 1;
    return (
      <Fragment key={option}>
        <Pressable style={styles.optionWrapper} onPress={functionsMap[option]}>
          <StyledText>{label}</StyledText>
          {icon}
        </Pressable>
        <Show when={!isLast}>
          <Divider />
        </Show>
      </Fragment>
    );
  });
  return <View style={styles.wrapper}>{renderedOptions}</View>;
};

export default MemeOptions;
