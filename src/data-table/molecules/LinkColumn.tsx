import { type ReactNode } from 'react';
import { RouterLink, type LinkComponent } from '../../router/RouterAdapter';
import { MonoChip } from '../../atoms/MonoChip';
import type { DataTableColumn, RowDataBase } from '../DataTable';

export type LinkColumnVariant = 'chip' | 'text';

export type LinkColumnProps<D extends RowDataBase = RowDataBase> = Partial<Omit<DataTableColumn<D>, 'render'>> & {
  href: (id: string, row: D) => string;
  chars?: number;
  label?: (id: string, row: D) => ReactNode;
  variant?: LinkColumnVariant;
  /** The cells' link component; wins over `RouterAdapterProvider`'s `linkAs`. */
  linkAs?: LinkComponent;
};

const EMPTY = <span className="text-[12px] text-ds-gray-700">—</span>;

export function LinkColumn<D extends RowDataBase = RowDataBase>({
  href,
  chars = 12,
  label,
  variant = 'chip',
  linkAs,
  ...props
}: LinkColumnProps<D>): DataTableColumn<D> {
  return {
    key: 'linkColl',
    header: 'Link',
    ...props,
    render: ({ value, row }) => {
      if (!value) return EMPTY;
      const id = value as string;
      const content = label ? label(id, row.data) : `${id.slice(0, chars)} →`;
      const to = href(id, row.data);

      if (variant === 'text') {
        return (
          <RouterLink
            as={linkAs}
            href={to}
            onClick={(e) => e.stopPropagation()}
            className="text-[12px] text-ds-blue-900 hover:underline"
          >
            {content}
          </RouterLink>
        );
      }

      return (
        <MonoChip as={linkAs} href={to} onClick={(e) => e.stopPropagation()}>
          {content}
        </MonoChip>
      );
    },
  };
}
