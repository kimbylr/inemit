import { getListToEdit } from '@/db/actions';
import { notFound } from 'next/navigation';
import { FC } from 'react';
import { ItemsList } from './items-list';

type Props = {
  params?: Promise<{ slug?: string }>;
};

const EditListPage: FC<Props> = async ({ params }) => {
  const slug = (await params)?.slug;
  const list = typeof slug === 'string' && (await getListToEdit(slug));

  if (!list) {
    notFound();
  }

  return <ItemsList list={list} />;
};

export default EditListPage;
