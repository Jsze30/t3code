# Jason's T3 Code fork

This is Jason's fork of [pingdotgg/t3code](https://github.com/pingdotgg/t3code).
It installs as its own app, "J4 Code", next to the official one, with its own data in `~/.t3-jason`.
Work happens on the `jason` branch, not `main`.

## Install on a new Mac

1. Install the command line tools (for git): `xcode-select --install`
2. Install Vite+, which also provides the pinned Node version: `curl -fsSL https://vite.plus | bash`, then open a new terminal.
3. Clone the fork on the `jason` branch:

   ```sh
   git clone -b jason https://github.com/Jsze30/t3code.git ~/Documents/Coding/t3code
   ```

4. Build and install the app: `~/Documents/Coding/t3code/scripts/update-my-t3.command`

The script builds the desktop app, puts "J4 Code" in /Applications with the saved [settings](#settings), and opens it.
On a fresh checkout, it copies `.env.example` to `.env` so T3 Connect is available, preserving any existing `.env`.
It only works on macOS.

## T3 Connect on each Mac

T3 Connect's code is included in the fork, but upstream disables it in fresh source builds unless its public configuration is supplied.
The official releases supply those settings during their build; our install script copies the upstream `.env.example` when `.env` is missing.
These are public application identifiers, not account credentials.
The local `.env` is gitignored and does not travel with a pull.

On another Mac, pull the `jason` branch first, then run `scripts/update-my-t3.command` to rebuild and reinstall the app.
Pulling alone does not update an already installed app.
If that checkout already has an `.env`, the script preserves it; make sure it contains the four active `T3CODE_CLERK_*` and `T3CODE_RELAY_URL` settings from `.env.example` before building.
Preserve unrelated local settings and any intentional custom relay configuration.

After the app reopens, sign in to T3 Connect in Settings and enable it under Sharing & access.
Sign in to the same account in the official phone app and select that Mac.
Each Mac needs its own sign-in, and a Mac being accessed remotely must remain awake, online, and running T3 Code.
The phone connection still needs to be verified after sign-in; a successful build only confirms that the configuration is included.

## Settings

`my-t3-settings/` holds Jason's settings, appearance, fonts and keybindings.
The update script copies them in on a Mac that does not have them yet, and never overwrites existing ones.
When Jason says "save my settings", run `scripts/save-my-t3-settings.command`, which copies this Mac's settings into that folder, commits and pushes.
Threads, projects, open tabs and provider logins (Claude, Codex, GitHub) stay on each Mac.

## Stop Keychain password prompts

Each Mac needs its own local signing certificate, or macOS asks for the Keychain password after every update.
In Keychain Access, open Certificate Assistant, then Create a Certificate.
Name it exactly `T3 Code Jason Local Signing` and set the certificate type to Code Signing.
The update script signs with it automatically once it exists.

## My changes

What this fork does differently from the official app, one line each.
When you add, change or drop one of Jason's changes, update this list in the same commit.

Sidebar:

- A lead's workers are grouped under it, behind a chevron with a worker count.
  Clicking the open lead again shows or hides them, with an animation.
- Settling a lead asks whether to settle its workers too.
- Right-clicking a card offers New worker thread, which opens a worker of that thread in the same workspace and settings.
  Its first message names it, like any new thread.
- Standalone leads (`standalone: true` on launch) are not workers of the thread that launched them.
- Dropping a thread on the middle of another card makes it that card's worker (unpinning it if pinned).
  Dragging a worker out of its lead, or right-clicking it and picking Remove from lead, makes it a normal thread again.
  Dragging a lead carries its workers with it.
- Worker rows are slim and say Working or Done, and finished workers rise above running ones.
- Lead cards have a network icon.
- Cards have no branch line (branch, diff counts and provider icons), whatever the Sidebar thread rows setting says, so that setting is hidden.
- Pinned threads sit under Pinned and Active dividers instead of showing a pin icon.
- Next and previous thread wrap around at the ends.
- With threads on more than one environment, a header button filters the list to one environment.
  Cmd+E flips that filter to the next environment.
- Hovering the sidebar's Usage button shows how much of each provider's limits is left and when each resets.
- Ctrl+` opens the first thread that finished since you last opened it, so pressing it again works through them all.
  With none left, it flips back to the thread you had open before.

Chat:

- Esc stops the running turn, unless a popup is open.
- `!command` in the composer turns into a chip, runs when the message is sent, and attaches its output for Claude and Codex threads.
- Cmd+Shift+R restarts the agent session, so the desktop menu's Force Reload has no shortcut.
- New threads start with the thread panel closed, and the header has no thread details button (its shortcut still works).
- Every model defaults to high effort and fast mode when it offers them.
- Closing the right panel with a browser tab open just closes it, instead of floating the browser over chat.
- Cmd+, opens Settings and also closes it, going back to where you were.
- Files outside the project (like `~/.claude/CLAUDE.md`) can be edited in the right panel, not just read.
  Saving only overwrites existing files, and never touches T3's own data or git folders.
- In the right panel's editor, Tab follows the file's own indent size (4 for Python), and Enter keeps the indent, adding a level after a `:` (Python) or an opening bracket and stepping back after `return`.
- While typing a name in the right panel's editor, grey text finishes it from names already in the file, and Tab accepts it.
- Script files (Python, JS/TS, shell, Ruby, Go and a few more) get a play button in the right panel that saves the file and runs it in the terminal; Cmd+R in the file panel does the same, while Cmd+R anywhere else still reloads the app.
- Cmd+G while the right panel has focus maximizes it, and pressing it again restores it.
- Pressing Up in an empty composer after stopping a turn before the agent produced anything (thinking aside) takes that message, and any stopped empty ones right before it, back out of the thread and puts it in the composer, so resending it doesn't duplicate it.
- Steering a Claude turn moves its running command to the background (like Ctrl+B), so Claude reads the steer right away while the command keeps running.
  If Claude is only writing a reply, the steer cuts it off, and Claude answers and then picks the reply back up.
  The same goes for waiting on a T3 thread: the wait stops, Claude answers, and then waits again.
- Settings, Chat, Follow-up behavior has a third choice, Interrupt: a message sent mid-turn stops the running step right away and starts a new turn with it, instead of steering and waiting for the agent to read it.

App and server:

- Installs as "J4 Code", with a J4 icon on the Mac, its data in `~/.t3-jason`, and a fixed local signing certificate.
  The app's text and sidebar logo say J4 Code too (swapped at build time), except mentions of the official phone app.
- While signed in to T3 Connect, the sidebar's Settings button is your avatar; its menu starts with Settings, and Settings has no avatar of its own.
- The avatar menu offers Switch to the other of the last two Google accounts signed in on this Mac.
  It signs out and goes straight to Google sign-in for that account; on the web it opens sign-in with the email filled in.
- Signing in to T3 Connect adds that account's other computers automatically, without the setup popup.
  A computer you remove stays removed until you switch accounts.
- Agents and `!` commands do not inherit `ELECTRON_RUN_AS_NODE` from the desktop app.
- Tests expect this build's name, data folder and defaults.

Fork tooling: this file, the update skill, `scripts/update-my-t3.command`, `scripts/save-my-t3-settings.command` and `my-t3-settings/` (which also holds the Ctrl+1-9, Ctrl+Tab, Ctrl+` and Cmd+Shift+R keybindings).

## Update

When Jason says "update", follow the [update skill](.agents/skills/update-my-t3/SKILL.md).
It rebases `jason` onto the latest official `main`, fixes conflicts so his changes keep working, pushes, and reinstalls the app.
Run it on either Mac: both share the `jason` branch on GitHub.

Running `scripts/update-my-t3.command` by hand, or double-clicking it in Finder, only installs what is already on GitHub's `jason` branch.
It does not pull official changes.

To keep conflicts rare, put fork-only notes in new files like this one instead of editing upstream files.
