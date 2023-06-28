import { IconButton } from '@components';
import type { Props as IconButtonProps } from '../IconButton/types';

const TopNavIcon = ({ icon, size = 'md', ...props }: IconButtonProps) => {
  return <IconButton showShadow icon={icon} {...props} size={size} />;
};

export default TopNavIcon;
