'use client';

import { classNames } from '@/helpers/class-names';
import React, { ButtonHTMLAttributes, FC } from 'react';

export const SimpleButton: FC<ButtonHTMLAttributes<HTMLButtonElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <button
    className={classNames(
      'inline-flex items-center justify-center gap-1.5',
      'bg-gray-90 py-[5px] px-2 rounded',
      'font-bold text-gray-50 hover:text-gray-35 uppercase text-xxs',
      className,
    )}
    {...props}
  >
    {children}
  </button>
);
