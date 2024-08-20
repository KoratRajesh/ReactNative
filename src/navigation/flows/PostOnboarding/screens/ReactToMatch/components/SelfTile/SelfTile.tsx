import ImageTile from '../ImageTile';

import { useUserDetailsQuery } from '@hooks';
import { Props } from './types';

const SelfTile = ({ variant }: Props) => {
  const { data: profilePic } = useUserDetailsQuery({
    select: (data) => data.userMedia[0],
  });

  return <ImageTile url={profilePic?.photoUrl ?? ''} variant={variant} />;
};

export default SelfTile;
