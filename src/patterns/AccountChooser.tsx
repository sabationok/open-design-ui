import type { ReactNode } from 'react';
import { Plus } from 'lucide-react';
import { Avatar } from '../atoms/Avatar';
import { Badge, type BadgeTone } from '../atoms/Badge';
import { Button } from '../components/ui/button';
import { Frame } from '../molecules/SectionCard';
import { ListRow } from '../molecules/ListRow';
import { DropdownMenu, type MenuItem } from '../molecules/Menu';

export interface ChooserAccount {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  /** A short state, e.g. «Signed in» (success) or «Expired» (warning). */
  status?: { label: string; tone: BadgeTone };
}

export interface AccountRowProps {
  account: ChooserAccount;
  onPick?: () => void;
  /** The row's ⋯ menu (sign out of this one, forget it). */
  menu?: MenuItem[];
}

// Avatar column (always: a picture or the initial) · name / email (truncate) · status badge · ⋯.
export function AccountRow({ account, onPick, menu }: AccountRowProps) {
  return (
    <ListRow
      leading={<Avatar text={account.name || account.email} src={account.avatarUrl} size="lg" />}
      title={account.name}
      subtitle={account.email}
      onClick={onPick}
      trailing={account.status && <Badge size="sm" tone={account.status.tone}>{account.status.label}</Badge>}
      actions={menu && menu.length > 0 ? <DropdownMenu items={menu} /> : undefined}
    />
  );
}

export interface AccountChooserProps {
  accounts: ChooserAccount[];
  onPick: (id: string) => void;
  /** «Use another account»; hidden when missing. */
  onAdd?: () => void;
  addLabel?: ReactNode;
  menu?: (account: ChooserAccount) => MenuItem[];
  /** «Sign out of all» under the list; confirm it in the handler (`useDialogs().confirm`). */
  onSignOutAll?: () => void;
  signOutAllLabel?: ReactNode;
}

// A list of remembered accounts in a frame, an «add another» row on the same avatar column, and one quiet
// «sign out of all» link. Fits in `AuthCard` or on its own.
export function AccountChooser({ accounts, onPick, onAdd, addLabel = 'Use another account', menu, onSignOutAll, signOutAllLabel = 'Sign out of all accounts' }: AccountChooserProps) {
  return (
    <div className="flex flex-col gap-3">
      <Frame>
        {accounts.map((a) => (
          <AccountRow key={a.id} account={a} onPick={() => onPick(a.id)} menu={menu?.(a)} />
        ))}
        {onAdd && (
          <ListRow
            leading={
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full border border-dashed border-ds-gray-alpha-500 text-muted-foreground">
                <Plus className="size-4" />
              </span>
            }
            title={addLabel}
            onClick={onAdd}
          />
        )}
      </Frame>
      {onSignOutAll && (
        <Button type="button" variant="link" size="sm" className="self-center text-muted-foreground" onClick={onSignOutAll}>
          {signOutAllLabel}
        </Button>
      )}
    </div>
  );
}
