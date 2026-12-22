# AfiliGo

An interactive marketplace prototype for independent app developers and creators. Developers can fund campaigns and review creative work. Creators can earn through referrals, original content and distribution.

## Run the demo

Download **index.html** and open it in a recent Chromium browser. It includes the fonts, icons, images, styles and scripts. For local development, run `python3 -m http.server 8000 --bind 127.0.0.1` here and open [localhost](http://127.0.0.1:8000/).

Use the Creator, Developer and AI tabs to switch perspectives. All three share demo data in this browser. Use Reset to start over. The 48-screen selector lets you jump to any view.

## Try both sides

1. Finish the simulated creator onboarding. Connect a sample social profile and choose Creator.
2. Edit a scene, preview the video, then submit the work for review. Confirm rights and select the $10 video reward.
3. Switch to Developer and open Review work. Request changes or approve the video.
4. Check the pending balance in Creator → Earnings. Under Events, advance 30 days and try a simulated cash-out.
5. In Developer → New campaign, try Smart setup. Compare marketplace fees with inviting your own partners. Launching replaces the active demo campaign.

## Project map

- [Product and engineering context](docs/CONTEXT.md) covers the business model, user flows, design and production gaps.
- [Design gallery](design/README.md) includes the original screens, verification flow, assistant concepts and earlier design directions.
- [Source](src/) contains the editable UI. [Assets](assets/) contains the illustrations, photos, icons and fonts used at runtime.
- Run `python3 build.py` after edits. Commit the updated standalone page with your changes. See [tests](tests/) for browser checks.

All accounts, financial events, assistant responses and integrations are simulated. There is no live payment service, social login, hosted storefront or MCP server. No credentials are needed.
