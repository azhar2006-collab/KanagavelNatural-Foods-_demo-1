# Kanagavel Natural Foods — E-Commerce Storefront

A lightweight, responsive, frontend-only storefront for **Kanagavel Natural Foods** featuring a white-and-gold editorial design, category filtering, search, pack-size variant selection, a persistent `localStorage` shopping cart, and direct **WhatsApp checkout**.

Built with semantic HTML, modern CSS (with CSS custom properties), and vanilla JavaScript—ready to host directly on **GitHub Pages** with zero build tools, backend dependencies, or API keys.

---

## Project Structure

```text
Naturalfood/
├── index.html          # Semantic storefront layout, hero showcase, shop, modals, cart drawer & checkout
├── css/
│   └── styles.css      # CSS variables, white & gold theme, mobile-first 2/3/4-column responsive grid
├── js/
│   ├── products.js     # Store config (WhatsApp number) + DEMO product catalog & categories
│   └── app.js          # Search, category/sort filters, modal, localStorage cart & WhatsApp order builder
├── assets/
│   └── images/         # Product photography & Kanagavel packaging imagery
└── README.md           # Customization & GitHub Pages setup guide
```

> **Note:** Products, pack sizes, and prices in `js/products.js` are provided as **sample demo data**. Update them to match your live inventory and pricing before publishing.

---

## How to Customize

### 1. Edit the WhatsApp Number
Open `js/products.js` and update `window.KANAGAVEL_CONFIG`:

```js
window.KANAGAVEL_CONFIG = {
  brandName: 'Kanagavel Natural Foods',
  whatsappNumber: '919884400019', // International format, digits only (no "+" or spaces)
  displayPhone: '+91 98844 00019',
  ...
};
```

Also update the static `wa.me` / `tel:` enquiry links in `index.html` (in the Contact section, Cart drawer subtitle, Footer, and floating WhatsApp enquiry button) if you change the phone number.

### 2. Edit Products, Variants & Prices (`₹`)
Open `js/products.js` and edit the `window.KANAGAVEL_PRODUCTS` array. Each product follows this structure:

```js
{
  id: 'unique-product-slug',
  name: 'Product Display Name',
  category: 'Traditional Rice', // Must match an item in KANAGAVEL_CATEGORIES
  featuredOrder: 1,
  image: 'assets/images/your-product-image.png',
  alt: 'Descriptive alt text for accessibility',
  description: 'Plain, accurate description shown in the product details modal.',
  variants: [
    { label: '500 g', price: 185 },
    { label: '1 kg', price: 350 }
  ]
}
```

- Each `variant` (`label` + numeric `price`) is treated as a distinct line item when added to the shopping cart.
- To add or rename categories, edit `window.KANAGAVEL_CATEGORIES` in `js/products.js` and update `#footer-category-links` in `index.html`.

### 3. Update Product Images
1. Place square (`1:1`) `.png`, `.jpg`, or `.webp` product images inside `assets/images/`.
2. Update the `image` path in `js/products.js`.
3. Product thumbnails automatically scale cleanly with `object-fit: contain` and lazy-loading (`loading="lazy"`).

### 4. Edit Brand Copy & Contact Information
- **About Section**: Edit the text inside `<!-- EDITABLE ABOUT COPY -->` in `index.html`.
- **Contact Details**: Edit the hours/details inside `<!-- EDITABLE CONTACT COPY -->` in `index.html`.
- **Colors & Fonts**: Adjust design tokens inside `:root` at the top of `css/styles.css` (`--bg-page`, `--bg-ivory`, `--gold`, `--charcoal`).

---

## Deploying to GitHub Pages

1. Create a GitHub repository and push the project files (`index.html`, `css/`, `js/`, `assets/`, `README.md`) to your `main` branch.
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select the **`main`** branch and **`/ (root)`** folder, then click **Save**.
5. GitHub Pages will publish the storefront automatically at `https://<your-username>.github.io/<repository-name>/`.

---

## Local Preview

Because the site uses plain HTML, CSS, and JavaScript, you can open `index.html` directly or run any static file server in the project folder (for example, `npx serve .` or `python -m http.server 8000`) and visit `http://localhost:8000/`.
