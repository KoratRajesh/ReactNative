import { Fragment, useMemo } from 'react';
import { Pressable, View } from 'react-native';

import { useFetchMemeOfficerData } from '@hooks';
import { Divider, Show, StyledText } from '@components';

import { Props } from './types';
import styles from './styles';

const commonOptions = [
  {
    title: 'Select',
    onPress: () => console.log('Select'),
  },
  {
    title: 'Privacy Settings',
    onPress: () => console.log('Privacy Settings'),
  },
  {
    title: 'FAQs',
    onPress: () => console.log('FAQs'),
  },
  {
    title: 'Schmooze guidelines',
    onPress: () => console.log('Schmooze guidelines'),
  },
];

const MemeProfileOptionsModal = ({
  onClose,
  presentEditHandleSheet,
}: Props) => {
  const { data: ugcUser } = useFetchMemeOfficerData({
    select: (data) => data.ugcUser,
  });

  const isFeaturedCreator = ugcUser?.type === 'UGC_FEATURED_CREATOR' ?? false;

  const optionsToRender = useMemo(() => {
    if (isFeaturedCreator) {
      return [
        ...commonOptions.slice(0, 1),
        { title: 'Edit Handle', onPress: presentEditHandleSheet },
        ...commonOptions.slice(1),
      ];
    }
    return commonOptions;
  }, [isFeaturedCreator, presentEditHandleSheet]);

  const renderedOptions = useMemo(() => {
    return optionsToRender.map((option, i) => {
      const isLast = i === optionsToRender.length - 1;

      return (
        <Fragment key={option.title}>
          <Pressable style={styles.item} onPress={option.onPress}>
            <StyledText style={{ textAlign: 'center' }}>
              {option.title}
            </StyledText>
          </Pressable>
          <Show when={!isLast}>
            <Divider />
          </Show>
        </Fragment>
      );
    });
  }, [optionsToRender]);

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>{renderedOptions}</View>
    </View>
  );
};

export default MemeProfileOptionsModal;
