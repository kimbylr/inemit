'use client';

import { LearnItemDetailPopup } from '@/compositions/learn-item-detail-popup';
import { editItem } from '@/db/actions';
import { IconEdit } from '@/elements/icons/edit';
import { markDoublets } from '@/helpers/mark-doublets';
import { onChooseImg } from '@/helpers/unsplash';
import { LearnItem, UnsplashImage } from '@/types/types';
import { FC, useState } from 'react';
import { ImagePicker } from './image-picker';

type Props = {
  listId: string;
  items?: LearnItem[];
  filterBy?: {
    search?: string;
    doublets?: boolean;
  };
};

export const ItemsTable: FC<Props> = ({
  listId,
  items = [],
  filterBy: { search, doublets } = {},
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
          <tr>
            <th />
            <th>{/* <div className="w-11" /> */}</th>
            <th className="4/5 sm:w-1/2 md:w-1/3">
              <span className="max-sm:hidden">Vokabel</span>
            </th>
            <th className="w-2/5 md:w-1/3 max-sm:hidden">Abfrage</th>
            <th className="w-1/5 max-md:hidden">Zusatz</th>
            <th>
              <div className="w-7" />
            </th>
          </tr>
        </thead>
        <tbody>
          {indexedItems.map((item) => (
            <tr key={item.id} className="border-t-2 border-dotted border-gray-75 pt-4 pb-1">
              <td>
                <Edit onClick={() => setShowDetail(item)} />
              </td>
              <td>
                <span className="text-xs text-gray-60">{item.index}</span>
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

              <td className="leading-3">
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
