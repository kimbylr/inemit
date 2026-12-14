'use client';

import { Checkbox } from '@/elements/checkbox';
import { TextField } from '@/elements/text-field';
import { classNames } from '@/helpers/class-names';
import { List } from '@/types/types';
import { FC, useEffect, useState } from 'react';
import { ListActions } from '../list-actions';
import { ItemsTable } from './items-table';

export const ItemsList: FC<{ list: List<'flaggedItems' | 'lastLearnt' | 'items'> }> = ({
  list,
}) => {
  const [search, setSearch] = useState('');
  const [showDoublets, setShowDoublets] = useState(false);
  const [showStats, setShowStats] = useState(false);

  const [isSticky, setIsSticky] = useState(false);
  useEffect(() => {
    const el = document.getElementById('sticky-search-container');
    const onScroll = () => setIsSticky(!!el && el.getBoundingClientRect().top <= 8);

    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <p className="spaced">
        In dieser Liste {list.items.length === 1 ? 'befindet' : 'befinden'} sich{' '}
        <strong>
          {list.items.length} {list.items.length === 1 ? 'Vokabel' : 'Vokabeln'}
        </strong>
        .
      </p>

      <section className={classNames(showStats && 'lg:-mx-24 xl:-mx-48')}>
        <div
          id="sticky-search-container"
          className={classNames(
            'top-2 xs:top-0 px-2 py-3 -mx-2 z-30 bg-gray-95 h-14 transition-all',
            isSticky &&
              'sticky max-xs:bg-white/60 max-xs:-mx-[17px] max-xs:px-4 max-xs:rounded-full max-xs:flex max-xs:items-center max-xs:backdrop-blur-lg max-xs:border max-xs:border-gray-85',
          )}
        >
          <div className="flex gap-4 items-center h-8">
            <TextField
              small
              value={search}
              placeholder="Suchen…"
              onChange={(e) => setSearch(e.target.value)}
              onClear={() => setSearch('')}
              className="!max-w-44"
              type="search"
              clearable
            />
            <Checkbox checked={showDoublets} onCheck={() => setShowDoublets((s) => !s)}>
              Doppelte<span className="max-sm:hidden"> anzeigen</span>
            </Checkbox>
            <div className="max-lg:hidden">
              <Checkbox checked={showStats} onCheck={() => setShowStats((s) => !s)}>
                Statistik
              </Checkbox>
            </div>
            {isSticky && (
              <>
                <div className="grow" />
                <div className="max-[540px]:hidden">
                  <ListActions slug={list.slug} small />
                </div>
              </>
            )}
          </div>
        </div>
        <div className="sticky max-xs:hidden h-px w-full bg-gray-85 top-14 z-10" />
        <div className="relative h-px w-full -top-px z-20 bg-gray-95" />

        <section className="mt-4">
          <ItemsTable
            items={list.items}
            listId={list.id}
            filterBy={{ doublets: showDoublets, search }}
            showStats={showStats}
          />
        </section>
      </section>
    </>
  );
};
