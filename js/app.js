/**
 * ============================================================================
 * KANAGAVEL NATURAL FOODS — STOREFRONT INTERACTIONS, CART & WHATSAPP CHECKOUT
 * ============================================================================
 */
(function () {
  'use strict';

  const CONFIG = window.KANAGAVEL_CONFIG || {
    brandName: 'Kanagavel Natural Foods',
    whatsappNumber: '919884400019',
    displayPhone: '+91 98844 00019',
    currencySymbol: '₹',
    enquiryMessage: 'Hello Kanagavel Natural Foods! I would like to enquire about your products.',
    storageKey: 'kanagavel_cart_v1',
    checkoutDraftKey: 'kanagavel_checkout_draft_v1'
  };

  const CATEGORIES = Array.isArray(window.KANAGAVEL_CATEGORIES)
    ? window.KANAGAVEL_CATEGORIES
    : ['All'];

  const PRODUCTS = Array.isArray(window.KANAGAVEL_PRODUCTS)
    ? window.KANAGAVEL_PRODUCTS
    : [];

  // --------------------------------------------------------------------------
  // Application State
  // --------------------------------------------------------------------------
  const state = {
    category: 'All',
    searchQuery: '',
    sortBy: 'featured',
    selectedVariantIndexByProduct: {},
    cart: [],
    modalProductId: null,
    modalVariantIndex: 0,
    modalQuantity: 1,
    lastFocusedElement: null,
    lastOrderMessage: ''
  };

  // Initialize default variant index (0) for each product
  PRODUCTS.forEach((product) => {
    state.selectedVariantIndexByProduct[product.id] = 0;
  });

  // --------------------------------------------------------------------------
  // DOM References
  // --------------------------------------------------------------------------
  const els = {
    headerSearchForm: document.getElementById('header-search-form'),
    headerSearchInput: document.getElementById('header-search-input'),
    mobileSearchToggle: document.getElementById('mobile-search-toggle'),
    mobileSearchBar: document.getElementById('mobile-search-bar'),
    mobileSearchForm: document.getElementById('mobile-search-form'),
    mobileSearchInput: document.getElementById('mobile-search-input'),

    mobileMenuToggle: document.getElementById('mobile-menu-toggle'),
    mobileMenuClose: document.getElementById('mobile-menu-close'),
    mobileNavDrawer: document.getElementById('mobile-nav-drawer'),
    mobileCategoryLinks: document.getElementById('mobile-category-links'),

    shopSection: document.getElementById('shop'),
    shopSearch: document.getElementById('shop-search'),
    shopSearchClear: document.getElementById('shop-search-clear'),
    shopSort: document.getElementById('shop-sort'),
    categoryFilters: document.getElementById('category-filters'),
    resultsStatus: document.getElementById('shop-results-status'),
    productGrid: document.getElementById('product-grid'),
    shopEmptyState: document.getElementById('shop-empty-state'),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),
    footerCategoryLinks: document.getElementById('footer-category-links'),

    cartToggleBtn: document.getElementById('cart-toggle-btn'),
    headerCartCount: document.getElementById('header-cart-count'),
    cartDrawer: document.getElementById('cart-drawer'),
    cartCloseBtn: document.getElementById('cart-close-btn'),
    cartDrawerBody: document.getElementById('cart-drawer-body'),
    drawerCartCount: document.getElementById('drawer-cart-count'),
    cartEmptyState: document.getElementById('cart-empty-state'),
    emptyBrowseBtn: document.getElementById('empty-browse-btn'),
    cartFilledState: document.getElementById('cart-filled-state'),
    cartItemsList: document.getElementById('cart-items-list'),
    cartTotalAmount: document.getElementById('cart-total-amount'),
    clearCartBtn: document.getElementById('clear-cart-btn'),

    checkoutForm: document.getElementById('checkout-form'),
    customerName: document.getElementById('customer-name'),
    customerPhone: document.getElementById('customer-phone'),
    customerAddress: document.getElementById('customer-address'),
    customerPincode: document.getElementById('customer-pincode'),
    customerNotes: document.getElementById('customer-notes'),
    whatsappLaunchedNotice: document.getElementById('whatsapp-launched-notice'),
    waFallbackLink: document.getElementById('wa-fallback-link'),
    copyOrderMsgBtn: document.getElementById('copy-order-msg-btn'),
    copyFeedback: document.getElementById('copy-feedback'),

    productModal: document.getElementById('product-modal'),
    modalCloseBtn: document.getElementById('modal-close-btn'),
    modalProductImage: document.getElementById('modal-product-image'),
    modalProductCategory: document.getElementById('modal-product-category'),
    modalProductTitle: document.getElementById('modal-product-title'),
    modalProductPrice: document.getElementById('modal-product-price'),
    modalProductDescription: document.getElementById('modal-product-description'),
    modalVariantOptions: document.getElementById('modal-variant-options'),
    modalQtyDec: document.getElementById('modal-qty-dec'),
    modalQtyInc: document.getElementById('modal-qty-inc'),
    modalQtyValue: document.getElementById('modal-qty-value'),
    modalAddToCart: document.getElementById('modal-add-to-cart'),
    modalViewCartBtn: document.getElementById('modal-view-cart-btn'),

    toastRegion: document.getElementById('toast-region'),
    copyrightYear: document.getElementById('copyright-year')
  };

  // --------------------------------------------------------------------------
  // Utilities
  // --------------------------------------------------------------------------
  function formatCurrency(amount) {
    const num = Number(amount) || 0;
    return CONFIG.currencySymbol + num.toLocaleString('en-IN');
  }

  function makeCartKey(productId, variantLabel) {
    return `${productId}__${variantLabel}`;
  }

  function getProductById(productId) {
    return PRODUCTS.find((item) => item.id === productId) || null;
  }

  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_err) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_err) {
      // Ignore storage quota or private-browsing errors gracefully
    }
  }

  function showToast(message) {
    if (!els.toastRegion) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    els.toastRegion.appendChild(toast);

    window.setTimeout(() => {
      toast.remove();
    }, 2400);
  }

  function updateOverlayBodyClass() {
    const anyOpen =
      !els.mobileNavDrawer.hidden ||
      !els.productModal.hidden ||
      !els.cartDrawer.hidden;
    document.body.classList.toggle('overlay-open', anyOpen);
  }

  function getFocusableElements(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.hidden && el.offsetParent !== null);
  }

  function trapFocusInContainer(event, container) {
    if (event.key !== 'Tab') return;
    const focusables = getFocusableElements(container);
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  // --------------------------------------------------------------------------
  // Cart Persistence & Mutations
  // --------------------------------------------------------------------------
  function loadCart() {
    const raw = safeStorageGet(CONFIG.storageKey);
    if (!raw) {
      state.cart = [];
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        state.cart = [];
        return;
      }
      // Validate stored entries against current catalog so stale items never break UI
      const sanitized = [];
      parsed.forEach((entry) => {
        if (!entry || typeof entry.productId !== 'string' || typeof entry.variantLabel !== 'string') {
          return;
        }
        const product = getProductById(entry.productId);
        if (!product) return;
        const variant = product.variants.find((v) => v.label === entry.variantLabel);
        if (!variant) return;
        const qty = Math.max(1, Math.min(99, parseInt(entry.quantity, 10) || 1));
        sanitized.push({
          key: makeCartKey(product.id, variant.label),
          productId: product.id,
          name: product.name,
          variantLabel: variant.label,
          price: variant.price,
          image: product.image,
          alt: product.alt,
          quantity: qty
        });
      });
      state.cart = sanitized;
    } catch (_err) {
      state.cart = [];
    }
  }

  function saveCart() {
    safeStorageSet(CONFIG.storageKey, JSON.stringify(state.cart));
  }

  function getTotalItemCount() {
    return state.cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  function getCartTotalAmount() {
    return state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  function addToCart(productId, variantIndex, quantity) {
    const product = getProductById(productId);
    if (!product) return false;
    const safeVariantIndex =
      variantIndex >= 0 && variantIndex < product.variants.length ? variantIndex : 0;
    const variant = product.variants[safeVariantIndex];
    const qtyToAdd = Math.max(1, Math.min(99, parseInt(quantity, 10) || 1));
    const key = makeCartKey(product.id, variant.label);

    const existing = state.cart.find((item) => item.key === key);
    if (existing) {
      existing.quantity = Math.min(99, existing.quantity + qtyToAdd);
    } else {
      state.cart.push({
        key,
        productId: product.id,
        name: product.name,
        variantLabel: variant.label,
        price: variant.price,
        image: product.image,
        alt: product.alt,
        quantity: qtyToAdd
      });
    }

    saveCart();
    renderCart();
    hideWhatsappNotice();
    showToast(`Added ${product.name} (${variant.label}) to cart`);
    return true;
  }

  function updateCartItemQuantity(itemKey, delta) {
    const index = state.cart.findIndex((item) => item.key === itemKey);
    if (index === -1) return;

    const nextQty = state.cart[index].quantity + delta;
    if (nextQty <= 0) {
      state.cart.splice(index, 1);
    } else {
      state.cart[index].quantity = Math.min(99, nextQty);
    }

    saveCart();
    renderCart();
    hideWhatsappNotice();
  }

  function removeCartItem(itemKey) {
    state.cart = state.cart.filter((item) => item.key !== itemKey);
    saveCart();
    renderCart();
    hideWhatsappNotice();
  }

  function clearCart() {
    state.cart = [];
    saveCart();
    renderCart();
    hideWhatsappNotice();
  }

  function loadCheckoutDraft() {
    const raw = safeStorageGet(CONFIG.checkoutDraftKey);
    if (!raw) return;
    try {
      const draft = JSON.parse(raw);
      if (draft && typeof draft === 'object') {
        if (typeof draft.name === 'string') els.customerName.value = draft.name;
        if (typeof draft.phone === 'string') els.customerPhone.value = draft.phone;
        if (typeof draft.address === 'string') els.customerAddress.value = draft.address;
        if (typeof draft.pincode === 'string') els.customerPincode.value = draft.pincode;
        if (typeof draft.notes === 'string') els.customerNotes.value = draft.notes;
      }
    } catch (_err) {
      // Ignore malformed draft
    }
  }

  function saveCheckoutDraft() {
    const payload = {
      name: els.customerName.value,
      phone: els.customerPhone.value,
      address: els.customerAddress.value,
      pincode: els.customerPincode.value,
      notes: els.customerNotes.value
    };
    safeStorageSet(CONFIG.checkoutDraftKey, JSON.stringify(payload));
  }

  // --------------------------------------------------------------------------
  // Search, Category Filter & Sorting
  // --------------------------------------------------------------------------
  function syncSearchInputs(query) {
    state.searchQuery = query;
    if (els.shopSearch.value !== query) els.shopSearch.value = query;
    if (els.headerSearchInput && els.headerSearchInput.value !== query) {
      els.headerSearchInput.value = query;
    }
    if (els.mobileSearchInput && els.mobileSearchInput.value !== query) {
      els.mobileSearchInput.value = query;
    }
    els.shopSearchClear.hidden = query.trim().length === 0;
  }

  function getFilteredAndSortedProducts() {
    const q = state.searchQuery.trim().toLowerCase();

    const filtered = PRODUCTS.filter((product) => {
      const matchesCategory = state.category === 'All' || product.category === state.category;
      if (!matchesCategory) return false;
      if (!q) return true;

      const haystack = `${product.name} ${product.category} ${product.description}`.toLowerCase();
      return haystack.includes(q);
    });

    const sorted = filtered.slice();
    if (state.sortBy === 'price-asc') {
      sorted.sort((a, b) => a.variants[0].price - b.variants[0].price);
    } else if (state.sortBy === 'price-desc') {
      sorted.sort((a, b) => b.variants[0].price - a.variants[0].price);
    } else if (state.sortBy === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => (a.featuredOrder || 0) - (b.featuredOrder || 0));
    }

    return sorted;
  }

  function renderCategoryFilters() {
    els.categoryFilters.innerHTML = '';
    els.mobileCategoryLinks.innerHTML = '';

    CATEGORIES.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'category-chip' + (state.category === cat ? ' is-active' : '');
      btn.textContent = cat;
      btn.setAttribute('aria-pressed', state.category === cat ? 'true' : 'false');
      btn.addEventListener('click', () => {
        setCategory(cat);
      });
      els.categoryFilters.appendChild(btn);

      if (cat !== 'All') {
        const mBtn = document.createElement('button');
        mBtn.type = 'button';
        mBtn.className = 'mobile-cat-btn';
        mBtn.textContent = cat;
        mBtn.addEventListener('click', () => {
          closeMobileNav();
          setCategory(cat, true);
        });
        els.mobileCategoryLinks.appendChild(mBtn);
      }
    });
  }

  function setCategory(category, shouldScroll) {
    state.category = CATEGORIES.includes(category) ? category : 'All';
    renderCategoryFilters();
    renderProductGrid();
    if (shouldScroll && els.shopSection) {
      els.shopSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function resetFilters() {
    state.category = 'All';
    state.sortBy = 'featured';
    els.shopSort.value = 'featured';
    syncSearchInputs('');
    renderCategoryFilters();
    renderProductGrid();
  }

  function renderProductGrid() {
    const items = getFilteredAndSortedProducts();
    els.productGrid.innerHTML = '';

    const countLabel = items.length === 1 ? '1 product' : `${items.length} products`;
    const categoryNote = state.category !== 'All' ? ` in ${state.category}` : '';
    const queryNote = state.searchQuery.trim() ? ` for "${state.searchQuery.trim()}"` : '';
    els.resultsStatus.textContent = `Showing ${countLabel}${categoryNote}${queryNote}`;

    if (items.length === 0) {
      els.shopEmptyState.hidden = false;
      return;
    }

    els.shopEmptyState.hidden = true;

    const fragment = document.createDocumentFragment();
    items.forEach((product) => {
      const selectedIdx = state.selectedVariantIndexByProduct[product.id] || 0;
      const activeVariant = product.variants[selectedIdx] || product.variants[0];

      const card = document.createElement('article');
      card.className = 'product-card';

      // Image trigger
      const mediaBtn = document.createElement('button');
      mediaBtn.type = 'button';
      mediaBtn.className = 'product-media-btn';
      mediaBtn.setAttribute('aria-label', `View details for ${product.name}`);
      mediaBtn.addEventListener('click', () => openProductModal(product.id, mediaBtn));

      const img = document.createElement('img');
      img.src = product.image;
      img.alt = product.alt || product.name;
      img.width = 400;
      img.height = 400;
      img.loading = 'lazy';
      img.decoding = 'async';
      mediaBtn.appendChild(img);

      // Card body
      const body = document.createElement('div');
      body.className = 'product-body';

      const catLabel = document.createElement('p');
      catLabel.className = 'product-category-label';
      catLabel.textContent = product.category;

      const titleHeading = document.createElement('h3');
      titleHeading.className = 'product-title';

      const titleBtn = document.createElement('button');
      titleBtn.type = 'button';
      titleBtn.className = 'product-title-btn';
      titleBtn.textContent = product.name;
      titleBtn.addEventListener('click', () => openProductModal(product.id, titleBtn));
      titleHeading.appendChild(titleBtn);

      // Variant selector, Price & Add to Cart controls
      const controls = document.createElement('div');
      controls.className = 'product-controls';

      const variantSelect = document.createElement('select');
      variantSelect.className = 'card-variant-select';
      variantSelect.setAttribute('aria-label', `Select pack size for ${product.name}`);
      product.variants.forEach((variant, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = `${variant.label} — ${formatCurrency(variant.price)}`;
        if (idx === selectedIdx) opt.selected = true;
        variantSelect.appendChild(opt);
      });

      const priceRow = document.createElement('div');
      priceRow.className = 'product-price-row';

      const priceEl = document.createElement('span');
      priceEl.className = 'product-price';
      priceEl.textContent = formatCurrency(activeVariant.price);

      const detailsLink = document.createElement('button');
      detailsLink.type = 'button';
      detailsLink.className = 'product-details-link';
      detailsLink.textContent = 'Details';
      detailsLink.setAttribute('aria-label', `More details about ${product.name}`);
      detailsLink.addEventListener('click', () => openProductModal(product.id, detailsLink));

      priceRow.append(priceEl, detailsLink);

      variantSelect.addEventListener('change', (e) => {
        const nextIdx = parseInt(e.target.value, 10) || 0;
        state.selectedVariantIndexByProduct[product.id] = nextIdx;
        const chosen = product.variants[nextIdx] || product.variants[0];
        priceEl.textContent = formatCurrency(chosen.price);
      });

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'btn-add-cart';
      addBtn.textContent = 'Add to Cart';
      addBtn.addEventListener('click', () => {
        const currentIdx = state.selectedVariantIndexByProduct[product.id] || 0;
        addToCart(product.id, currentIdx, 1);
        addBtn.textContent = 'Added';
        addBtn.classList.add('is-added');
        window.setTimeout(() => {
          addBtn.textContent = 'Add to Cart';
          addBtn.classList.remove('is-added');
        }, 950);
      });

      controls.append(variantSelect, priceRow, addBtn);
      body.append(catLabel, titleHeading, controls);
      card.append(mediaBtn, body);
      fragment.appendChild(card);
    });

    els.productGrid.appendChild(fragment);
  }

  // --------------------------------------------------------------------------
  // Product Details Modal
  // --------------------------------------------------------------------------
  function openProductModal(productId, triggerEl) {
    const product = getProductById(productId);
    if (!product) return;

    state.lastFocusedElement = triggerEl || document.activeElement;
    state.modalProductId = product.id;
    state.modalVariantIndex = state.selectedVariantIndexByProduct[product.id] || 0;
    state.modalQuantity = 1;

    els.modalProductImage.src = product.image;
    els.modalProductImage.alt = product.alt || product.name;
    els.modalProductCategory.textContent = product.category;
    els.modalProductTitle.textContent = product.name;
    els.modalProductDescription.textContent = product.description;

    renderModalState();
    els.productModal.hidden = false;
    updateOverlayBodyClass();
    els.modalCloseBtn.focus();
  }

  function renderModalState() {
    const product = getProductById(state.modalProductId);
    if (!product) return;

    const activeVariant = product.variants[state.modalVariantIndex] || product.variants[0];
    els.modalProductPrice.textContent = formatCurrency(activeVariant.price);
    els.modalQtyValue.textContent = String(state.modalQuantity);

    const lineTotal = activeVariant.price * state.modalQuantity;
    els.modalAddToCart.textContent = `Add to Cart — ${formatCurrency(lineTotal)}`;
    els.modalViewCartBtn.hidden = state.cart.length === 0;

    els.modalVariantOptions.innerHTML = '';
    product.variants.forEach((variant, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'variant-pill' + (idx === state.modalVariantIndex ? ' is-selected' : '');
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', idx === state.modalVariantIndex ? 'true' : 'false');
      btn.textContent = `${variant.label} · ${formatCurrency(variant.price)}`;
      btn.addEventListener('click', () => {
        state.modalVariantIndex = idx;
        state.selectedVariantIndexByProduct[product.id] = idx;
        renderModalState();
        renderProductGrid();
      });
      els.modalVariantOptions.appendChild(btn);
    });
  }

  function closeProductModal() {
    if (els.productModal.hidden) return;
    els.productModal.hidden = true;
    state.modalProductId = null;
    updateOverlayBodyClass();
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  // --------------------------------------------------------------------------
  // Cart Drawer Rendering & Controls
  // --------------------------------------------------------------------------
  function renderCart() {
    const totalCount = getTotalItemCount();
    const totalAmount = getCartTotalAmount();

    els.headerCartCount.textContent = String(totalCount);
    els.drawerCartCount.textContent = `(${totalCount})`;
    els.cartTotalAmount.textContent = formatCurrency(totalAmount);

    if (!els.productModal.hidden) {
      els.modalViewCartBtn.hidden = totalCount === 0;
    }

    if (state.cart.length === 0) {
      els.cartEmptyState.hidden = false;
      els.cartFilledState.hidden = true;
      els.cartItemsList.innerHTML = '';
      return;
    }

    els.cartEmptyState.hidden = true;
    els.cartFilledState.hidden = false;
    els.cartItemsList.innerHTML = '';

    const fragment = document.createDocumentFragment();
    state.cart.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'cart-item';

      const thumb = document.createElement('div');
      thumb.className = 'cart-item-thumb';
      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.alt || item.name;
      img.loading = 'lazy';
      thumb.appendChild(img);

      const info = document.createElement('div');
      info.className = 'cart-item-info';

      const top = document.createElement('div');
      top.className = 'cart-item-top';

      const title = document.createElement('h3');
      title.className = 'cart-item-name';
      title.textContent = item.name;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'cart-remove-btn';
      removeBtn.textContent = 'Remove';
      removeBtn.setAttribute('aria-label', `Remove ${item.name} ${item.variantLabel} from cart`);
      removeBtn.addEventListener('click', () => removeCartItem(item.key));

      top.append(title, removeBtn);

      const meta = document.createElement('div');
      meta.className = 'cart-item-meta';
      meta.textContent = `${item.variantLabel} · ${formatCurrency(item.price)} each`;

      const bottom = document.createElement('div');
      bottom.className = 'cart-item-bottom';

      const stepper = document.createElement('div');
      stepper.className = 'cart-qty-stepper';

      const decBtn = document.createElement('button');
      decBtn.type = 'button';
      decBtn.className = 'cart-qty-btn';
      decBtn.textContent = '−';
      decBtn.setAttribute('aria-label', `Decrease quantity of ${item.name} ${item.variantLabel}`);
      decBtn.addEventListener('click', () => updateCartItemQuantity(item.key, -1));

      const countSpan = document.createElement('span');
      countSpan.className = 'cart-qty-count';
      countSpan.textContent = String(item.quantity);

      const incBtn = document.createElement('button');
      incBtn.type = 'button';
      incBtn.className = 'cart-qty-btn';
      incBtn.textContent = '+';
      incBtn.setAttribute('aria-label', `Increase quantity of ${item.name} ${item.variantLabel}`);
      incBtn.addEventListener('click', () => updateCartItemQuantity(item.key, 1));

      stepper.append(decBtn, countSpan, incBtn);

      const subtotal = document.createElement('span');
      subtotal.className = 'cart-item-subtotal';
      subtotal.textContent = formatCurrency(item.price * item.quantity);

      bottom.append(stepper, subtotal);
      info.append(top, meta, bottom);
      li.append(thumb, info);
      fragment.appendChild(li);
    });

    els.cartItemsList.appendChild(fragment);
  }

  function openCartDrawer(triggerEl) {
    state.lastFocusedElement = triggerEl || document.activeElement;
    renderCart();
    els.cartDrawer.hidden = false;
    els.cartToggleBtn.setAttribute('aria-expanded', 'true');
    updateOverlayBodyClass();
    els.cartCloseBtn.focus();
  }

  function closeCartDrawer() {
    if (els.cartDrawer.hidden) return;
    els.cartDrawer.hidden = true;
    els.cartToggleBtn.setAttribute('aria-expanded', 'false');
    updateOverlayBodyClass();
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  // --------------------------------------------------------------------------
  // Mobile Navigation & Search
  // --------------------------------------------------------------------------
  function openMobileNav() {
    state.lastFocusedElement = document.activeElement;
    els.mobileNavDrawer.hidden = false;
    els.mobileMenuToggle.setAttribute('aria-expanded', 'true');
    updateOverlayBodyClass();
    els.mobileMenuClose.focus();
  }

  function closeMobileNav() {
    if (els.mobileNavDrawer.hidden) return;
    els.mobileNavDrawer.hidden = true;
    els.mobileMenuToggle.setAttribute('aria-expanded', 'false');
    updateOverlayBodyClass();
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  function toggleMobileSearch() {
    const willShow = els.mobileSearchBar.hidden;
    els.mobileSearchBar.hidden = !willShow;
    els.mobileSearchToggle.setAttribute('aria-expanded', willShow ? 'true' : 'false');
    if (willShow) {
      els.mobileSearchInput.focus();
    }
  }

  // --------------------------------------------------------------------------
  // Checkout Validation & WhatsApp Message Formatting
  // --------------------------------------------------------------------------
  function setFieldError(inputEl, errorId, message) {
    const errEl = document.getElementById(errorId);
    if (!inputEl || !errEl) return;

    if (message) {
      inputEl.setAttribute('aria-invalid', 'true');
      inputEl.setAttribute('aria-describedby', errorId);
      errEl.textContent = message;
      errEl.hidden = false;
    } else {
      inputEl.removeAttribute('aria-invalid');
      inputEl.removeAttribute('aria-describedby');
      errEl.textContent = '';
      errEl.hidden = true;
    }
  }

  function clearAllFieldErrors() {
    setFieldError(els.customerName, 'error-customer-name', '');
    setFieldError(els.customerPhone, 'error-customer-phone', '');
    setFieldError(els.customerAddress, 'error-customer-address', '');
    setFieldError(els.customerPincode, 'error-customer-pincode', '');
  }

  function validateCheckoutForm() {
    clearAllFieldErrors();

    const name = els.customerName.value.trim();
    const rawPhone = els.customerPhone.value.trim();
    const cleanDigits = rawPhone.replace(/[\s\-()+]/g, '');
    const address = els.customerAddress.value.trim();
    const pincode = els.customerPincode.value.trim();

    let firstInvalid = null;

    if (name.length < 2) {
      setFieldError(els.customerName, 'error-customer-name', 'Please enter your full name.');
      firstInvalid = firstInvalid || els.customerName;
    }

    // Accept standard 10-digit Indian numbers (with optional 91/0 prefix) or valid 10-15 digit phone numbers
    const normalizedPhone =
      cleanDigits.length === 12 && cleanDigits.startsWith('91')
        ? cleanDigits.slice(2)
        : cleanDigits.length === 11 && cleanDigits.startsWith('0')
        ? cleanDigits.slice(1)
        : cleanDigits;

    if (!/^\d{10,15}$/.test(normalizedPhone)) {
      setFieldError(
        els.customerPhone,
        'error-customer-phone',
        'Please enter a valid 10-digit mobile number.'
      );
      firstInvalid = firstInvalid || els.customerPhone;
    }

    if (address.length < 8) {
      setFieldError(
        els.customerAddress,
        'error-customer-address',
        'Please enter your complete delivery address.'
      );
      firstInvalid = firstInvalid || els.customerAddress;
    }

    if (!/^\d{6}$/.test(pincode)) {
      setFieldError(
        els.customerPincode,
        'error-customer-pincode',
        'Please enter a valid 6-digit pincode.'
      );
      firstInvalid = firstInvalid || els.customerPincode;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return null;
    }

    return {
      name,
      phone: rawPhone,
      address,
      pincode,
      notes: els.customerNotes.value.trim()
    };
  }

  function buildWhatsAppOrderMessage(customer) {
    const orderLines = state.cart
      .map((item, idx) => {
        const subtotal = item.price * item.quantity;
        return [
          `${idx + 1}. ${item.name} — ${item.variantLabel}`,
          `   Quantity: ${item.quantity}`,
          `   Unit price: ${formatCurrency(item.price)}`,
          `   Subtotal: ${formatCurrency(subtotal)}`
        ].join('\n');
      })
      .join('\n\n');

    const totalText = formatCurrency(getCartTotalAmount());
    const notesText = customer.notes ? customer.notes : 'None';

    return [
      `Hello ${CONFIG.brandName}! I would like to place an order.`,
      '',
      'ORDER DETAILS',
      orderLines,
      '',
      `Total: ${totalText}`,
      '',
      'CUSTOMER DETAILS',
      `Name: ${customer.name}`,
      `Phone: ${customer.phone}`,
      `Address: ${customer.address}`,
      `Pincode: ${customer.pincode}`,
      '',
      `Notes: ${notesText}`,
      '',
      'Please confirm availability, delivery charges, and payment details.'
    ].join('\n');
  }

  function hideWhatsappNotice() {
    els.whatsappLaunchedNotice.hidden = true;
    els.copyFeedback.hidden = true;
  }

  function handleCheckoutSubmit(event) {
    event.preventDefault();
    if (state.cart.length === 0) {
      showToast('Please add at least one product to your cart.');
      return;
    }

    const customer = validateCheckoutForm();
    if (!customer) return;

    saveCheckoutDraft();
    const orderMessage = buildWhatsAppOrderMessage(customer);
    const whatsappUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(orderMessage)}`;

    state.lastOrderMessage = orderMessage;
    els.waFallbackLink.href = whatsappUrl;
    els.whatsappLaunchedNotice.hidden = false;
    els.copyFeedback.hidden = true;

    // Open WhatsApp while preserving cart items and never falsely claiming order confirmation
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    els.whatsappLaunchedNotice.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function copyOrderMessage() {
    if (!state.lastOrderMessage) return;

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard
        .writeText(state.lastOrderMessage)
        .then(() => {
          els.copyFeedback.hidden = false;
        })
        .catch(() => {
          fallbackCopyText(state.lastOrderMessage);
        });
    } else {
      fallbackCopyText(state.lastOrderMessage);
    }
  }

  function fallbackCopyText(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      els.copyFeedback.hidden = false;
    } catch (_err) {
      showToast('Copy unavailable; please tap Open WhatsApp Again.');
    }
    textarea.remove();
  }

  // --------------------------------------------------------------------------
  // Event Wiring
  // --------------------------------------------------------------------------
  function bindEvents() {
    // Header & Mobile Search
    if (els.headerSearchInput) {
      els.headerSearchInput.addEventListener('input', (e) => {
        syncSearchInputs(e.target.value);
        renderProductGrid();
      });
    }

    if (els.headerSearchForm) {
      els.headerSearchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        syncSearchInputs(els.headerSearchInput.value);
        renderProductGrid();
        els.shopSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    if (els.mobileSearchToggle) {
      els.mobileSearchToggle.addEventListener('click', toggleMobileSearch);
    }

    if (els.mobileSearchInput) {
      els.mobileSearchInput.addEventListener('input', (e) => {
        syncSearchInputs(e.target.value);
        renderProductGrid();
      });
    }

    if (els.mobileSearchForm) {
      els.mobileSearchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        syncSearchInputs(els.mobileSearchInput.value);
        renderProductGrid();
        els.mobileSearchBar.hidden = true;
        els.mobileSearchToggle.setAttribute('aria-expanded', 'false');
        els.shopSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    // Shop Search & Sort
    els.shopSearch.addEventListener('input', (e) => {
      syncSearchInputs(e.target.value);
      renderProductGrid();
    });

    els.shopSearchClear.addEventListener('click', () => {
      syncSearchInputs('');
      renderProductGrid();
      els.shopSearch.focus();
    });

    els.shopSort.addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderProductGrid();
    });

    els.resetFiltersBtn.addEventListener('click', resetFilters);

    // Footer Category Shortcuts
    if (els.footerCategoryLinks) {
      els.footerCategoryLinks.addEventListener('click', (e) => {
        const link = e.target.closest('a[data-category]');
        if (!link) return;
        e.preventDefault();
        setCategory(link.getAttribute('data-category'), true);
      });
    }

    // Mobile Nav Drawer
    els.mobileMenuToggle.addEventListener('click', openMobileNav);
    els.mobileMenuClose.addEventListener('click', closeMobileNav);
    els.mobileNavDrawer.addEventListener('click', (e) => {
      if (e.target === els.mobileNavDrawer) closeMobileNav();
    });
    els.mobileNavDrawer.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', closeMobileNav);
    });

    // Product Modal
    els.modalCloseBtn.addEventListener('click', closeProductModal);
    els.productModal.addEventListener('click', (e) => {
      if (e.target === els.productModal) closeProductModal();
    });
    els.modalQtyDec.addEventListener('click', () => {
      if (state.modalQuantity > 1) {
        state.modalQuantity -= 1;
        renderModalState();
      }
    });
    els.modalQtyInc.addEventListener('click', () => {
      if (state.modalQuantity < 99) {
        state.modalQuantity += 1;
        renderModalState();
      }
    });
    els.modalAddToCart.addEventListener('click', () => {
      if (!state.modalProductId) return;
      addToCart(state.modalProductId, state.modalVariantIndex, state.modalQuantity);
      renderModalState();
    });
    els.modalViewCartBtn.addEventListener('click', () => {
      closeProductModal();
      openCartDrawer(els.cartToggleBtn);
    });

    // Cart Drawer
    els.cartToggleBtn.addEventListener('click', () => openCartDrawer(els.cartToggleBtn));
    els.cartCloseBtn.addEventListener('click', closeCartDrawer);
    els.cartDrawer.addEventListener('click', (e) => {
      if (e.target === els.cartDrawer) closeCartDrawer();
    });
    els.emptyBrowseBtn.addEventListener('click', () => {
      closeCartDrawer();
      els.shopSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    els.clearCartBtn.addEventListener('click', () => {
      clearCart();
      showToast('Cart cleared');
    });

    // Checkout Form & Input Error Clearing
    els.checkoutForm.addEventListener('submit', handleCheckoutSubmit);
    [
      { input: els.customerName, err: 'error-customer-name' },
      { input: els.customerPhone, err: 'error-customer-phone' },
      { input: els.customerAddress, err: 'error-customer-address' },
      { input: els.customerPincode, err: 'error-customer-pincode' }
    ].forEach(({ input, err }) => {
      input.addEventListener('input', () => {
        setFieldError(input, err, '');
        saveCheckoutDraft();
      });
    });
    els.customerNotes.addEventListener('input', saveCheckoutDraft);
    els.copyOrderMsgBtn.addEventListener('click', copyOrderMessage);

    // Keyboard Shortcuts & Focus Trapping for Overlays
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!els.cartDrawer.hidden) {
          closeCartDrawer();
          return;
        }
        if (!els.productModal.hidden) {
          closeProductModal();
          return;
        }
        if (!els.mobileNavDrawer.hidden) {
          closeMobileNav();
          return;
        }
      }

      if (!els.cartDrawer.hidden) {
        trapFocusInContainer(e, els.cartDrawer);
      } else if (!els.productModal.hidden) {
        trapFocusInContainer(e, els.productModal);
      } else if (!els.mobileNavDrawer.hidden) {
        trapFocusInContainer(e, els.mobileNavDrawer);
      }
    });
  }

  // --------------------------------------------------------------------------
  // Bootstrap
  // --------------------------------------------------------------------------
  function init() {
    if (els.copyrightYear) {
      els.copyrightYear.textContent = String(new Date().getFullYear());
    }
    loadCart();
    loadCheckoutDraft();
    renderCategoryFilters();
    renderProductGrid();
    renderCart();
    bindEvents();
  }

  init();
})();
