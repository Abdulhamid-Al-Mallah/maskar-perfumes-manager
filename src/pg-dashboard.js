/* pg-dashboard.js */
window.render_dashboard = async function() {
  await loadAllData();
  const pg = document.getElementById('page-dashboard');
  const products = APP.products;
  const customers = APP.customers;
  const thresh = parseInt(APP.settings.lowStockThreshold) || 5;

  const isMonthFilter = APP.currentMonthFilter && APP.currentMonthFilter !== 'ALL';
  
  // Filter active month's orders and expenses
  const orders = isMonthFilter
    ? APP.orders.filter(o => (o.createdAt || o.date || '').startsWith(APP.currentMonthFilter))
    : APP.orders;
  const expenses = isMonthFilter
    ? APP.expenses.filter(e => {
        const d = e.date || e.createdAt;
        if (!d) return false;
        const isRecurring = e.recurring === true || e.recurring === 'true';
        const expMonth = d.substring(0, 7);
        if (isRecurring) {
          return expMonth <= APP.currentMonthFilter;
        } else {
          return expMonth === APP.currentMonthFilter;
        }
      })
    : APP.expenses;

  const delivered = orders.filter(o => o.status === 'delivered');
  const activeOrders = orders.filter(o => o.status !== 'cancelled');
  const revenue = delivered.reduce((s, o) => s + (parseFloat(o.total) || 0), 0);
  const pending = orders.filter(o => o.status === 'pending').length;
  const lowStockProductsList = products.filter(p => (p.stock || 0) <= thresh);
  const lowStockMaterialsList = APP.materials.filter(m => m.trackStock !== false && (m.stock || 0) <= thresh);
  const totalLowStock = lowStockProductsList.length + lowStockMaterialsList.length;

  // Top sellers
  const salesMap = {};
  activeOrders.forEach(o => {
    if (o.items) o.items.forEach(it => {
      const qty = parseInt(it.quantity) || 0;
      const key = it.productId === 'CUSTOM' ? `CUSTOM_${it.customName || 'Custom Item'}` : it.productId;
      if (!salesMap[key]) {
        salesMap[key] = { qty: 0, rev: 0, name: '', isCustom: false };
      }
      salesMap[key].qty += qty;
      salesMap[key].rev += qty * (parseFloat(it.price) || 0);
      if (it.productId === 'CUSTOM') {
        salesMap[key].name = it.customName || 'Custom Item';
        salesMap[key].isCustom = true;
      } else {
        const p = products.find(prod => prod.id === it.productId);
        salesMap[key].name = p ? getProductName(p) : 'Unknown Product';
      }
    });
  });
  const topSellers = Object.values(salesMap)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  // Recent orders
  const recent = [...orders].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 5);

  // P&L Calculations
  const totalCogs = delivered.reduce((s, o) => {
    if (!o.items) return s;
    return s + o.items.reduce((ss, it) => {
      if (it.productId === 'CUSTOM') {
        return ss + ((it.customCogs || 0) * (it.quantity || 0));
      }
      const prod = products.find(p => p.id === it.productId);
      const cogsPerUnit = (prod?.costOfGoodsSold || 0) + (prod?.additional || 0);
      return ss + (cogsPerUnit * (it.quantity || 0));
    }, 0);
  }, 0);
  const totalExpenses = expenses.reduce((s, e) => s + convertToUSD(e.amount, e.currency), 0);
  const grossProfit = revenue - totalCogs;
  const netProfit = grossProfit - totalExpenses;

  // Paid vs Outstanding payments share
  const paidOrdersVal = delivered
    .filter(o => o.paymentStatus === 'paid')
    .reduce((s, o) => s + (parseFloat(o.total) || 0), 0);
  const outstandingVal = revenue - paidOrdersVal;
  const paidPct = Math.round((paidOrdersVal / Math.max(revenue, 1)) * 100);

  // 1. Order Status Distribution Analytics
  const statusCounts = { delivered: 0, processing: 0, shipped: 0, pending: 0, cancelled: 0 };
  orders.forEach(o => {
    const st = o.status || 'pending';
    if (statusCounts[st] !== undefined) statusCounts[st]++;
  });
  const totalOrdersCount = orders.length || 1;

  // 2. Top Customers by Lifetime Value (LTV)
  const custSpendMap = {};
  delivered.forEach(o => {
    if (!o.customerId) return;
    if (!custSpendMap[o.customerId]) {
      custSpendMap[o.customerId] = { spend: 0, count: 0 };
    }
    custSpendMap[o.customerId].spend += parseFloat(o.total) || 0;
    custSpendMap[o.customerId].count++;
  });
  const topCustomersLTV = Object.keys(custSpendMap)
    .map(cId => {
      const cust = customers.find(c => c.id === cId);
      return {
        name: cust?.name || 'Unknown Customer',
        phone: cust?.phone || '',
        spend: custSpendMap[cId].spend,
        count: custSpendMap[cId].count
      };
    })
    .sort((a, b) => b.spend - a.spend)
    .slice(0, 5);

  // 3. Sales Distribution by City
  const citySalesMap = {};
  delivered.forEach(o => {
    const cust = customers.find(c => c.id === o.customerId);
    const city = (cust?.city && cust.city.trim()) ? cust.city.trim() : 'Unspecified';
    citySalesMap[city] = (citySalesMap[city] || 0) + (parseFloat(o.total) || 0);
  });
  const citySales = Object.keys(citySalesMap)
    .map(city => ({ city, sales: citySalesMap[city] }))
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5);

  // 4. Expense Breakdown by Category
  const expCatMap = {};
  expenses.forEach(e => {
    const cat = formatCategory(e.category || 'General');
    const usd = convertToUSD(e.amount, e.currency);
    expCatMap[cat] = (expCatMap[cat] || 0) + usd;
  });
  const totalExpVal = Object.values(expCatMap).reduce((a, b) => a + b, 0) || 1;
  const expCategoryBreakdown = Object.keys(expCatMap)
    .map(cat => ({ category: cat, total: expCatMap[cat], pct: Math.round((expCatMap[cat] / totalExpVal) * 100) }))
    .sort((a, b) => b.total - a.total);

  // 5. Fast-Depleting Ingredients / Raw Material Consumption
  const matConsumptionMap = {};
  activeOrders.forEach(o => {
    if (o.items) o.items.forEach(it => {
      if (it.productId !== 'CUSTOM') {
        const prodFormulas = (APP.formulas || []).filter(f => f.productId === it.productId);
        prodFormulas.forEach(f => {
          const mat = (APP.materials || []).find(m => m.id === f.materialId);
          if (mat) {
            const consumed = (f.quantity || 0) * (it.quantity || 0);
            if (!matConsumptionMap[mat.id]) {
              matConsumptionMap[mat.id] = { name: mat.name, unit: mat.unit || 'g', consumed: 0 };
            }
            matConsumptionMap[mat.id].consumed += consumed;
          }
        });
      }
    });
  });
  const topConsumedMaterials = Object.values(matConsumptionMap)
    .sort((a, b) => b.consumed - a.consumed)
    .slice(0, 5);

  // 6. Inventory Capital Valuation
  const finishedGoodsValuation = products.reduce((s, p) => s + ((p.stock || 0) * ((p.costOfGoodsSold || 0) + (p.additional || 0))), 0);
  const rawMaterialsValuation = (APP.materials || []).reduce((s, m) => s + ((m.stock || 0) * (m.unitCost || 0)), 0);
  const totalInventoryValuation = finishedGoodsValuation + rawMaterialsValuation;

  // ── Daily/Monthly Sales Trend Chart Data ──
  let chartLabels = [];
  let revenueValues = [];
  
  if (isMonthFilter) {
    const [year, month] = APP.currentMonthFilter.split('-');
    const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
      chartLabels.push(String(d));
      revenueValues.push(0);
    }
    delivered.forEach(o => {
      const day = new Date(o.createdAt || o.date).getDate();
      if (day >= 1 && day <= daysInMonth) {
        revenueValues[day - 1] += parseFloat(o.total) || 0;
      }
    });
  } else {
    // Last 6 months
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const yStr = d.getFullYear();
      const mStr = String(d.getMonth() + 1).padStart(2, '0');
      chartLabels.push(`${mStr}/${yStr.toString().substring(2)}`);
      revenueValues.push(0);
    }
    delivered.forEach(o => {
      const d = new Date(o.createdAt || o.date);
      const yStr = d.getFullYear();
      const mStr = String(d.getMonth() + 1).padStart(2, '0');
      const label = `${mStr}/${yStr.toString().substring(2)}`;
      const idx = chartLabels.indexOf(label);
      if (idx !== -1) {
        revenueValues[idx] += parseFloat(o.total) || 0;
      }
    });
  }

  // Sales Revenue SVG Chart
  const maxRev = Math.max(...revenueValues, 100);
  const chartHeight = 160;
  const chartWidth = 560;
  const startX = 40;
  const startY = 10;
  const contentWidth = chartWidth - startX - 20;
  const contentHeight = chartHeight - startY - 20;
  const barWidth = Math.max(4, Math.floor(contentWidth / chartLabels.length) - 6);
  
  let revBarsHtml = '';
  chartLabels.forEach((lbl, i) => {
    const val = revenueValues[i];
    const barHeight = (val / maxRev) * contentHeight;
    const x = startX + i * (contentWidth / chartLabels.length) + (contentWidth / chartLabels.length - barWidth)/2;
    const y = chartHeight - 20 - barHeight;
    
    revBarsHtml += `
      <g class="chart-bar-group" style="cursor: pointer;">
        <rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" fill="url(#goldGradient)" rx="2" ry="2">
          <title>${isMonthFilter ? 'Day' : 'Month'} ${lbl}: $${val.toFixed(2)}</title>
        </rect>
        ${(chartLabels.length <= 12 || i % 5 === 0 || i === chartLabels.length - 1) ? `
          <text x="${x + barWidth/2}" y="${chartHeight - 4}" fill="var(--text-muted)" font-size="8" text-anchor="middle">${lbl}</text>
        ` : ''}
      </g>
    `;
  });

  const salesTrendSvg = `
    <svg viewBox="0 0 ${chartWidth} ${chartHeight}" style="width: 100%; height: ${chartHeight}px; overflow: visible;">
      <defs>
        <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--gold)" />
          <stop offset="100%" stop-color="var(--gold-muted)" stop-opacity="0.2" />
        </linearGradient>
      </defs>
      <line x1="${startX}" y1="${chartHeight - 20}" x2="${chartWidth}" y2="${chartHeight - 20}" stroke="var(--border)" stroke-width="1" />
      <line x1="${startX}" y1="${startY}" x2="${startX}" y2="${chartHeight - 20}" stroke="var(--border)" stroke-width="1" />
      <text x="${startX - 6}" y="${startY + 8}" fill="var(--text-muted)" font-size="8" text-anchor="end">$${Math.floor(maxRev)}</text>
      <text x="${startX - 6}" y="${startY + contentHeight / 2 + 4}" fill="var(--text-muted)" font-size="8" text-anchor="end">$${Math.floor(maxRev/2)}</text>
      <text x="${startX - 6}" y="${chartHeight - 20}" fill="var(--text-muted)" font-size="8" text-anchor="end">$0</text>
      ${revBarsHtml}
    </svg>
  `;

  // Cost structure breakdown percentages
  const cogsPct = Math.min(100, Math.round((totalCogs / Math.max(revenue, 1)) * 100));
  const expPct = Math.min(100 - cogsPct, Math.round((totalExpenses / Math.max(revenue, 1)) * 100));
  const netPct = Math.max(0, 100 - cogsPct - expPct);

  pg.innerHTML = `
    <div class="page-header" style="display: flex; justify-content: space-between; align-items: center;">
      <h1>${t('dashboard','nav')}</h1>
      ${renderMonthPickerHtml()}
    </div>

    <!-- Key KPI Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">${t('Revenue','dashboard')}</div>
        <div class="stat-value">${fmt(revenue, 'USD')}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Net Profit</div>
        <div class="stat-value" style="color: ${netProfit >= 0 ? 'var(--success)' : 'var(--error)'};">${fmt(netProfit, 'USD')}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">${t('Pending','dashboard')} Orders</div>
        <div class="stat-value">${pending}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">${t('Low Stock','dashboard')}</div>
        <div class="stat-value">${totalLowStock}</div>
      </div>
    </div>
    
    <!-- SECTION 1: Sales Revenue Trend & Financial Cost Breakdown -->
    <div class="dash-grid mb-16">
      <div class="card">
        <div class="flex-between mb-16" style="align-items: center;">
          <div class="card-title" style="margin: 0; font-size: 1.1rem; font-weight: 700; color: var(--gold);">Sales Revenue Trend ($)</div>
          <div style="color: var(--text-muted); font-size: 0.8rem; font-weight: 500;">
            ${isMonthFilter ? 'Daily Trend' : '6-Month Trend'}
          </div>
        </div>
        <div style="width: 100%; overflow-x: auto; padding-top: 10px;">
          ${salesTrendSvg}
        </div>
      </div>

      <div class="card">
        <div class="card-title mb-16" style="font-size: 1.1rem; font-weight: 700;">Revenue Cost Breakdown</div>
        <div style="margin-bottom: 16px;">
          <div class="flex-between" style="font-size: 0.85rem; margin-bottom: 6px;">
            <span>Total Revenue</span>
            <span class="text-gold fw-700">${fmt(revenue, 'USD')}</span>
          </div>
          <!-- Stacked Bar -->
          <div style="width: 100%; height: 14px; background: rgba(255,255,255,0.05); border-radius: 7px; overflow: hidden; display: flex; border: 1px solid var(--border);">
            <div style="width: ${cogsPct}%; background: #ef4444;" title="COGS: ${cogsPct}%"></div>
            <div style="width: ${expPct}%; background: #f59e0b;" title="Expenses: ${expPct}%"></div>
            <div style="width: ${netPct}%; background: #10b981;" title="Net Profit: ${netPct}%"></div>
          </div>
        </div>
        <div class="form-grid" style="grid-template-columns: repeat(3, 1fr); gap: 10px; font-size: 0.8rem; text-align: center;">
          <div style="background: rgba(239, 68, 68, 0.1); padding: 8px; border-radius: 6px; border: 1px solid rgba(239, 68, 68, 0.2);">
            <div style="color: #ef4444; font-weight: bold;">COGS (${cogsPct}%)</div>
            <div class="mt-4">${fmt(totalCogs, 'USD')}</div>
          </div>
          <div style="background: rgba(245, 158, 11, 0.1); padding: 8px; border-radius: 6px; border: 1px solid rgba(245, 158, 11, 0.2);">
            <div style="color: #f59e0b; font-weight: bold;">Expenses (${expPct}%)</div>
            <div class="mt-4">${fmt(totalExpenses, 'USD')}</div>
          </div>
          <div style="background: rgba(16, 185, 129, 0.1); padding: 8px; border-radius: 6px; border: 1px solid rgba(16, 185, 129, 0.2);">
            <div style="color: #10b981; font-weight: bold;">Net Profit (${netPct}%)</div>
            <div class="mt-4">${fmt(netProfit, 'USD')}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- SECTION 2: Operations & Order Status Analytics -->
    <div class="dash-grid mb-16">
      <!-- Order Fulfillment Status Breakdown -->
      <div class="card">
        <div class="card-title mb-16" style="font-size: 1.05rem;">Order Status Distribution</div>
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${Object.keys(statusCounts).map(st => {
            const count = statusCounts[st];
            const pct = Math.round((count / totalOrdersCount) * 100);
            return `
              <div>
                <div class="flex-between" style="font-size: 0.8rem; margin-bottom: 4px;">
                  <span style="text-transform: capitalize;">
                    <span class="badge badge-${st}" style="padding: 2px 6px;">${t(st, 'order')}</span>
                  </span>
                  <span class="fw-700">${count} orders (${pct}%)</span>
                </div>
                <div style="width: 100%; height: 6px; background: rgba(255,255,255,0.05); border-radius: 3px; overflow: hidden; border: 1px solid var(--border);">
                  <div style="width: ${pct}%; height: 100%; background: var(--gold); border-radius: 3px;"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Payment Status & Debt Collection Share -->
      <div class="card">
        <div class="card-title mb-16" style="font-size: 1.05rem;">Payment Collection Status</div>
        <div style="margin-bottom: 14px;">
          <div class="flex-between" style="font-size: 0.85rem; margin-bottom: 6px;">
            <span>Paid vs Outstanding Collection</span>
            <span class="fw-700">${paidPct}% Collected</span>
          </div>
          <div style="width: 100%; height: 12px; background: rgba(239, 68, 68, 0.2); border-radius: 6px; overflow: hidden; display: flex; border: 1px solid var(--border);">
            <div style="width: ${paidPct}%; background: var(--success);" title="Paid: ${paidPct}%"></div>
          </div>
        </div>
        <div class="form-grid" style="grid-template-columns: 1fr 1fr; gap: 12px; font-size: 0.85rem;">
          <div style="background: rgba(16, 185, 129, 0.08); padding: 12px; border-radius: 8px; border: 1px solid rgba(16, 185, 129, 0.2);">
            <div style="color: var(--text-muted); font-size: 0.75rem;">COLLECTED (PAID)</div>
            <div class="fw-700 mt-4" style="color: var(--success); font-size: 1.1rem;">${fmt(paidOrdersVal, 'USD')}</div>
          </div>
          <div style="background: rgba(239, 68, 68, 0.08); padding: 12px; border-radius: 8px; border: 1px solid rgba(239, 68, 68, 0.2);">
            <div style="color: var(--text-muted); font-size: 0.75rem;">OUTSTANDING (UNPAID)</div>
            <div class="fw-700 mt-4" style="color: var(--error); font-size: 1.1rem;">${fmt(outstandingVal, 'USD')}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- SECTION 3: Customer & Regional Intelligence -->
    <div class="dash-grid mb-16">
      <!-- Top Customers by LTV -->
      <div class="card">
        <div class="card-title mb-16" style="font-size: 1.05rem;">Top Customers by Lifetime Value (LTV)</div>
        <table class="data-table">
          <thead>
            <tr><th>Customer</th><th>Orders</th><th class="text-right">Total Spend</th></tr>
          </thead>
          <tbody>
            ${topCustomersLTV.length ? topCustomersLTV.map(c => `
              <tr>
                <td class="fw-700">${escapeHtml(c.name)}</td>
                <td>${c.count}</td>
                <td class="text-gold fw-700 text-right">${fmt(c.spend, 'USD')}</td>
              </tr>
            `).join('') : `<tr><td colspan="3" class="empty-state">${t('noData')}</td></tr>`}
          </tbody>
        </table>
      </div>

      <!-- Sales Distribution by City -->
      <div class="card">
        <div class="card-title mb-16" style="font-size: 1.05rem;">Sales by Customer City</div>
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${citySales.length ? citySales.map(c => {
            const pct = Math.round((c.sales / Math.max(revenue, 1)) * 100);
            return `
              <div>
                <div class="flex-between" style="font-size: 0.8rem; margin-bottom: 4px;">
                  <span class="fw-700">${escapeHtml(c.city)}</span>
                  <span class="text-gold fw-700">${fmt(c.sales, 'USD')} (${pct}%)</span>
                </div>
                <div style="width: 100%; height: 6px; background: rgba(255,255,255,0.05); border-radius: 3px; overflow: hidden; border: 1px solid var(--border);">
                  <div style="width: ${pct}%; height: 100%; background: var(--gold); border-radius: 3px;"></div>
                </div>
              </div>
            `;
          }).join('') : `<p class="empty-state">${t('noData')}</p>`}
        </div>
      </div>
    </div>

    <!-- SECTION 4: Expense Categories & Raw Material Consumption -->
    <div class="dash-grid mb-16">
      <!-- Expense Breakdown by Category -->
      <div class="card">
        <div class="card-title mb-16" style="font-size: 1.05rem;">Expense Breakdown by Category</div>
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${expCategoryBreakdown.length ? expCategoryBreakdown.map(e => `
            <div>
              <div class="flex-between" style="font-size: 0.8rem; margin-bottom: 4px;">
                <span class="fw-700">${escapeHtml(e.category)}</span>
                <span class="text-error fw-700">${fmt(e.total, 'USD')} (${e.pct}%)</span>
              </div>
              <div style="width: 100%; height: 6px; background: rgba(255,255,255,0.05); border-radius: 3px; overflow: hidden; border: 1px solid var(--border);">
                <div style="width: ${e.pct}%; height: 100%; background: #f59e0b; border-radius: 3px;"></div>
              </div>
            </div>
          `).join('') : `<p class="empty-state">${t('noData')}</p>`}
        </div>
      </div>

      <!-- Fast-Depleting Ingredients / Raw Material Consumption -->
      <div class="card">
        <div class="card-title mb-16" style="font-size: 1.05rem;">Fast-Depleting Ingredients (Material Usage)</div>
        <table class="data-table">
          <thead>
            <tr><th>Raw Material</th><th class="text-right">Quantity Consumed</th></tr>
          </thead>
          <tbody>
            ${topConsumedMaterials.length ? topConsumedMaterials.map(m => `
              <tr>
                <td class="fw-700">${escapeHtml(m.name)}</td>
                <td class="text-gold fw-700 text-right">${m.consumed.toFixed(1)} ${escapeHtml(m.unit)}</td>
              </tr>
            `).join('') : `<tr><td colspan="2" class="empty-state">${t('noData')}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>

    <!-- SECTION 5: Inventory Valuation & Recent Orders Grid -->
    <div class="dash-grid">
      <!-- Inventory Capital Valuation -->
      <div class="card">
        <div class="card-title mb-16" style="font-size: 1.05rem;">Inventory Stock Valuation</div>
        <div class="form-grid" style="grid-template-columns: 1fr 1fr; gap: 12px; font-size: 0.85rem;">
          <div style="background: rgba(255,255,255,0.03); padding: 14px; border-radius: 8px; border: 1px solid var(--border);">
            <div style="color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase;">RAW MATERIALS ASSET VALUE</div>
            <div class="fw-700 text-gold mt-4" style="font-size: 1.25rem;">${fmt(rawMaterialsValuation, 'USD')}</div>
            <div style="font-size: 0.7rem; color: var(--text-muted); margin-top: 4px;">Unmixed oils & ingredients in storage</div>
          </div>
          <div style="background: rgba(255,255,255,0.03); padding: 14px; border-radius: 8px; border: 1px solid var(--border);">
            <div style="color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase;">FINISHED PRODUCTS VALUE</div>
            <div class="fw-700 mt-4" style="font-size: 1.25rem;">${fmt(finishedGoodsValuation, 'USD')}</div>
            <div style="font-size: 0.7rem; color: var(--text-muted); margin-top: 4px;">Ready-to-sell bottles on shelf</div>
          </div>
        </div>
      </div>

      <!-- Top Sellers Summary Table -->
      <div class="card">
        <div class="card-title mb-16">${t('Top Sellers','dashboard')}</div>
        <table class="data-table"><thead><tr><th>${t('name')}</th><th>${t('qty')}</th><th>${t('total')}</th></tr></thead>
        <tbody>${topSellers.length ? topSellers.map(s => `<tr><td class="fw-700">${escapeHtml(s.name)}${s.isCustom ? ' <span class="badge badge-low" style="padding: 2px 6px; font-size: 0.65rem; margin-left: 6px; vertical-align: middle;">Custom</span>' : ''}</td><td>${s.qty}</td><td class="text-gold">${fmt(s.rev, 'USD')}</td></tr>`).join('') : `<tr><td colspan="3" class="empty-state">${t('noData')}</td></tr>`}</tbody></table>
      </div>

      <!-- Recent Orders Table -->
      <div class="card dash-grid-full">    
        <div class="card-title">${t('Recent Orders','dashboard')}</div>
        <table class="data-table"><thead><tr><th>${t('orderNo','order')}</th><th>${t('customer')}</th><th>${t('total')}</th><th>${t('status')}</th></tr></thead>
        <tbody>${recent.length ? recent.map(o => {
          const cust = APP.customers.find(c => c.id === o.customerId);
          return `<tr><td class="fw-700"><a href="#" onclick="window.viewOrderDetails('${o.id}'); return false;" style="color: var(--gold); text-decoration: underline;">${escapeHtml(o.orderNumber||'-')}</a></td><td>${escapeHtml(cust?.name||'-')}</td><td class="text-gold">${fmt(o.total, 'USD')}</td><td><span class="badge badge-${o.status}">${t(o.status,'order')}</span></td></tr>`;
        }).join('') : `<tr><td colspan="4" class="empty-state">${t('noData')}</td></tr>`}</tbody></table>
      </div>

      <!-- Full P&L Summary Block -->
      <div class="card dash-grid-full">
        <div class="card-title">${t('pnl','dashboard')} Summary</div>
        <div class="totals-block">
          <div class="total-row"><span>${t('revenue','dashboard')}</span><span class="text-gold fw-700">${fmt(revenue, 'USD')}</span></div>
          <div class="total-row"><span>COGS (Direct Costs)</span><span class="text-error">${fmt(totalCogs, 'USD')}</span></div>
          <div class="total-row"><span>Gross Profit</span><span>${fmt(grossProfit, 'USD')}</span></div>
          <div class="total-row"><span>Expenses (Overhead)</span><span class="text-error">${fmt(totalExpenses, 'USD')}</span></div>
          <div class="total-row grand"><span>Net Profit</span><span>${fmt(netProfit, 'USD')}</span></div>
        </div>
      </div>
    </div>`;

  initMonthPicker(pg, async () => {
    await render_dashboard();
  });
};
