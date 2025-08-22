import { Cog6ToothIcon, CodeBracketIcon, LightBulbIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'next-i18next';
import NavigationItems from './NavigationItems';
import { NavigationProps, MenuItem } from './NavigationItems';

interface NavigationItemsProps extends NavigationProps {
  slug: string;
}

const TeamNavigation = ({ slug, activePathname }: NavigationItemsProps) => {
  const { t } = useTranslation('common');

  const menus: MenuItem[] = [
    {
      name: 'Startup Ideas',
      href: `/teams/${slug}/ideas`,
      icon: LightBulbIcon,
      active: activePathname?.includes(`/teams/${slug}/ideas`),
    },
    {
      name: t('all-products'),
      href: `/teams/${slug}/products`,
      icon: CodeBracketIcon,
      active: activePathname === `/teams/${slug}/products`,
    },
    {
      name: t('settings'),
      href: `/teams/${slug}/settings`,
      icon: Cog6ToothIcon,
      active:
        activePathname?.startsWith(`/teams/${slug}`) &&
        !activePathname.includes('products') &&
        !activePathname.includes('ideas'),
    },
  ];

  return <NavigationItems menus={menus} />;
};

export default TeamNavigation;
