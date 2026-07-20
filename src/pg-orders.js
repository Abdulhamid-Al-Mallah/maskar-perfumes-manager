/* pg-orders.js */
let _ordPage = 1,
   _ordSearch = "",
   _ordStatus = "ALL",
   _ordPaymentStatus = "ALL",
   _ordSortBy = "date_desc";

window.toggleOrdSort = function(col) {
  if (col === 'no') {
     _ordSortBy = (_ordSortBy === 'no_asc') ? 'no_desc' : 'no_asc';
  } else if (col === 'date') {
     _ordSortBy = (_ordSortBy === 'date_asc') ? 'date_desc' : 'date_asc';
  } else if (col === 'total') {
     _ordSortBy = (_ordSortBy === 'total_asc') ? 'total_desc' : 'total_asc';
  }
  _ordPage = 1;
  render_orders();
};
let _cart = [];

window.render_orders = async function () {
   await loadAllData();
   const pg = document.getElementById("page-orders");
   const modals = document.getElementById("modalContainer");

   let filtered = APP.orders.filter((o) => {
      // Month Filter
      if (APP.currentMonthFilter && APP.currentMonthFilter !== 'ALL') {
         const d = o.createdAt || o.date || '';
         if (!d.startsWith(APP.currentMonthFilter)) return false;
      }
      
      // Order Status Filter
      if (_ordStatus !== "ALL" && o.status !== _ordStatus) return false;
      
      // Payment Status Filter
      if (_ordPaymentStatus !== "ALL") {
         const payStatus = o.paymentStatus || 'unpaid';
         if (_ordPaymentStatus === 'NOT_PAID') {
            if (payStatus === 'paid') return false;
         } else {
            if (payStatus !== _ordPaymentStatus) return false;
         }
      }

      if (_ordSearch) {
         const q = _ordSearch.toLowerCase();
         const cust = APP.customers.find((c) => c.id === o.customerId);
         return (o.orderNumber || "").toLowerCase().includes(q) || (cust?.name || "").toLowerCase().includes(q);
      }
      return true;
   });

   // Sorting
   if (_ordSortBy === 'date_desc') {
      filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
   } else if (_ordSortBy === 'date_asc') {
      filtered.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
   } else if (_ordSortBy === 'no_desc') {
      filtered.sort((a, b) => (b.orderNumber || '').localeCompare(a.orderNumber || ''));
   } else if (_ordSortBy === 'no_asc') {
      filtered.sort((a, b) => (a.orderNumber || '').localeCompare(b.orderNumber || ''));
   } else if (_ordSortBy === 'total_desc') {
      filtered.sort((a, b) => (parseFloat(b.total) || 0) - (parseFloat(a.total) || 0));
   } else if (_ordSortBy === 'total_asc') {
      filtered.sort((a, b) => (parseFloat(a.total) || 0) - (parseFloat(b.total) || 0));
   }

   const pgData = paginate(filtered, _ordPage);
   _ordPage = pgData.page;

   // Monthly overall stats calculations
   const monthOrders = (APP.currentMonthFilter && APP.currentMonthFilter !== 'ALL'
      ? APP.orders.filter(o => (o.createdAt || o.date || '').startsWith(APP.currentMonthFilter))
      : APP.orders).filter(o => o.status !== 'cancelled');
   const totalOrdersCount = monthOrders.length;
   const totalSalesVal = monthOrders.reduce((s, o) => s + (parseFloat(o.total) || 0), 0);
   const totalPaidVal = monthOrders.filter(o => o.paymentStatus === 'paid').reduce((s, o) => s + (parseFloat(o.total) || 0), 0);
   const totalOutstandingVal = totalSalesVal - totalPaidVal;

   pg.innerHTML = `
    <div class="page-header" style="display: flex; justify-content: space-between; align-items: center;">
      <h1>${t("orders", "nav")}</h1>
      <div style="display: flex; gap: 10px; align-items: center;">
         <button class="btn btn-gold" onclick="openOrderModal()">${ICONS.plus} ${t("New Order", "order")}</button>
         ${renderMonthPickerHtml()}
      </div>
    </div>
    
    <!-- Summary Analytics Cards Grid -->
    <div class="stats-grid mb-16" style="grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); display: grid; gap: 16px;">
      <div class="stat-card" style="padding: 12px 16px;">
        <div class="stat-label" style="font-size: 0.75rem;">Total Orders (${APP.currentMonthFilter === 'ALL' ? 'All Time' : 'Month'})</div>
        <div class="stat-value" style="font-size: 1.3rem; margin-top: 4px;">${totalOrdersCount}</div>
      </div>
      <div class="stat-card" style="padding: 12px 16px;">
        <div class="stat-label" style="font-size: 0.75rem;">Total Sales Value</div>
        <div class="stat-value" style="font-size: 1.3rem; margin-top: 4px; color: var(--gold);">${fmt(totalSalesVal, 'USD')}</div>
      </div>
      <div class="stat-card" style="padding: 12px 16px;">
        <div class="stat-label" style="font-size: 0.75rem;">Collected (Paid)</div>
        <div class="stat-value" style="font-size: 1.3rem; margin-top: 4px; color: var(--success);">${fmt(totalPaidVal, 'USD')}</div>
      </div>
      <div class="stat-card" style="padding: 12px 16px;">
        <div class="stat-label" style="font-size: 0.75rem;">Outstanding (Not Paid)</div>
        <div class="stat-value" style="font-size: 1.3rem; margin-top: 4px; color: var(--error);">${fmt(totalOutstandingVal, 'USD')}</div>
      </div>
    </div>

    <div class="card">
      <div class="filter-bar" style="display: flex; gap: 10px; flex-wrap: wrap;">
        <div class="form-group search-wrap" style="flex:2">${ICONS.search}
          <input type="text" id="ordSearch" placeholder="${t("search")}" value="${_ordSearch}">
        </div>
        <div class="form-group" style="min-width: 140px;">
          <label>${t("status")}</label>
          <select id="ordStatusFilter">
            <option value="ALL">All Statuses</option>
            <option value="pending" ${_ordStatus === "pending" ? "selected" : ""}>Pending</option>
            <option value="processing" ${_ordStatus === "processing" ? "selected" : ""}>Processing</option>
            <option value="shipped" ${_ordStatus === "shipped" ? "selected" : ""}>Shipped</option>
            <option value="delivered" ${_ordStatus === "delivered" ? "selected" : ""}>Delivered</option>
            <option value="cancelled" ${_ordStatus === "cancelled" ? "selected" : ""}>Cancelled</option>
          </select>
        </div>
        <div class="form-group" style="min-width: 140px;">
          <label>Payment Status</label>
          <select id="ordPaymentStatusFilter">
            <option value="ALL">All Payments</option>
            <option value="paid" ${_ordPaymentStatus === "paid" ? "selected" : ""}>Paid</option>
            <option value="NOT_PAID" ${_ordPaymentStatus === "NOT_PAID" ? "selected" : ""}>Unpaid / Pending</option>
            <option value="pending" ${_ordPaymentStatus === "pending" ? "selected" : ""}>Pending Payment</option>
            <option value="unpaid" ${_ordPaymentStatus === "unpaid" ? "selected" : ""}>Unpaid</option>
          </select>
        </div>
      </div>
      <div class="table-container">
        <table class="data-table"><thead><tr>
          <th style="cursor:pointer; user-select:none;" onclick="window.toggleOrdSort('no')">${t("orderNo", "order")}${getHeaderArrow(_ordSortBy, 'no_asc', 'no_desc')}</th>
          <th style="cursor:pointer; user-select:none;" onclick="window.toggleOrdSort('date')">${t("date")}${getHeaderArrow(_ordSortBy, 'date_asc', 'date_desc')}</th>
          <th>${t("customer")}</th>
          <th style="cursor:pointer; user-select:none;" onclick="window.toggleOrdSort('total')">${t("total")}${getHeaderArrow(_ordSortBy, 'total_asc', 'total_desc')}</th>
          <th>Payment Status</th>
          <th>${t("status")}</th>
          <th class="text-right">${t("actions")}</th>
        </tr></thead><tbody>
        ${
           pgData.items.length
              ? pgData.items
                   .map((o) => {
                      const cust = APP.customers.find((c) => c.id === o.customerId);
                      const payStatus = o.paymentStatus || 'unpaid';
                      return `<tr>
            <td class="fw-700"><a href="#" onclick="window.viewOrderDetails('${o.id}'); return false;" style="color: var(--gold); text-decoration: underline;">${escapeHtml(o.orderNumber || '-')}</a></td>
            <td class="text-muted">${fmtDate(o.createdAt)}</td>
            <td>${escapeHtml(cust?.name || '-')}</td>
            <td class="text-gold fw-700">${fmt(o.total, "USD")}</td>
            <td><span class="badge badge-${payStatus}">${t(payStatus, "order")}</span></td>
            <td><span class="badge badge-${o.status}">${t(o.status, "order")}</span></td>
            <td><div class="table-actions">
              <button class="btn-icon-only edit" onclick="window.viewOrderDetails('${o.id}')" title="View Details">${ICONS.eye}</button>
              <button class="btn-icon-only edit" onclick="openOrderModal('${o.id}')" title="Edit Order">${ICONS.edit}</button>
              <button class="btn-icon-only" onclick="printOrder('${o.id}')" title="Print">${ICONS.printer}</button>
              <button class="btn-icon-only delete" onclick="deleteOrder('${o.id}')">${ICONS.trash}</button>
            </div></td>
          </tr>`;
                   })
                   .join("")
              : `<tr><td colspan="7" class="empty-state">${t("noData")}</td></tr>`
        }
        </tbody></table>
      </div>
      ${renderPagination(pgData)}
    </div>`;

   const searchInput = document.getElementById("ordSearch");
   if (searchInput) {
      searchInput.addEventListener("input", async (e) => {
         _ordSearch = e.target.value;
         _ordPage = 1;
         await render_orders();
         const input = document.getElementById("ordSearch");
         if (input) {
            input.focus();
            const len = input.value.length;
            input.setSelectionRange(len, len);
         }
      });
   }
   document.getElementById("ordStatusFilter")?.addEventListener("change", (e) => {
      _ordStatus = e.target.value;
      _ordPage = 1;
      render_orders();
   });
   document.getElementById("ordPaymentStatusFilter")?.addEventListener("change", (e) => {
      _ordPaymentStatus = e.target.value;
      _ordPage = 1;
      render_orders();
   });
   pg.querySelectorAll(".page-btn[data-p]").forEach((b) =>
      b.addEventListener("click", () => {
         _ordPage = parseInt(b.dataset.p);
         render_orders();
      }),
   );
   
   initMonthPicker(pg, async () => {
      await render_orders();
   });

   // Ensure modals
   if (!document.getElementById("orderModal")) {
      modals.insertAdjacentHTML(
         "beforeend",
         renderModal(
            "orderModal",
            t("newOrder", "order"),
            `
      <input type="hidden" id="omId">
      <div class="form-grid">
        <div class="form-group search-select-container" style="position: relative;">
          <label>${t("customer")}</label>
          <input type="text" id="omCustSearch" placeholder="Search by name or phone..." autocomplete="off">
          <input type="hidden" id="omCust">
          <div id="omCustDropdown" class="search-select-dropdown" style="display: none;"></div>
        </div>
        <div class="form-group"><label>${t("payment", "order")} Method</label>
          <select id="omPayment"><option value="cash">${t("cash", "order")}</option><option value="credit_card">${t("card", "order")}</option><option value="transfer">${t("transfer", "order")}</option></select>
        </div>
        <div class="form-group"><label>Payment Status</label>
          <select id="omPaymentStatus">
            <option value="unpaid">Unpaid</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
          </select>
        </div>
        <div class="form-group"><label>${t("status")}</label>
          <select id="omStatus"><option value="pending">Pending</option><option value="processing" selected>Processing</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option></select>
        </div>
        <div class="form-group"><label>Order Date & Time</label>
          <input id="omDate" type="datetime-local">
        </div>
        <div class="form-group"><label>${t("shipping", "order")} ($)</label><input id="omShipping" type="number" step="0.01" value="${APP.settings.shippingFee || 0}"></div>
        <div class="form-group"><label>${t("discount", "order")} ($)</label><input id="omDiscount" type="number" step="0.01" value="0"></div>
        <div class="form-group full-width"><label>${t("notes")}</label><textarea id="omNotes" rows="2"></textarea></div>
      </div>
      <h3 style="margin:16px 0 10px;font-size:0.9rem;color:var(--gold)">Cart Items</h3>
      <div id="omCart"></div>
      <button class="btn btn-outline btn-sm mt-16" onclick="addCartItem()">${ICONS.plus} Add Item</button>
      <div class="totals-block" id="omTotals"></div>`,
            `<button class="btn btn-outline" onclick="closeModal('orderModal')">${t("cancel")}</button>
       <button class="btn btn-gold" onclick="saveOrder()">${t("save")}</button>`,
            "lg",
         ),
      );
   }

   if (!document.getElementById("statusModal")) {
      modals.insertAdjacentHTML(
         "beforeend",
         renderModal(
            "statusModal",
            "Update Status",
            `
      <input type="hidden" id="smId">
      <div class="form-group"><label>${t("status")}</label>
        <select id="smStatus"><option value="pending">Pending</option><option value="processing">Processing</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option></select>
      </div>`,
            `<button class="btn btn-outline" onclick="closeModal('statusModal')">${t("cancel")}</button>
       <button class="btn btn-gold" onclick="saveOrderStatus()">${t("save")}</button>`,
            "sm",
         ),
      );
   }
};

window.openOrderModal = function (id) {
   const o = id ? APP.orders.find((x) => x.id === id) : null;
     _cart = o
        ? o.items.map((it) => ({ id: it.id, productId: it.productId, customName: it.customName || '', customCogs: it.customCogs || 0, quantity: it.quantity, price: it.price }))
        : [{ id: uid(), productId: "", customName: "", customCogs: 0, quantity: 1, price: 0 }];

   const titleEl = document.querySelector("#orderModal .modal-header h2");
   if (titleEl) {
      titleEl.textContent = o ? "Edit Order" : "New Order";
   }

   document.getElementById("omId").value = o?.id || "";
   const omCust = document.getElementById("omCust");
   const omCustSearch = document.getElementById("omCustSearch");
   const omCustDropdown = document.getElementById("omCustDropdown");

   omCust.value = o?.customerId || "";
   if (o?.customerId) {
      const cust = APP.customers.find((c) => c.id === o.customerId);
      omCustSearch.value = cust ? `${cust.name}${cust.phone ? ` (${cust.phone})` : ""}` : "";
   } else {
      omCustSearch.value = "";
   }

   // Setup Searchable Dropdown events
   omCustSearch.onfocus = () => {
      renderCustDropdown(omCustSearch.value);
      omCustDropdown.style.display = "block";
   };

   omCustSearch.oninput = (e) => {
      if (!e.target.value.trim()) {
         omCust.value = "";
      }
      renderCustDropdown(e.target.value);
   };

   omCustSearch.onchange = (e) => {
      if (!e.target.value.trim()) {
         omCust.value = "";
      }
   };

   function renderCustDropdown(query = "") {
      const q = query.toLowerCase().trim();
      const filtered = APP.customers.filter((c) => {
         const nameMatch = (c.name || "").toLowerCase().includes(q);
         const phoneMatch = (c.phone || "").toLowerCase().includes(q);
         return nameMatch || phoneMatch;
      });

      let itemsHtml = filtered
         .map(
            (c) => `
        <div class="search-select-item" data-id="${c.id}" data-name="${escapeHtml(c.name)}" data-phone="${escapeHtml(c.phone || '')}">
          <span class="name">${escapeHtml(c.name)}</span>
          ${c.phone ? `<span class="phone">${escapeHtml(c.phone)}</span>` : ""}
        </div>
      `,
         )
         .join("");

      if (q) {
         itemsHtml += `
        <div class="search-select-item" id="omBtnAddCustQuick" style="color: var(--gold); font-weight: bold; justify-content: center; border-top: 1px solid var(--border);">
          + Add "${escapeHtml(query)}" as Customer
        </div>`;
      } else if (filtered.length === 0) {
         itemsHtml = `<div class="search-select-item" style="cursor: default; color: var(--text-muted); justify-content: center;">No customers found</div>`;
      }

      omCustDropdown.innerHTML = itemsHtml;

      omCustDropdown.querySelectorAll(".search-select-item").forEach((item) => {
         if (item.dataset.id) {
            item.addEventListener("click", (e) => {
               e.stopPropagation();
               const id = item.dataset.id;
               const name = item.dataset.name;
               const phone = item.dataset.phone;
               omCust.value = id;
               omCustSearch.value = name + (phone ? ` (${phone})` : "");
               omCustDropdown.style.display = "none";
            });
         }
      });

      const quickAddBtn = omCustDropdown.querySelector("#omBtnAddCustQuick");
      if (quickAddBtn) {
         quickAddBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            omCustDropdown.style.display = "none";
            
            // Ensure custModal exists in DOM
            const modals = document.getElementById('modalContainer');
            if (modals && !document.getElementById('custModal')) {
               modals.insertAdjacentHTML('beforeend', renderModal('custModal', t('customer'), `
                 <div class="form-grid">
                   <div class="form-group full-width"><label>${t('name')}</label><input id="cmName"></div>
                   <div class="form-group"><label>${t('phone')}</label><input id="cmPhone"></div>
                   <div class="form-group"><label>${t('email')}</label><input id="cmEmail" type="email"></div>
                   <div class="form-group full-width"><label>${t('address')}</label><textarea id="cmAddr" rows="2"></textarea></div>
                   <div class="form-group"><label>${t('city')}</label><input id="cmCity"></div>
                   <div class="form-group"><label>${t('country')}</label><input id="cmCountry"></div>
                 </div><input type="hidden" id="cmId">`,
                 `<button class="btn btn-outline" onclick="closeModal('custModal')">${t('cancel')}</button>
                  <button class="btn btn-gold" onclick="saveCust()">${t('save')}</button>`));
            }
            
            // Open customer modal with query pre-filled as name
            openCustModal();
            document.getElementById("cmName").value = query.trim();
         });
      }
   }

   // Handle click outside to close
   const closeDropdownHandler = (e) => {
      if (!e.target.closest(".search-select-container") && e.target !== omCustSearch && e.target !== omCustDropdown) {
         omCustDropdown.style.display = "none";
         const selectedId = omCust.value;
         if (selectedId) {
            const cust = APP.customers.find((c) => c.id === selectedId);
            omCustSearch.value = cust ? `${cust.name}${cust.phone ? ` (${cust.phone})` : ""}` : "";
         } else {
            omCustSearch.value = "";
         }
         document.removeEventListener("click", closeDropdownHandler);
      }
   };
   document.removeEventListener("click", closeDropdownHandler);
   document.addEventListener("click", closeDropdownHandler);

   document.getElementById("omPayment").value = o?.paymentMethod || "cash";
   const defaultPayStatus = o?.paymentStatus || (o?.status === "delivered" ? "paid" : o?.status === "pending" ? "pending" : "unpaid");
   document.getElementById("omPaymentStatus").value = defaultPayStatus;
   document.getElementById("omStatus").value = o?.status || "processing";
   document.getElementById("omShipping").value = o ? o.shipping : APP.settings.shippingFee || 0;
   document.getElementById("omDiscount").value = o ? o.discount : 0;
   document.getElementById("omNotes").value = o?.notes || "";

   const d = o?.createdAt ? new Date(o.createdAt) : new Date();
   const tzoffset = d.getTimezoneOffset() * 60000;
   const localISOTime = new Date(d - tzoffset).toISOString().slice(0, 16);
   document.getElementById("omDate").value = localISOTime;

   document.getElementById("omShipping")?.addEventListener("input", updateOrderTotals);
   document.getElementById("omDiscount")?.addEventListener("input", updateOrderTotals);

   renderCart();
   openModal("orderModal");
};

function renderCart() {
   const el = document.getElementById("omCart");
    el.innerHTML = _cart
       .map(
          (item, i) => `
     <div class="cart-item">
       <div style="display: flex; flex-direction: column; gap: 4px;">
         <select class="cart-prod" data-i="${i}">
           <option value="">-- Product --</option>
           <option value="CUSTOM" ${item.productId === "CUSTOM" ? "selected" : ""}>-- Custom Item --</option>
           ${APP.products
              .filter((p) => p.published !== false)
              .map((p) => `<option value="${p.id}" ${p.id === item.productId ? "selected" : ""}>${escapeHtml(getProductName(p))} (${p.stock || 0})</option>`)
              .join("")}
         </select>
          ${item.productId === 'CUSTOM' ? `
            <div class="flex gap-10 mt-4">
              <input type="text" class="cart-custom-name" data-i="${i}" value="${escapeHtml(item.customName || '')}" placeholder="Item Name (e.g. Special Perfume)" style="flex: 2;">
              <input type="number" class="cart-custom-cogs" data-i="${i}" value="${item.customCogs !== undefined && item.customCogs !== 0 ? item.customCogs : ''}" step="0.01" min="0" placeholder="Cost/unit ($)" style="flex: 1;">
            </div>
          ` : ''}
       </div>
       <input type="number" class="cart-qty" data-i="${i}" value="${item.quantity}" min="1" placeholder="Qty">
       <input type="number" class="cart-price" data-i="${i}" value="${item.price}" step="0.01" placeholder="Price">
       <button class="btn-icon-only delete" onclick="_cart.splice(${i},1);renderCart()">${ICONS.trash}</button>
     </div>`,
       )
       .join("");

    el.querySelectorAll(".cart-prod").forEach((s) =>
       s.addEventListener("change", (e) => {
          const i = parseInt(e.target.dataset.i);
          const val = e.target.value;
          if (val === 'CUSTOM') {
             _cart[i].productId = 'CUSTOM';
             _cart[i].customName = _cart[i].customName || '';
             _cart[i].customCogs = _cart[i].customCogs || 0;
             _cart[i].price = _cart[i].price || 0;
          } else {
             const prod = APP.products.find((p) => p.id === val);
             _cart[i].productId = val;
             _cart[i].customName = '';
             _cart[i].customCogs = 0;
             _cart[i].price = prod?.price || 0;
          }
          renderCart();
       }),
    );
    el.querySelectorAll(".cart-custom-name").forEach((inp) =>
       inp.addEventListener("input", (e) => {
          const i = parseInt(e.target.dataset.i);
          _cart[i].customName = e.target.value;
       })
    );
    el.querySelectorAll(".cart-custom-cogs").forEach((inp) =>
       inp.addEventListener("input", (e) => {
          const i = parseInt(e.target.dataset.i);
          _cart[i].customCogs = parseFloat(e.target.value) || 0;
       })
    );
    el.querySelectorAll(".cart-qty").forEach((inp) =>
       inp.addEventListener("input", (e) => {
          _cart[parseInt(e.target.dataset.i)].quantity = parseInt(e.target.value) || 1;
          updateOrderTotals();
       }),
    );
    el.querySelectorAll(".cart-price").forEach((inp) =>
       inp.addEventListener("input", (e) => {
          _cart[parseInt(e.target.dataset.i)].price = parseFloat(e.target.value) || 0;
          updateOrderTotals();
       }),
    );
    updateOrderTotals();
}

window.addCartItem = function () {
   _cart.push({ id: uid(), productId: "", customName: "", customCogs: 0, quantity: 1, price: 0 });
   renderCart();
};

function updateOrderTotals() {
   const sub = _cart.reduce((s, it) => s + (it.quantity || 0) * (it.price || 0), 0);
   const ship = parseFloat(document.getElementById("omShipping")?.value) || 0;
   const disc = parseFloat(document.getElementById("omDiscount")?.value) || 0;
   const total = sub + ship - disc;
   document.getElementById("omTotals").innerHTML = `
    <div class="total-row"><span>${t("subtotal", "order")}</span><span>${fmt(sub, "USD")}</span></div>
    <div class="total-row"><span>${t("shipping", "order")}</span><span>${fmt(ship, "USD")}</span></div>
    <div class="total-row"><span>${t("discount", "order")}</span><span>-${fmt(disc, "USD")}</span></div>
    <div class="total-row grand"><span>${t("grandTotal", "order")}</span><span>${fmt(total, "USD")}</span></div>`;
}

window.saveOrder = async function () {
   const id = document.getElementById("omId").value;
   const customerId = document.getElementById("omCust").value;
   if (!customerId) return showToast("Please select a customer", "error");
   const validItems = _cart.filter((it) => it.productId);
   if (!validItems.length) return showToast("Add at least one product", "error");
   const sub = validItems.reduce((s, it) => s + (it.quantity || 0) * (it.price || 0), 0);
   const ship = parseFloat(document.getElementById("omShipping")?.value) || 0;
   const disc = parseFloat(document.getElementById("omDiscount")?.value) || 0;

   if (ship < 0) return showToast("Shipping fee cannot be negative", "error");
   if (disc < 0) return showToast("Discount cannot be negative", "error");

   const oldOrder = id ? APP.orders.find((o) => o.id === id) : null;

    for (const it of validItems) {
       if (it.quantity <= 0) return showToast("Quantity must be greater than 0", "error");
       if (it.price < 0) return showToast("Price cannot be negative", "error");
       if (it.productId === 'CUSTOM' && !it.customName?.trim()) {
          return showToast("Please enter a name for the custom item", "error");
       }

       const prod = APP.products.find((p) => p.id === it.productId);
       if (prod) {
          const oldItem = oldOrder ? oldOrder.items.find((oi) => oi.productId === it.productId) : null;
          const allocatedQty = oldItem ? oldItem.quantity : 0;
          const totalAvailable = (prod.stock || 0) + allocatedQty;
          if (it.quantity > totalAvailable) {
             return showToast(`Low stock: Only ${totalAvailable} of "${getProductName(prod)}" left (needed ${it.quantity})`, "error");
          }
       }
    }

   const dateVal = document.getElementById("omDate").value;
   const createdAt = dateVal ? new Date(dateVal).toISOString() : new Date().toISOString();

   const order = {
      customerId: document.getElementById("omCust").value,
      status: document.getElementById("omStatus").value,
      paymentMethod: document.getElementById("omPayment").value,
      paymentStatus: document.getElementById("omPaymentStatus").value,
      items: validItems.map((it) => ({
         id: it.id || uid(),
         productId: it.productId,
         customName: it.productId === 'CUSTOM' ? (it.customName || 'Custom Item') : null,
         customCogs: it.productId === 'CUSTOM' ? (parseFloat(it.customCogs) || 0) : null,
         quantity: it.quantity,
         price: it.price,
         total: it.quantity * it.price,
      })),
      subtotal: sub,
      shipping: ship,
      discount: disc,
      total: sub + ship - disc,
      notes: document.getElementById("omNotes").value.trim(),
      createdAt: createdAt,
   };

   let res;
   if (id) {
      order.id = id;
      order.orderNumber = oldOrder?.orderNumber;
      res = await window.api.updateOrder(order);
   } else {
      res = await window.api.createOrder(order);
   }

   if (res.success) {
      closeModal("orderModal");
      showToast(id ? "Order updated" : "Order created");
      render_orders();
   } else {
      showToast(res.error || "Error", "error");
   }
};

window.editOrderStatus = function (id) {
   const o = APP.orders.find((x) => x.id === id);
   if (!o) return;
   document.getElementById("smId").value = id;
   document.getElementById("smStatus").value = o.status;
   openModal("statusModal");
};

window.saveOrderStatus = async function () {
   const id = document.getElementById("smId").value;
   const status = document.getElementById("smStatus").value;
   const o = APP.orders.find((x) => x.id === id);
   if (!o) return;
   o.status = status;
   if (status === "delivered") o.completedAt = new Date().toISOString();
   const res = await window.api.updateOrder(o);
   if (res.success) {
      closeModal("statusModal");
      showToast("Status updated");
      render_orders();
   } else showToast(res.error, "error");
};

window.deleteOrder = function (id) {
   confirmAction(t("confirm"), async () => {
      const res = await window.api.deleteOrder(id);
      if (res.success) {
         showToast("Order deleted (stock restored)");
         render_orders();
      } else showToast(res.error, "error");
   });
};

window.printOrder = async function (id) {
   const o = APP.orders.find((x) => x.id === id);
   if (!o) return;
   const cust = APP.customers.find((c) => c.id === o.customerId);
   const cur = APP.settings.defaultCurrency || "USD";
   const shopName = APP.settings.shopName || "MASKAR Perfume";
   const shopPhone = APP.settings.shopPhone || "";
   const shopAddr = APP.settings.shopAddress || "";

   const currObj = (APP.settings.currencies || []).find((c) => c.code === cur);
   const rate = currObj ? currObj.rate : 1;

   const formatBillCost = (val) => {
      const amt = (parseFloat(val) || 0) * rate;
      if (cur === "TRY") {
         return amt.toFixed(2).replace(".", ",") + " TL";
      }
      return "$" + amt.toFixed(2);
   };

   const getLocalizedPaymentStatus = () => {
      const statusVal = o.paymentStatus || (o.status === "delivered" ? "paid" : o.status === "pending" ? "pending" : "unpaid");

      const statusLabels = { paid: "Ödendi", unpaid: "Ödenmedi", pending: "Beklemede" };

      const statusStr = statusLabels[statusVal] || statusVal;

      return `${statusStr}`;
   };

   const getLocalizedOrderStatus = () => {
      const statusVal = o.status || "pending";
      const statusLabels = {
         pending: "Beklemede",
         processing: "Hazırlanıyor",
         shipped: "Kargoya Verildi",
         delivered: "Tamamlandı",
         cancelled: "İptal Edildi",
      };
      return statusLabels[statusVal] || statusVal;
   };

    let itemsHtml = o.items
       .map((it) => {
          const prod = APP.products.find((p) => p.id === it.productId);
          const pName = prod ? getProductName(prod, "tr") : (it.customName || "-");
         return `<tr>
      <td style="white-space: nowrap;">${escapeHtml(pName)}</td>
      <td style="text-align: center; white-space: nowrap;">${it.quantity}</td>
      <td style="text-align: right; white-space: nowrap;">${formatBillCost(it.price)}</td>
    </tr>`;
      })
      .join("");

   const bodyHtml = `
    <div dir="ltr">
      <h1>Maskar Perfume</h1>

      <h3>Sipariş ve Adres Bilgileri</h3>
      <table style="width: 100% !important;">
        <thead>
          <tr>
            <th style="width: fit-content; white-space: nowrap;">Sipariş Bilgileri</th>
            <th style="width: fit-content; white-space: nowrap;">Satıcı</th>
            <th style="width: auto;">Alıcı</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="width: fit-content; white-space: nowrap;">
              <strong>Sipariş No:</strong> ${escapeHtml(o.orderNumber || '-')}<br>
              <strong>Sipariş Tarihi:</strong> ${fmtDate(o.createdAt)}<br>
              <strong>Ödeme Durumu:</strong> ${getLocalizedPaymentStatus()}<br>
              <strong>Sipariş Durumu:</strong> ${getLocalizedOrderStatus()}
            </td>
            <td style="width: fit-content; white-space: nowrap;">
              <strong>${escapeHtml(shopName)}</strong><br>
              ${shopPhone ? `<strong>Tel:</strong>${escapeHtml(shopPhone)}` : ""}
            </td>
            <td style="width: auto;">
              <div style="white-space: nowrap;"><strong>${escapeHtml(cust?.name || '-')}</strong></div>
              ${cust?.address ? `<strong>Adres:</strong> ${escapeHtml(cust.address)}, ${escapeHtml(cust.city || '')} ${escapeHtml(cust.country || '')}<br>` : ""}
              ${cust?.phone ? `<div style="white-space: nowrap;"><strong>Tel:</strong> ${escapeHtml(cust.phone)}</div>` : ""}
            </td>
          </tr>
        </tbody>
      </table>

      <h3>Ürün Detayları</h3>
      <table style="width: 100% !important;">
        <thead>
          <tr>
            <th style="white-space: nowrap;">Ürün / Hizmet</th>
            <th style="text-align: center; width: 15%; white-space: nowrap;">Adet</th>
            <th style="text-align: right; width: 25%; white-space: nowrap;">Birim Fiyat</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>

      <h3>Toplam Tutar</h3>
      <table style="width: 100% !important;">
        <thead>
          <tr>
            <th style="white-space: nowrap;">Açıklama</th>
            <th style="text-align: right; width: 25%; white-space: nowrap;">Tutar</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="white-space: nowrap;"><strong>Ara toplam</strong></td>
            <td style="text-align: right; white-space: nowrap;">${formatBillCost(o.subtotal || 0)}</td>
          </tr>
          <tr>
            <td style="white-space: nowrap;"><strong>Kargo ücreti</strong></td>
            <td style="text-align: right; white-space: nowrap;">${formatBillCost(o.shipping || 0)}</td>
          </tr>
          ${
             o.discount
                ? `
          <tr>
            <td style="white-space: nowrap;"><strong>İndirim</strong></td>
            <td style="text-align: right; white-space: nowrap;">-${formatBillCost(o.discount)}</td>
          </tr>
          `
                : ""
          }
          <tr>
            <td style="white-space: nowrap;"><strong>Genel toplam</strong></td>
            <td style="text-align: right; white-space: nowrap;"><strong>${formatBillCost(o.total || 0)}</strong></td>
          </tr>
        </tbody>
      </table>
    </div>`;

   const res = await window.api.printInvoice({ bodyHtml, defaultName: `Makbuz_${o.orderNumber || "order"}.pdf` });
   if (res.success) showToast("Invoice saved!");
   else if (res.reason !== "canceled") showToast(res.error || "Failed", "error");
};
