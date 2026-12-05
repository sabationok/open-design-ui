# Auth: sign in, verify code, account chooser

Reference: the Mia ID sign in page. Stories: `Patterns/Auth`.

## Layout (`AuthScreen` + `AuthCard`)

| Part | Desktop | Phone | Rule |
| --- | --- | --- | --- |
| Screen | `bg-ds-background-200`, full height | same | The card stands out from a grey ground |
| Top padding | 64 | 32 | The brand stays above the fold with the keyboard open |
| Side padding | 16 | 16 | |
| Column width | max 384 | full minus 32 | One reading width for the form; wider only spreads fields |
| Brand → card → footer gap | 16 | 16 | |
| Card padding | 24 | 16 | |
| Card radius / shadow | 12 / `shadow-ds-small` | same | |
| Card inner gap | 24 | 24 | Title block, form and providers read as three groups |
| Title | 20 semibold, centred | same | |
| Subtitle | `text-caption` muted, centred | same | Says where the person is going ("to continue to Fintrack") |

## Sign in (`SignInForm`)

Order: email, password, "Forgot password?" under the password field on the right (only with `forgotHref`), "Remember
me", an error `Note` (only with `error`), the full-width primary button, then "or" and the providers.

- Fields are 32 / 40 like every control (foundations). The primary button is full width in the card.
- The error goes above the button, not under a field: a wrong email/password pair is not one field's fault.
- `pending` disables the button and shows its spinner; fields stay editable.
- Providers (`ProviderButtons`): outline buttons, two per row from 640 up, one per row on a phone; an odd last button
  spans the row. Icon or the label's first letter.
- The footer line ("No Mia ID yet? Create one") is outside the card, `text-caption`.

## Verify code (`VerifyCodeForm` + `CodeInput`)

| Part | Desktop | Phone | Rule |
| --- | --- | --- | --- |
| Cell | 40 × 48 | 48 × 56 | Big enough to read a typed digit at a glance |
| Digit | mono 20 | mono 20 | |
| Cells | 6 by default, equal gaps | same | |

- One real `<input>` lies over the cells (`autocomplete="one-time-code"`, `inputmode="numeric"`), so paste and the
  iOS/Android code suggestion fill all cells at once.
- The form submits by itself when the last digit is typed; the button stays for people who expect one.
- A wrong code clears the cells and shows the error; focus stays in the input.
- "Didn't get it? Resend in m:ss · Change email" under the button; Resend turns into a link when the timer ends.

## Account chooser (`AccountChooser` + `AccountRow`)

- Each account is a row in one frame: `Avatar` 40 (tone picked from the name, the initial in white), the name, the
  email (truncated), a status badge and a ⋯ menu (sign out, forget).
- The last row is "Use another account" with a dashed 40 circle and a plus.
- "Sign out of all accounts" is a small link button under the frame, centred, muted.
- The row is the tap target for picking the account; the menu button stops the click from picking it.
