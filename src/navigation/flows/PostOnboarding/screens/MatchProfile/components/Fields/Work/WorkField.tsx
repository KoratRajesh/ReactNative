import { Image } from 'react-native';

import { ProfileLabelValueField } from '../../../../../components';

import styles from './styles';

import type { Props } from './types';

const WorkField = ({ name }: Props) => {
  return (
    <ProfileLabelValueField
      title={name}
      icon={
        <Image
          source={require('@images/common/briefcase.webp')}
          style={styles.image}
        />
      }
    />
  );
};

export default WorkField;
