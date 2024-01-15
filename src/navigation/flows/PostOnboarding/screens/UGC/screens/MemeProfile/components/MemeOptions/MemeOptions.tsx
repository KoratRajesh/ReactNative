import { Fragment } from 'react';
import { View } from 'react-native';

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

const MemeOptions = () => {
  const renderedOptions = optionsToRender.map((option, index) => {
    const { icon, label } = assetsMapping[option];
    const isLast = index === optionsToRender.length - 1;
    return (
      <Fragment key={option}>
        <View style={styles.optionWrapper}>
          <StyledText>{label}</StyledText>
          {icon}
        </View>
        <Show when={!isLast}>
          <Divider />
        </Show>
      </Fragment>
    );
  });
  return <View style={styles.wrapper}>{renderedOptions}</View>;
};

export default MemeOptions;
