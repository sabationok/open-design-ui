# Screen patterns

Ready screen compositions of `@open_design/ui`, adapted from Geist, shadcn blocks and Apple HIG onto the lib's own
tokens (nothing copied). Each pattern is shadcn-block style: it works as is, and it is built from exported parts the
app can recompose.

```ts
import { AuthScreen, AuthCard, SignInForm } from '@open_design/ui/patterns';
```

Every pattern has stories at phone width (390) and desktop width (1280) plus a dark story: Storybook → `Patterns/*`.
The reference screen is the Mia ID sign in page; its numbers are kept.

| Spec | Patterns | Parts |
| --- | --- | --- |
| [foundations.md](foundations.md) | The sizing rules every pattern follows | — |
| [auth.md](auth.md) | Sign in, verify code, account chooser | `AuthScreen`, `AuthCard`, `AuthActions`, `AuthDivider`, `ProviderButtons`, `AuthFooterLine`, `AuthLink`, `SignInForm`, `VerifyCodeForm`, `AccountChooser`, `AccountRow`, `CodeInput`, `Avatar` |
| [settings.md](settings.md) | Settings overview, form card, danger zone, consent, page header | `SettingsOverview`, `OverviewCard`, `OverviewRow`, `FormCard`, `DangerZone`, `Checkbox description`, `Page hint` |
| [lists.md](lists.md) | List row with actions, action sheet | `RowActions`, `ActionSheet`, `ListRow` |
| [states.md](states.md) | Empty, not ready, error, confirm | `EmptyState`, `ErrorScreen`, `useDialogs().confirm` |

A spec says what the pattern is for, its parts, the numbers (desktop / phone) and the rule behind each number. When a
number changes in code, the spec changes in the same commit.
