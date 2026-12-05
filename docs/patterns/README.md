# Screen patterns

Ready screen compositions of `@open_design/ui`, adapted from Geist, shadcn blocks and Apple HIG onto the lib's own
tokens (nothing copied). Each pattern is shadcn-block style: it works as is, and it is built from exported parts the
app can recompose.

```ts
import { AuthScreen, AuthCard, SignInForm } from '@open_design/ui/patterns';
```

Every pattern has stories at phone width (390) and desktop width (1280) plus a dark story: Storybook → `Patterns/*`.
Only what repeats across apps belongs here; one product's screens (an identity provider's account chooser, a
product's list of API keys) stay in that product.

| Spec | Patterns | Parts |
| --- | --- | --- |
| [foundations.md](foundations.md) | The sizing rules every pattern follows | — |
| [auth.md](auth.md) | Sign in, verify code | `AuthScreen`, `AuthCard`, `AuthActions`, `AuthDivider`, `ProviderButtons`, `AuthFooterLine`, `AuthLink`, `SignInForm`, `VerifyCodeForm`, `CodeInput` |
| [forms.md](forms.md) | Form card, danger zone, consent | `FormCard`, `DangerZone`, `Checkbox description` |
| [settings.md](settings.md) | Settings overview, page header | `SettingsOverview`, `OverviewCard`, `OverviewRow`, `Page hint` |
| [states.md](states.md) | Empty, not ready, error, confirm, action sheet | `EmptyState`, `ErrorScreen`, `useDialogs().confirm`, `ActionSheet` |

A spec says what the pattern is for, its parts, the numbers (desktop / phone) and the rule behind each number. When a
number changes in code, the spec changes in the same commit.
