'use client';

import { Menu } from '@/components/menu';
import { IconLogo } from '@/elements/icons/logo';
import { classNames } from '@/helpers/class-names';
import { List } from '@/types/types';
import Link from 'next/link';
import { FC } from 'react';

export const Header: FC<{ lists: List[] }> = ({ lists }) => (
  <header
    className={classNames(
      'bg-gradient-to-b from-primary-100 to-primary-150',
      // shadow only downwards => clip, but that opens stacking context => z-index
      'shadow-[0_5px_15px_#00000066] [clip-path:inset(0_0_-100vmax_0)] relative z-10',
      'w-full select-none flex justify-between gap-4 px-6 py-2',
    )}
  >
    <div className="text-gray-98 size-12">
      <IconLogo className="w-10 sm:hidden" />
    </div>

    <Link
      href="/"
      className="text-gray-98 leading-none mt-1 flex justify-center focus-primary rounded"
    >
      <IconLogo className="w-10 hidden sm:block" />
      <span className="font-massive text-xxl sm:ml-4">inemit!</span>
    </Link>

    <div className="z-50 relative left-4 size-12 flex items-center justify-center">
      <Menu lists={lists} />
    </div>
  </header>
);
