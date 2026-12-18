# LumiPetals AdSense setup

The static pages are already generated. The public site needs no Node server. These instructions assume the repository root is deployed and the production host serves directory index files.

## Before applying

1. Review the articles, privacy disclosures, contact numbers and sample wording. Confirm the published contact methods work. Deploy the branch through your normal production workflow.
2. Check [the blog](https://www.lumipetals.com/blog/), About, Contact, Privacy and one complete article on a phone. Check that the [sitemap](https://www.lumipetals.com/sitemap.xml) loads. The sitemap intentionally lists editorial and studio pages only. Exclusion from a sitemap does not make a customer URL private.
3. Create your own [AdSense account](https://adsense.google.com/), complete the required account details and add lumipetals.com. Keep login, banking and tax details private. Only the public publisher ID belongs in this build.

## Connect the site

The checked-in pages load the async AdSense script on individual blog articles only. With ADSENSE_ENABLED unset, the build includes this script without manual ad units. Auto ads are controlled separately in AdSense. Keep them off for manual placements. Review consent settings before publishing.

For verification only, the following build keeps the homepage meta tag and ads.txt but removes the article script. Redeploy all generated pages when changing modes.

Run the following from the repository root in PowerShell with Node 22. Enter the public pub- number from your account when prompted.

```powershell
$env:ADSENSE_PUBLISHER = Read-Host "Publisher ID"
$env:ADSENSE_ENABLED = "false"
node tools/build.mjs
node tools/check.mjs
```

Deploy the generated homepage and ads.txt with the site. Alternatively use the same environment variables and node tools/build.mjs in your production build before publishing the static root. By default the build uses the public LumiPetals publisher ID pub-5685700209673337. Set ADSENSE_PUBLISHER to override it. An explicitly empty value removes the verification and seller entry. The generator manages the Google DIRECT entry for this single publisher.

View the live homepage source and confirm google-adsense-account contains your ca-pub number. Check [ads.txt](https://lumipetals.com/ads.txt) against your account’s seller line. In [Google’s connection flow](https://support.google.com/adsense/answer/7584263?hl=en), choose meta tag verification, verify and request review. Approval and revenue are not guaranteed.

## After approval

Configure and publish applicable consent messages in Privacy & messaging. For personalised ads in the EEA, UK and Switzerland, use a [Google-certified CMP](https://support.google.com/adsense/answer/13554116?hl=en) integrated with the IAB TCF. Confirm the live message and choice controls work for affected visitors. Review any additional regional requirements for your audience.

Keep Auto ads off. Create a responsive Display ad unit in AdSense. Copy its numeric data-ad-slot value. In the same PowerShell session with ADSENSE_PUBLISHER set, run the following.

```powershell
$env:ADSENSE_SLOT = Read-Host "Display ad slot"
$env:ADSENSE_ENABLED = "true"
node tools/build.mjs
node tools/check.mjs
```

Deploy the regenerated site. Only individual guides receive one ad after the article. Check a guide and a customer invitation in separate tabs. The invitation must have no adsbygoogle script. Never click your own ads. To turn ads off, set ADSENSE_ENABLED to false, rebuild and redeploy.

## Editing articles

Edit guides.txt, details.txt or guests.txt in tools. Each article begins with slug|category|title, then a summary line. Use # for section headings and > for examples. Rebuild with your intended environment settings and rerun checks. Remove obsolete generated folders manually when changing a slug. Tests use temporary files and dummy IDs without requesting ads.
