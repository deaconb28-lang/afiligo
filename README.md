# AfiliGo

![AfiliGo](brand/wordmark.svg)

An affiliate marketplace for independent apps. Creators request permission to promote an app. Its developer reviews the application and approves or declines. Approved creators can generate links and earn a commission for each paid subscriber.

## The app

[`client/`](client/README.md) is the React Native, Expo and TypeScript build: the creator app for iOS and Android, the developer dashboard and the landing page on the web.

## Try the prototype

Download [index.html](index.html) using GitHub’s **Download raw file** button. Open the file in a recent Chromium browser. The HTML includes all runtime CSS, scripts, images, fonts, icons and the splash animation. No server or account is required.

The homepage opens the working app in the same document. **Explore demo** opens the role picker. The two role buttons and feature previews open their respective workspaces. Use the AfiliGo logo or **Home** to return without losing your work.

1. Choose **I’m a creator**, finish demo onboarding, open **Rocco** and apply.
2. Switch to **Developer**. In **Applications**, review the profile and approve or decline. Declined creators can revise and reapply.
3. Switch back to **Creator → Alerts** and open the approval. Choose **Get my link → Create link**. Add the app to **Profile** to feature it alongside performance stats.
4. **Show notifications** previews the Ch-ching! sound and animation without changing funds. **+ Sale** simulates a real ledger entry after confirmation. Check the creator’s pending earnings and the developer’s payouts.
5. **Events → Advance 30 days** simulates settlement. **Reset** clears this browser’s demo progress.

The 42-screen selector supports quick reviews. Both roles share one local browser state. Rescued and Form illustrate existing approved partnerships. Rocco and Recall begin without approval. No funds move, and no external services receive messages.

## Landing page routes

| Fragment | Interactive destination |
| --- | --- |
| `#creator` | Creator onboarding, or Discover for a connected creator |
| `#developer` | Pending applications first, then tracking setup or the dashboard |
| `#demo` | Creator and Developer picker |
| `#alerts` | Sample notification and live alerts inbox |
| `#fees` | Commission calculator. Choose **Try these numbers in a campaign** to prefill a draft. Launch requires a separate confirmation. |
| `#assistant` | Simulated assistant setup |

The previews are illustrations. Following any role link opens the coded interface. The previous [creator](design/Reference/AfiliGo-Creator-All.png) and [developer](design/Reference/AfiliGo-Developer-All.png) boards remain available as design references.

## Project map

- [Product and engineering context](docs/CONTEXT.md)
- [Brand assets and guidelines](brand/README.md)
- [Design gallery and earlier explorations](design/README.md)
- [Editable source](src/) and [runtime assets](assets/)
- [Browser tests](tests/README.md)
- [Archived 48-screen prototype](https://github.com/deaconb28-lang/afiligo/tree/22ae4368154ffa43d5cb9d38be4109fdea3a2034)

Run `python3 build.py` after editing source or runtime assets. Commit the generated index.html too. For local development, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/).
