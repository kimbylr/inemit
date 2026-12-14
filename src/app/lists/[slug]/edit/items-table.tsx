'use client';

import { LearnItemDetailPopup } from '@/compositions/learn-item-detail-popup';
import { editItem } from '@/db/actions';
import { IconEdit } from '@/elements/icons/edit';
import { classNames } from '@/helpers/class-names';
import { markDoublets } from '@/helpers/mark-doublets';
import { percent, clamp } from '@/helpers/math';
import { onChooseImg } from '@/helpers/unsplash';
import { LearnItem, LearnItemProgress, LearnItemWithProgress, UnsplashImage } from '@/types/types';
import dayjs from 'dayjs';
import { FC, useState } from 'react';

import { IconItemEditSaved } from '@/elements/icons/item-edit-saved';
import 'dayjs/locale/de';
import relativeTime from 'dayjs/plugin/relativeTime';
import { ImagePicker } from '@/components/image-picker';
dayjs.extend(relativeTime);
dayjs.locale('de');

type Props = {
  listId: string;
  items?: LearnItemWithProgress[];
  filterBy?: {
    search?: string;
    doublets?: boolean;
  };
  showStats: boolean;
};

export const ItemsTable: FC<Props> = ({
  listId,
  items = [],
  filterBy: { search, doublets } = {},
  showStats,
}) => {
  const [showDetail, setShowDetail] = useState<LearnItem | null>(null);
  const [showImagePicker, setShowImagePicker] = useState<LearnItem | null>(null);

  let indexedItems = items.map((item, i) => ({ ...item, index: i + 1 }));

  if (doublets) {
    indexedItems = markDoublets(indexedItems).filter((item) => typeof item.doubletOf === 'number');
  }

  if (search) {
    const searchLowerCase = search.toLowerCase();
    indexedItems = indexedItems.filter(
      (item) =>
        item.prompt.toLowerCase().includes(searchLowerCase) ||
        item.promptAddition?.toLowerCase().includes(searchLowerCase) ||
        item.solution.toLowerCase().includes(searchLowerCase),
    );
  }

  if (indexedItems.length === 0) {
    return null;
  }

  return (
    <>
      <table className="w-full">
        <thead>
          {showStats ? (
            <tr>
              <th />
              <th />
              <th className="w-1/4">Vokabel</th>
              <th className="w-1/4">Abfrage</th>
              <th className="w-1/6">Zusatz</th>
              <th className="w-1/6">Fortschritt</th>
              <th className="w-1/6">Zeitplan</th>
              <th>
                <div className="w-7" />
              </th>
            </tr>
          ) : (
            <tr>
              <th />
              <th />
              <th className="w-4/5 sm:w-1/2 md:w-1/3">
                <span className="max-sm:hidden">Vokabel</span>
              </th>
              <th className="w-2/5 md:w-1/3 max-sm:hidden">Abfrage</th>
              <th className="w-1/5 max-md:hidden">Zusatz</th>
              <th>
                <div className="w-7" />
              </th>
            </tr>
          )}
        </thead>
        <tbody>
          {indexedItems.map((item) => (
            <tr key={item.id} className="border-t-2 border-dotted border-gray-75 pt-4 pb-1">
              <td>
                <Edit onClick={() => setShowDetail(item)} />
              </td>
              <td>
                <span className="text-gray-60">{item.index}</span>
              </td>

              <td className="max-w-[calc(100vw-120px)] overflow-hidden break-words">
                {item.solution}
                <span className="sm:hidden">
                  <br />
                  <span className="text-gray-50">{item.prompt}</span>
                </span>
              </td>
              <td className="text-gray-50 max-sm:hidden">{item.prompt}</td>
              <td className="text-gray-50 max-md:hidden">{item.promptAddition}</td>

              {showStats && (
                <>
                  <td>
                    <Mastery progress={item.progress} />
                  </td>
                  <td>
                    <Schedule progress={item.progress} />
                  </td>
                </>
              )}

              <td className="leading-3 text-right">
                {item.image && (
                  <Image imgSrc={item.image.urls.thumb} onClick={() => setShowImagePicker(item)} />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showDetail && (
        <LearnItemDetailPopup
          item={showDetail}
          listId={listId}
          onClose={() => setShowDetail(null)}
        />
      )}

      {showImagePicker && (
        <ImagePicker
          searchTerm={showImagePicker.solution}
          onSetImage={async (img: UnsplashImage | null) => {
            try {
              const savedItem = await editItem({
                listId,
                itemId: showImagePicker.id,
                item: { image: img, flagged: false },
              });

              if (!savedItem) throw new Error('Saving failed');
              if (img !== null && !savedItem.image) throw new Error('could not save image');

              setShowImagePicker(null);
              img && onChooseImg(img.onChooseImgUrl);
            } catch (error) {
              console.error(error);
            }
          }}
          onClose={() => setShowImagePicker(null)}
        />
      )}
    </>
  );
};

const Edit = ({ onClick }: { onClick: () => void }) => (
  <button
    className="-mx-1.5 p-1.5 text-gray-75 hover:text-gray-25 rounded-sm"
    onClick={onClick}
    type="button"
  >
    <IconEdit className="w-3.5" />
  </button>
);

const Image = ({ onClick, imgSrc }: { onClick: () => void; imgSrc: string }) => (
  <button
    type="button"
    onClick={onClick}
    className="text-gray-85 hover:text-gray-35 rounded-sm group"
  >
    <div className="relative">
      <img src={imgSrc} alt="" className="size-7 rounded-sm group-hover:opacity-50 object-cover" />
      <span className="absolute top-2 text-gray-25 flex justify-center w-full pointer-events-none">
        <IconEdit className="size-3.5 drop-shadow-[0_0_4px_white] hidden group-hover:block" />
      </span>
    </div>
  </button>
);

const Schedule: FC<{ progress: LearnItemProgress }> = ({
  progress: { due, updated, timesCorrect, timesWrong, stage },
}) => {
  const isNew = timesCorrect === 0 && timesWrong === 0;
  const daysSinceLastLearnt = isNew ? null : dayjs().diff(updated, 'days', true);
  const daysUntilDue = Math.max(dayjs(due).diff(dayjs(), 'days', true), 0);
  const lastCorrect = stage > 1;

  return (
    <div className="relative w-16 h-6">
      {/* timeline */}
      <span
        className="absolute w-full h-px bg-gray-75 my-3"
        style={{
          maskImage:
            'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
        }}
      />
      {/* now */}
      <span className="absolute left-8 inset-y-2 w-px h-2 bg-gray-75 " />

      {/* last */}
      {typeof daysSinceLastLearnt === 'number' && (
        <span
          className={classNames(
            'absolute size-2 inset-y-2 rounded-full',
            lastCorrect ? 'bg-primary-150' : 'bg-negative-200',
          )}
          style={{ left: 30 - daysToTimelineNum(daysSinceLastLearnt) }}
          title={`Zuletzt abgefragt: ${dayjs(updated).fromNow()} (${lastCorrect ? 'richtige Antwort' : 'falsche Antwort'})`}
        />
      )}
      {/* next */}
      <span
        className={classNames(
          'absolute size-2 inset-y-2 rounded-full',
          daysUntilDue === 0 ? 'border-2 border-gray-50 bg-white' : 'bg-gray-60',
        )}
        style={{ left: 30 + daysToTimelineNum(daysUntilDue) }}
        title={`${isNew ? 'Erstmals fällig' : 'Fällig'}: ${dayjs().to(due)}`}
      />
    </div>
  );
};

// returns 0–30 [px]
const daysToTimelineNum = (days: number) => Math.min(Math.log1p(days), 6) * 5;

const Mastery: FC<{ progress: LearnItemProgress }> = ({
  progress: { timesCorrect, timesWrong, stage, easiness, due },
}) => {
  // factors (0–1)
  const correctnessFactor = timesCorrect ? timesCorrect / (timesCorrect + timesWrong) : 0;
  const stageFactor = (stage - 1) / 3;
  const easinessFactor = (easiness - 1.3) / 1.2;

  // bonuses (0–0.1/0.2)
  const dueBonus = clamp(dayjs().diff(due, 'days', true), 0, 0.2) / 3000; // 1 month ≈ 0.01
  const correctnessBonus =
    timesCorrect > 20 ? 0.1 : correctnessFactor / (timesCorrect > 10 ? 10 : 20);

  const mastery = clamp(
    dueBonus + correctnessBonus + stageFactor * ((correctnessFactor + 2 * easinessFactor) / 3),
  );
  const formatted = percent(mastery);

  return (
    <div className="flex gap-2 items-center">
      {formatted === '100%' ? (
        <IconItemEditSaved className="size-4 text-primary-150" />
      ) : (
        <span className="relative size-4 border-4 rounded-full border-gray-85">
          <span
            className={classNames(
              'absolute size-4 border-4 rounded-full -top-1 -left-1',
              'border-gray-35',
            )}
            style={{
              maskImage: `conic-gradient(#000 ${18 * Math.floor(20 * mastery)}deg, transparent 0)`,
            }}
          />
        </span>
      )}
      {formatted}
    </div>
  );
};
