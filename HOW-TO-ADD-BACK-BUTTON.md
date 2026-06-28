# How to Add the "Back to Harsh Empire" Button to Each Sub-Site

## Files to copy into each sub-site:
- `back-button.js`
- `back-button.css`

## Step 1 — Update the home URL
Open `back-button.js` and set `HOME_URL` to your actual main site URL:
```js
const HOME_URL = "https://YOUR-MAIN-SITE.vercel.app/";
```

## Step 2 — Copy both files into each sub-site's root folder
Do this for all your sub-sites:
- equity-markets
- mf-screener
- bond-screener
- insurance-alocator
- commodities
- future-and-options
- ipo-virid

## Step 3 — Add this ONE line to each sub-site's HTML, just before </body>:
```html
<script src="back-button.js"></script>
```

That's it! The floating button will appear on every sub-site, fixed to the top-left corner, and clicking it returns the user to The Harsh Empire homepage.

## Behaviour:
- Visible at top-left on page load
- Hides when scrolling DOWN (doesn't block content)
- Reappears when scrolling UP
- Hover turns it green (matching Harsh Empire brand)
- Fully responsive on mobile
