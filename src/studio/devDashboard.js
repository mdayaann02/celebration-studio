/**
 * @file src/studio/devDashboard.js
 * @description Private Developer Dashboard to control Razorpay API keys, paywall state,
 * per-template pricing, promo coupons, orders/refunds, published sites, and webhook logs.
 */

import '../style.css';
import './studioRedesign.css';
import './landingGenZ.css';
import './devDashboard.css';
import { buildApiUrl } from '../config/env.js';
import { TEMPLATES } from '../models/templateRegistry.js';
import { setEditorModeFlag } from '../state/studioStore.js';
import {
  getAdminSessionToken,
  setAdminSessionToken,
  adminLogin,
  fetchAdminDashboard,
  probeAdminGateways,
  updateAdminConfig,
  upsertAdminCoupon,
  deleteAdminCoupon,
  syncAdminPayment,
  captureAdminPayment,
  refundAdminPayment,
  overrideAdminOrder,
  toggleAdminSiteAccess,
  deleteAdminSite,
  deleteAdminMedia
} from '../services/paymentService.js';
import { renderStudioIcons } from './icons.js';

const GATEWAY_ACCENT = {
  upi_gateway: '#d9ff4a',
  razorpay: '#38bdf8',
  sandbox: '#fbbf24'
};

function modeDisplayLabel(mode) {
  if (mode === 'upi_gateway') return 'UPI Gateway (Self-Hosted)';
  if (mode === 'razorpay') return 'Razorpay Official';
  return 'Sandbox Demo';
}

function nextGatewayMode(mode) {
  if (mode === 'upi_gateway') return 'razorpay';
  if (mode === 'razorpay') return 'sandbox';
  return 'upi_gateway';
}

function probeStatusBadge(probe) {
  if (!probe) return '<span class="cs-badge is-amber">Not Probed</span>';
  if (probe.status === 'healthy') {
    const ms = Number.isFinite(probe.latencyMs) ? ` · ${probe.latencyMs}ms` : '';
    return `<span class="cs-badge is-green">Healthy${ms}</span>`;
  }
  if (probe.status === 'unconfigured') return '<span class="cs-badge is-amber">Unconfigured</span>';
  if (probe.status === 'auth_error' || probe.status === 'unreachable') {
    return `<span class="cs-badge is-red">${esc(probe.status.replace('_', ' '))}</span>`;
  }
  return `<span class="cs-badge is-amber">${esc(probe.status)}</span>`;
}

function renderGatewayAnalyticsPanel(analytics, config, probeResult, probeLoading, chartMetric) {
  const safeAnalytics = analytics || {};
  const gateways = safeAnalytics.gateways || [];
  const dailySeries = safeAnalytics.dailySeries || [];
  const statusBreakdown = safeAnalytics.statusBreakdown || {};
  const topTemplates = safeAnalytics.topTemplates || [];
  const reliability = safeAnalytics.reliability || {};
  const funnel = safeAnalytics.funnel || {};
  const summary = safeAnalytics.summary || {};
  const templateNames = new Map(uniqueTemplates().map((t) => [t.id, t]));

  const maxChartVal = Math.max(
    1,
    ...dailySeries.map((d) => (chartMetric === 'orders' ? Number(d.totalOrders || 0) : Number(d.revenueInr || 0)))
  );

  const totalOutcomeCount = Math.max(
    1,
    Object.values(statusBreakdown).reduce((acc, n) => acc + Number(n || 0), 0)
  );
  const outcomeRows = [
    { key: 'captured', label: 'Captured / Paid', color: '#4ade80', val: Number(statusBreakdown.captured || 0) },
    { key: 'created', label: 'Pending / Created', color: '#fbbf24', val: Number(statusBreakdown.created || 0) + Number(statusBreakdown.authorized || 0) },
    { key: 'failed', label: 'Failed / Expired', color: '#fb7185', val: Number(statusBreakdown.failed || 0) },
    { key: 'refunded', label: 'Refunded / Partial', color: '#a78bfa', val: Number(statusBreakdown.refunded || 0) + Number(statusBreakdown.partial_refund || 0) },
    { key: 'revoked', label: 'Revoked', color: '#94a3b8', val: Number(statusBreakdown.revoked || 0) }
  ];

  const previewCnt = Number(funnel.template_preview || 0);
  const checkoutCnt = Number(funnel.checkout_open || 0);
  const successCnt = Number(funnel.payment_success || 0);
  const checkoutRate = previewCnt > 0 ? `${Math.round((checkoutCnt / previewCnt) * 100)}%` : '—';
  const payRate = checkoutCnt > 0 ? `${Math.round((successCnt / checkoutCnt) * 100)}%` : '—';

  return `
    <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; margin-bottom:18px;">
      <div>
        <h3 style="margin:0; font-size:17px;">Payment Gateways Analytics</h3>
        <div style="font-size:12px; color:rgba(246,241,230,0.62); margin-top:3px;">
          Multi-gateway conversion, revenue share, 14-day trend, and live upstream probe diagnostics.
          ${probeResult?.checkedAt ? `<span style="color:#d9ff4a;"> · Probed ${new Date(probeResult.checkedAt).toLocaleTimeString()}</span>` : ''}
        </div>
      </div>
      <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
        <button type="button" class="cs-btn-lime-pop cs-btn-sm" id="btnProbeGateways" ${probeLoading ? 'disabled' : ''}>
          <i data-lucide="activity"></i>
          <span>${probeLoading ? 'Probing Gateways...' : (probeResult ? 'Re-check Live Health' : 'Run Live Probe')}</span>
        </button>
      </div>
    </div>

    <!-- Per-Gateway Comparison Cards -->
    <div class="cs-dev-gw-grid">
      ${gateways.map((gw) => {
        const accent = GATEWAY_ACCENT[gw.id] || '#d9ff4a';
        const probe = probeResult?.gateways?.[gw.id] || null;
        return `
          <div class="cs-dev-gw-card ${gw.isActive ? 'is-active-gw' : ''}">
            <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:8px;">
              <div style="display:flex; align-items:center; gap:8px;">
                <span style="width:10px; height:10px; border-radius:999px; background:${accent}; display:inline-block; flex-shrink:0;"></span>
                <div>
                  <div style="font-weight:800; font-size:14.5px; color:#fff;">${esc(gw.label)}</div>
                  <div style="font-size:11px; color:rgba(246,241,230,0.52);">
                    Live: ${gw.liveOrders} · Test/Sbx: ${gw.sandboxOrders}
                  </div>
                </div>
              </div>
              <div style="display:flex; gap:5px; flex-wrap:wrap; justify-content:flex-end;">
                ${gw.isActive ? '<span class="cs-badge is-lime">Active</span>' : '<span class="cs-badge" style="background:rgba(255,255,255,0.08); color:rgba(246,241,230,0.65);">Standby</span>'}
                ${probeStatusBadge(probe)}
              </div>
            </div>

            <div class="cs-dev-gw-metrics">
              <div class="cs-dev-gw-stat">
                <div class="cs-dev-gw-stat-k">Net Revenue</div>
                <div class="cs-dev-gw-stat-v" style="color:${accent};">₹${gw.netRevenueInr}</div>
              </div>
              <div class="cs-dev-gw-stat">
                <div class="cs-dev-gw-stat-k">Revenue Share</div>
                <div class="cs-dev-gw-stat-v">${gw.revenueSharePercent}%</div>
              </div>
              <div class="cs-dev-gw-stat">
                <div class="cs-dev-gw-stat-k">Captured / Orders</div>
                <div class="cs-dev-gw-stat-v">${gw.capturedOrders} <span style="font-size:12px; color:rgba(246,241,230,0.5);">/ ${gw.totalOrders}</span></div>
              </div>
              <div class="cs-dev-gw-stat">
                <div class="cs-dev-gw-stat-k">Avg Order Value</div>
                <div class="cs-dev-gw-stat-v">₹${gw.avgOrderValueInr}</div>
              </div>
            </div>

            <div>
              <div style="display:flex; justify-content:space-between; font-size:11.5px; margin-bottom:5px; color:rgba(246,241,230,0.72);">
                <span>Success Rate</span>
                <strong>${gw.conversionRate}% · Failed ${gw.failedOrders} · Refunded ₹${gw.refundedInr}</strong>
              </div>
              <div class="cs-dev-bar-track">
                <div class="cs-dev-bar-fill" style="width:${Math.min(100, gw.conversionRate)}%; background:${accent};"></div>
              </div>
            </div>

            <div style="font-size:11.5px; color:${probe?.status === 'auth_error' || probe?.status === 'unreachable' ? '#fb7185' : 'rgba(246,241,230,0.58)'}; line-height:1.45;">
              ${probe
                ? `${esc(probe.message)}${probe.keyMode ? ` (${esc(probe.keyMode)} mode)` : ''}`
                : (gw.lastCapturedAt
                    ? `Last captured: ${new Date(gw.lastCapturedAt).toLocaleString()}`
                    : (gw.configured ? 'Configured · Click Run Live Probe to verify upstream API latency' : 'Not configured in Gateway Settings'))}
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <!-- 14-Day Stacked Gateway Trend Chart -->
    <div class="cs-dev-chart-box">
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; margin-bottom:6px;">
        <div>
          <div style="font-weight:800; font-size:14.5px;">14-Day Gateway Trend</div>
          <div style="font-size:11.5px; color:rgba(246,241,230,0.55); margin-top:2px;">
            <span style="display:inline-flex; align-items:center; gap:5px; margin-right:12px;"><span style="width:9px; height:9px; border-radius:2px; background:#d9ff4a; display:inline-block;"></span>UPI Gateway</span>
            <span style="display:inline-flex; align-items:center; gap:5px; margin-right:12px;"><span style="width:9px; height:9px; border-radius:2px; background:#38bdf8; display:inline-block;"></span>Razorpay</span>
            <span style="display:inline-flex; align-items:center; gap:5px;"><span style="width:9px; height:9px; border-radius:2px; background:#fbbf24; display:inline-block;"></span>Sandbox</span>
          </div>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="cs-dev-mini-btn" data-chart-metric="revenue" style="${chartMetric === 'revenue' ? 'background:#d9ff4a; color:#0e0e0c; border-color:#d9ff4a;' : ''}">Revenue (₹)</button>
          <button type="button" class="cs-dev-mini-btn" data-chart-metric="orders" style="${chartMetric === 'orders' ? 'background:#d9ff4a; color:#0e0e0c; border-color:#d9ff4a;' : ''}">Orders</button>
        </div>
      </div>

      <div class="cs-dev-chart-cols">
        ${dailySeries.map((day) => {
          const totalVal = chartMetric === 'orders' ? Number(day.totalOrders || 0) : Number(day.revenueInr || 0);
          const upiVal = chartMetric === 'orders' ? Number(day.byGateway?.upi_gateway?.orders || 0) : Number(day.byGateway?.upi_gateway?.revenueInr || 0);
          const rzpVal = chartMetric === 'orders' ? Number(day.byGateway?.razorpay?.orders || 0) : Number(day.byGateway?.razorpay?.revenueInr || 0);
          const sbxVal = chartMetric === 'orders' ? Number(day.byGateway?.sandbox?.orders || 0) : Number(day.byGateway?.sandbox?.revenueInr || 0);
          const barPx = totalVal > 0 ? Math.max(8, Math.round((totalVal / maxChartVal) * 112)) : 4;
          const upiPct = totalVal > 0 ? (upiVal / totalVal) * 100 : 0;
          const rzpPct = totalVal > 0 ? (rzpVal / totalVal) * 100 : 0;
          const sbxPct = totalVal > 0 ? (sbxVal / totalVal) * 100 : 0;
          const prefix = chartMetric === 'orders' ? '' : '₹';
          const tooltip = `${day.label}: ${prefix}${totalVal} total (${day.capturedOrders} captured) — UPI: ${prefix}${upiVal}, Razorpay: ${prefix}${rzpVal}, Sandbox: ${prefix}${sbxVal}`;

          return `
            <div class="cs-dev-chart-col" title="${esc(tooltip)}">
              <div class="cs-dev-chart-val">${totalVal > 0 ? `${prefix}${totalVal}` : ''}</div>
              <div class="cs-dev-chart-stack" style="height:${barPx}px;">
                ${upiVal > 0 ? `<div style="height:${upiPct}%; background:#d9ff4a;"></div>` : ''}
                ${rzpVal > 0 ? `<div style="height:${rzpPct}%; background:#38bdf8;"></div>` : ''}
                ${sbxVal > 0 ? `<div style="height:${sbxPct}%; background:#fbbf24;"></div>` : ''}
              </div>
              <div class="cs-dev-chart-day">${esc(day.label)}</div>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <!-- Funnel, Outcome & Reliability Grid -->
    <div class="cs-dev-grid-2" style="margin-bottom:18px;">
      <div class="cs-dev-subcard">
        <div style="font-weight:800; font-size:14.5px; margin-bottom:12px;">Order Outcomes &amp; Server Funnel</div>
        <div class="cs-dev-grid-3" style="margin-bottom:16px;">
          <div class="cs-dev-gw-stat">
            <div class="cs-dev-gw-stat-k">Previews (Live)</div>
            <div class="cs-dev-gw-stat-v">${previewCnt}</div>
          </div>
          <div class="cs-dev-gw-stat">
            <div class="cs-dev-gw-stat-k">Checkout Open</div>
            <div class="cs-dev-gw-stat-v">${checkoutCnt} <span style="font-size:11px; color:#d9ff4a;">${checkoutRate}</span></div>
          </div>
          <div class="cs-dev-gw-stat">
            <div class="cs-dev-gw-stat-k">Paid Events</div>
            <div class="cs-dev-gw-stat-v">${successCnt} <span style="font-size:11px; color:#4ade80;">${payRate}</span></div>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:10px;">
          ${outcomeRows.map((row) => {
            const pct = Math.round((row.val / totalOutcomeCount) * 100);
            return `
              <div>
                <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px;">
                  <span style="color:rgba(246,241,230,0.82);">${esc(row.label)}</span>
                  <strong>${row.val} (${pct}%)</strong>
                </div>
                <div class="cs-dev-bar-track">
                  <div class="cs-dev-bar-fill" style="width:${pct}%; background:${row.color};"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="cs-dev-subcard">
        <div style="font-weight:800; font-size:14.5px; margin-bottom:12px;">Promos, Bundles &amp; Gateway Reliability</div>
        <div class="cs-dev-grid-3" style="margin-bottom:14px;">
          <div class="cs-dev-gw-stat">
            <div class="cs-dev-gw-stat-k">Coupon Orders</div>
            <div class="cs-dev-gw-stat-v">${summary.couponOrdersCount || 0}</div>
          </div>
          <div class="cs-dev-gw-stat">
            <div class="cs-dev-gw-stat-k">Discounts Given</div>
            <div class="cs-dev-gw-stat-v">₹${summary.totalDiscountInr || 0}</div>
          </div>
          <div class="cs-dev-gw-stat">
            <div class="cs-dev-gw-stat-k">2+ Cart Bundles</div>
            <div class="cs-dev-gw-stat-v">${summary.bundleOrdersCount || 0}</div>
          </div>
          <div class="cs-dev-gw-stat">
            <div class="cs-dev-gw-stat-k">Webhooks OK</div>
            <div class="cs-dev-gw-stat-v" style="color:#4ade80;">${reliability.webhookReceived || 0}</div>
          </div>
          <div class="cs-dev-gw-stat">
            <div class="cs-dev-gw-stat-k">Webhook Rejected</div>
            <div class="cs-dev-gw-stat-v" style="color:${reliability.webhookRejected ? '#fb7185' : '#fff'};">${reliability.webhookRejected || 0}</div>
          </div>
          <div class="cs-dev-gw-stat">
            <div class="cs-dev-gw-stat-k">24h Errors</div>
            <div class="cs-dev-gw-stat-v" style="color:${reliability.last24hErrors ? '#fbbf24' : '#4ade80'};">${reliability.last24hErrors || 0}</div>
          </div>
        </div>

        <div style="font-size:11.5px; font-weight:800; text-transform:uppercase; letter-spacing:0.05em; color:rgba(246,241,230,0.52); margin-bottom:8px;">
          Recent Gateway Errors
        </div>
        ${(reliability.recentErrors || []).length === 0 ? `
          <div style="padding:14px; border-radius:12px; background:rgba(34,197,94,0.08); border:1px solid rgba(34,197,94,0.22); color:#4ade80; font-size:12.5px;">
            Zero gateway or webhook errors recorded.
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:6px; max-height:168px; overflow-y:auto;">
            ${reliability.recentErrors.map((err) => `
              <div style="padding:8px 10px; border-radius:10px; background:rgba(244,63,94,0.08); border:1px solid rgba(244,63,94,0.22); font-size:11.5px;">
                <div style="display:flex; justify-content:space-between; gap:8px; color:#fb7185; font-weight:700;">
                  <span>${esc(err.type)}</span>
                  <span style="color:rgba(246,241,230,0.5); font-weight:500;">${new Date(err.at).toLocaleString()}</span>
                </div>
                <div style="color:rgba(246,241,230,0.82); margin-top:2px;">${esc(err.message)}</div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    </div>

    <!-- Top Templates Table -->
    <div class="cs-dev-subcard">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <div style="font-weight:800; font-size:14.5px;">Top Templates by Revenue</div>
        <span style="font-size:11.5px; color:rgba(246,241,230,0.55);">Active mode: ${esc(modeDisplayLabel(config.mode))}</span>
      </div>
      <div class="cs-dev-table-wrap">
        <table class="cs-dev-table">
          <thead>
            <tr>
              <th>Template</th>
              <th>Orders</th>
              <th>Captured</th>
              <th>Revenue</th>
              <th>Share</th>
            </tr>
          </thead>
          <tbody>
            ${topTemplates.length === 0 ? `
              <tr><td colspan="5" style="text-align:center; color:rgba(246,241,230,0.55); padding:22px;">No captured template orders recorded yet.</td></tr>
            ` : topTemplates.map((row) => {
              const meta = templateNames.get(row.templateId);
              return `
                <tr>
                  <td>
                    <strong>${esc(meta?.icon || '✦')} ${esc(meta?.name || row.templateId)}</strong>
                    <div style="font-family:monospace; font-size:11px; color:rgba(246,241,230,0.5);">${esc(row.templateId)}</div>
                  </td>
                  <td>${row.orders}</td>
                  <td>${row.captured}</td>
                  <td><strong style="color:#d9ff4a;">₹${row.revenueInr}</strong></td>
                  <td style="min-width:140px;">
                    <div style="display:flex; align-items:center; gap:8px;">
                      <div class="cs-dev-bar-track" style="flex:1;">
                        <div class="cs-dev-bar-fill" style="width:${Math.min(100, row.sharePercent)}%; background:#d9ff4a;"></div>
                      </div>
                      <span style="font-size:11.5px; width:40px; text-align:right;">${row.sharePercent}%</span>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

const esc = (v) => String(v ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

function uniqueTemplates() {
  return Array.from(new Map(Object.values(TEMPLATES).map((t) => [t.id, t])).values());
}

function statusBadgeClass(status) {
  if (status === 'captured' || status === 'paid') return 'is-green';
  if (status === 'created' || status === 'authorized' || status === 'partial_refund') return 'is-amber';
  if (status === 'failed' || status === 'refunded' || status === 'revoked') return 'is-red';
  return 'is-lime';
}

export function renderDevDashboard(root) {
  setEditorModeFlag(true);

  if (!getAdminSessionToken()) {
    renderLoginScreen(root);
    return;
  }

  let activeTab = 'orders';
  let orderSearch = '';
  let orderFilter = 'all';
  let chartMetric = 'revenue';
  let probeResult = null;
  let probeLoading = false;
  let state = null;
  let toastText = '';
  let toastIsError = false;

  function showToast(msg, isError = false) {
    toastText = msg;
    toastIsError = isError;
    const el = root.querySelector('#devToastBanner');
    if (el) {
      el.textContent = msg;
      el.style.display = msg ? 'block' : 'none';
      el.style.color = isError ? '#fb7185' : '#d9ff4a';
      el.style.borderColor = isError ? 'rgba(251,113,133,0.4)' : 'rgba(217,255,74,0.4)';
    }
  }

  async function loadAndRender() {
    root.innerHTML = `
      <div class="cs-dev-shell" style="display:grid; place-items:center; min-height:100vh;">
        <div style="text-align:center;">
          <img src="/images/brand/logo-wordmark.png" alt="Celebration Studio" style="height:42px; margin-bottom:14px;" />
          <p style="color:rgba(246,241,230,0.65); font-size:13px;">Loading Developer Payment Console...</p>
        </div>
      </div>
    `;
    try {
      state = await fetchAdminDashboard();
      paintDashboard();
    } catch (err) {
      if (err.status === 401) {
        renderLoginScreen(root, 'Session expired. Please sign in again.');
        return;
      }
      root.innerHTML = `
        <div class="cs-dev-login-wrap">
          <div class="cs-dev-login-card">
            <h2 style="margin:0 0 8px;">Backend Unreachable</h2>
            <p style="color:rgba(246,241,230,0.7); font-size:13px; margin:0 0 18px;">${esc(err.message)}</p>
            <button type="button" class="cs-btn-lime-pop" id="btnRetryDev">Retry</button>
          </div>
        </div>
      `;
      root.querySelector('#btnRetryDev')?.addEventListener('click', loadAndRender);
    }
  }

  async function runGatewayProbe() {
    if (probeLoading) return;
    probeLoading = true;
    if (activeTab === 'analytics') paintDashboard();
    try {
      probeResult = await probeAdminGateways();
    } catch (err) {
      showToast(err.message || 'Gateway health probe failed', true);
    } finally {
      probeLoading = false;
      paintDashboard();
    }
  }

  function paintDashboard() {
    if (!state) return;
    const { stats, analytics, config, coupons, orders, sites, logs } = state;
    const templates = uniqueTemplates();

    const filteredOrders = (orders || []).filter((o) => {
      if (orderFilter !== 'all' && o.status !== orderFilter) return false;
      if (!orderSearch) return true;
      const hay = `${o.orderId} ${o.paymentId || ''} ${o.recipientName || ''} ${o.templateId} ${o.slug || ''} ${o.couponCode || ''}`.toLowerCase();
      return hay.includes(orderSearch.toLowerCase());
    });

    root.innerHTML = `
      <div class="cs-dev-shell">
        <header class="cs-dev-topbar">
          <div class="cs-dev-topbar-inner">
            <div style="display:flex; align-items:center; gap:12px;">
              <img src="/images/brand/logo-wordmark.png" alt="Celebration Studio" style="height:28px; width:auto;" />
              <span class="cs-badge is-lime">Developer Control</span>
            </div>

            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <a href="/" class="cs-dev-mini-btn" style="text-decoration:none;">← Public Site</a>
              <button type="button" class="cs-dev-mini-btn" id="btnDevRefresh">
                <i data-lucide="refresh-cw" style="width:12px; height:12px;"></i> Refresh
              </button>
              <button type="button" class="cs-dev-mini-btn is-danger" id="btnDevLogout">
                <i data-lucide="log-out" style="width:12px; height:12px;"></i> Lock Console
              </button>
            </div>
          </div>
        </header>

        <div class="cs-dev-container">
          <div id="devToastBanner" style="display:${toastText ? 'block' : 'none'}; margin-bottom:16px; padding:12px 16px; border-radius:14px; border:1px solid ${toastIsError ? 'rgba(251,113,133,0.4)' : 'rgba(217,255,74,0.4)'}; background:#141411; color:${toastIsError ? '#fb7185' : '#d9ff4a'}; font-size:13px; font-weight:700;">
            ${esc(toastText)}
          </div>

          <!-- Quick Master Switches -->
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:14px; padding:18px 20px; border-radius:20px; border:1px solid rgba(255,255,255,0.1); background:#141411; margin-bottom:20px;">
            <div>
              <div style="font-size:12px; font-weight:800; letter-spacing:0.06em; text-transform:uppercase; color:rgba(246,241,230,0.56);">
                Gateway Status: <span style="color:#d9ff4a;">${esc(stats.effectiveMode.toUpperCase())}</span>
              </div>
              <div style="font-size:13.5px; color:rgba(246,241,230,0.8); margin-top:4px;">
                ${config.paywallEnabled
                  ? `Checkout is <strong>ACTIVE</strong> — default ₹${config.defaultPriceInr} (${esc(config.currency)})`
                  : 'Paywall is <strong>OFF</strong> — all themes publish free immediately.'}
              </div>
            </div>

            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <button type="button" class="cs-btn-lime-pop cs-btn-sm" id="btnTogglePaywall">
                <i data-lucide="${config.paywallEnabled ? 'lock' : 'unlock'}"></i>
                <span>${config.paywallEnabled ? 'Paywall: ON (Click to make Free)' : 'Paywall: OFF (Click to Enable)'}</span>
              </button>
              <button type="button" class="cs-btn-dark-outline" style="min-height:38px; padding:8px 16px; font-size:12.5px;" id="btnToggleMode">
                <i data-lucide="credit-card"></i>
                <span>Mode: ${esc(modeDisplayLabel(config.mode))}</span>
              </button>
            </div>
          </div>

          <!-- KPI Cards -->
          <div class="cs-dev-kpi-grid">
            <div class="cs-dev-kpi">
              <div class="cs-dev-kpi-label">Net Revenue</div>
              <div class="cs-dev-kpi-value is-lime">₹${stats.netRevenueInr}</div>
            </div>
            <div class="cs-dev-kpi">
              <div class="cs-dev-kpi-label">Gross Revenue</div>
              <div class="cs-dev-kpi-value">₹${stats.grossRevenueInr}</div>
            </div>
            <div class="cs-dev-kpi">
              <div class="cs-dev-kpi-label">Captured Payments</div>
              <div class="cs-dev-kpi-value">${stats.capturedCount} <span style="font-size:13px; color:rgba(246,241,230,0.5);">/ ${stats.totalOrders}</span></div>
            </div>
            <div class="cs-dev-kpi">
              <div class="cs-dev-kpi-label">Refunded Total</div>
              <div class="cs-dev-kpi-value">₹${stats.refundedInr}</div>
            </div>
            <div class="cs-dev-kpi">
              <div class="cs-dev-kpi-label">Conversion / AOV</div>
              <div class="cs-dev-kpi-value">${analytics?.summary?.overallConversionRate ?? 0}% <span style="font-size:13px; color:rgba(246,241,230,0.5);">· ₹${analytics?.summary?.avgOrderValueInr ?? 0}</span></div>
            </div>
            <div class="cs-dev-kpi">
              <div class="cs-dev-kpi-label">Published Sites</div>
              <div class="cs-dev-kpi-value">${stats.totalSites}</div>
            </div>
            <div class="cs-dev-kpi">
              <div class="cs-dev-kpi-label">Studio Plus Passes</div>
              <div class="cs-dev-kpi-value" style="color:#ffd37d;">${stats.plusActiveCount ?? 0} <span style="font-size:13px; color:rgba(246,241,230,0.5);">· ₹${stats.plusRevenueInr ?? 0}</span></div>
            </div>
          </div>

          <!-- Navigation Tabs -->
          <div class="cs-dev-tabs" role="tablist">
            <button type="button" class="cs-dev-tab ${activeTab === 'orders' ? 'is-active' : ''}" data-dev-tab="orders">
              <i data-lucide="receipt" style="width:15px; height:15px;"></i> Payments (${orders.length})
            </button>
            <button type="button" class="cs-dev-tab ${activeTab === 'analytics' ? 'is-active' : ''}" data-dev-tab="analytics">
              <i data-lucide="bar-chart-3" style="width:15px; height:15px;"></i> Gateway Analytics
            </button>
            <button type="button" class="cs-dev-tab ${activeTab === 'config' ? 'is-active' : ''}" data-dev-tab="config">
              <i data-lucide="settings" style="width:15px; height:15px;"></i> Gateways &amp; Pricing
            </button>
            <button type="button" class="cs-dev-tab ${activeTab === 'coupons' ? 'is-active' : ''}" data-dev-tab="coupons">
              <i data-lucide="ticket" style="width:15px; height:15px;"></i> Coupons (${coupons.length})
            </button>
            <button type="button" class="cs-dev-tab ${activeTab === 'sites' ? 'is-active' : ''}" data-dev-tab="sites">
              <i data-lucide="globe" style="width:15px; height:15px;"></i> Published Sites (${sites.length})
            </button>
            <button type="button" class="cs-dev-tab ${activeTab === 'media' ? 'is-active' : ''}" data-dev-tab="media">
              <i data-lucide="image" style="width:15px; height:15px;"></i> User Media Vault (${(state.userMedia || []).length})
            </button>
            <button type="button" class="cs-dev-tab ${activeTab === 'logs' ? 'is-active' : ''}" data-dev-tab="logs">
              <i data-lucide="activity" style="width:15px; height:15px;"></i> Webhook &amp; Audit Logs
            </button>
          </div>

          <div class="cs-dev-panel" id="devPanelMount"></div>
        </div>
      </div>
    `;

    const panel = root.querySelector('#devPanelMount');

    if (activeTab === 'orders') {
      panel.innerHTML = `
        <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:space-between; align-items:center; margin-bottom:16px;">
          <input type="text" id="inpOrderSearch" class="cs-pay-input" style="max-width:340px;" placeholder="Search order ID, payment ID, recipient, slug..." value="${esc(orderSearch)}" />
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${['all', 'captured', 'created', 'failed', 'refunded', 'revoked'].map((st) => `
              <button type="button" class="cs-dev-mini-btn ${orderFilter === st ? 'is-active' : ''}" data-order-filter="${st}" style="${orderFilter === st ? 'background:#d9ff4a; color:#0e0e0c; border-color:#d9ff4a;' : ''}">
                ${st.toUpperCase()}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="cs-dev-table-wrap">
          <table class="cs-dev-table">
            <thead>
              <tr>
                <th>Order / Payment</th>
                <th>Theme &amp; Recipient</th>
                <th>Amount</th>
                <th>Mode</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filteredOrders.length === 0 ? `
                <tr><td colspan="6" style="text-align:center; color:rgba(246,241,230,0.55); padding:28px;">No matching payment orders yet.</td></tr>
              ` : filteredOrders.map((o) => `
                <tr>
                  <td>
                    <div style="font-weight:700; font-family:monospace; font-size:12px;">${esc(o.orderId)}</div>
                    <div style="font-size:11px; color:rgba(246,241,230,0.55); font-family:monospace;">${esc(o.paymentId || '—')}</div>
                    <div style="font-size:11px; color:rgba(246,241,230,0.45);">${new Date(o.createdAt).toLocaleString()}</div>
                  </td>
                  <td>
                    <div style="font-weight:700;">${esc(o.templateId)}</div>
                    <div style="font-size:12px; color:rgba(246,241,230,0.65);">For: ${esc(o.recipientName || '—')}</div>
                    ${o.slug ? `<a href="/s/${esc(o.slug)}" target="_blank" rel="noopener noreferrer" style="font-size:11px; color:#d9ff4a;">/s/${esc(o.slug)} ↗</a>` : ''}
                  </td>
                  <td>
                    <strong>₹${o.amountInr}</strong>
                    ${o.couponCode ? `<div style="font-size:11px; color:#4ade80;">${esc(o.couponCode)} (-₹${o.discountInr || 0})</div>` : ''}
                    ${o.refundedPaise > 0 ? `<div style="font-size:11px; color:#fb7185;">Refunded ₹${Math.round(o.refundedPaise / 100)}</div>` : ''}
                  </td>
                  <td><span class="cs-badge is-lime">${esc(o.mode)}</span></td>
                  <td><span class="cs-badge ${statusBadgeClass(o.status)}">${esc(o.status)}</span></td>
                  <td>
                    <div style="display:flex; gap:6px; flex-wrap:wrap;">
                      ${o.mode?.startsWith('razorpay') || (o.mode?.startsWith('upi_gateway') && o.status !== 'captured') ? `<button type="button" class="cs-dev-mini-btn" data-pay-act="sync" data-oid="${esc(o.orderId)}">Sync</button>` : ''}
                      ${o.status === 'authorized' || (o.mode === 'sandbox' && o.status === 'created') ? `<button type="button" class="cs-dev-mini-btn" data-pay-act="capture" data-oid="${esc(o.orderId)}">Capture</button>` : ''}
                      ${(o.status === 'captured' || o.status === 'partial_refund') && o.amountPaise > o.refundedPaise ? `<button type="button" class="cs-dev-mini-btn is-danger" data-pay-act="refund" data-oid="${esc(o.orderId)}" data-max="${Math.round((o.amountPaise - o.refundedPaise) / 100)}">Refund</button>` : ''}
                      ${o.status !== 'captured' ? `<button type="button" class="cs-dev-mini-btn" data-pay-act="mark_paid" data-oid="${esc(o.orderId)}">Mark Paid</button>` : ''}
                      ${o.status !== 'revoked' ? `<button type="button" class="cs-dev-mini-btn is-danger" data-pay-act="revoke" data-oid="${esc(o.orderId)}">Revoke</button>` : ''}
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

      panel.querySelector('#inpOrderSearch')?.addEventListener('input', (e) => {
        orderSearch = e.target.value;
        paintDashboard();
        const nextInp = root.querySelector('#inpOrderSearch');
        if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(orderSearch.length, orderSearch.length); }
      });

      panel.querySelectorAll('[data-order-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          orderFilter = btn.getAttribute('data-order-filter');
          paintDashboard();
        });
      });

      panel.querySelectorAll('[data-pay-act]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const act = btn.getAttribute('data-pay-act');
          const oid = btn.getAttribute('data-oid');
          try {
            if (act === 'sync') {
              await syncAdminPayment(oid);
              showToast(`Synced ${oid} with Razorpay.`);
            } else if (act === 'capture') {
              await captureAdminPayment(oid);
              showToast(`Captured ${oid}.`);
            } else if (act === 'refund') {
              const max = btn.getAttribute('data-max');
              if (btn.dataset.armed !== '1') {
                btn.dataset.armed = '1';
                btn.textContent = `Confirm Refund ₹${max}?`;
                setTimeout(() => { if (document.contains(btn)) { btn.dataset.armed = '0'; btn.textContent = 'Refund'; } }, 4000);
                return;
              }
              await refundAdminPayment(oid, Number(max), 'Developer dashboard refund');
              showToast(`Refund ₹${max} processed for ${oid}.`);
            } else if (act === 'mark_paid' || act === 'revoke') {
              await overrideAdminOrder(oid, act);
              showToast(`Updated ${oid} -> ${act}.`);
            }
            state = await fetchAdminDashboard();
            paintDashboard();
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });
    } else if (activeTab === 'analytics') {
      panel.innerHTML = renderGatewayAnalyticsPanel(analytics, config, probeResult, probeLoading, chartMetric);

      panel.querySelector('#btnProbeGateways')?.addEventListener('click', runGatewayProbe);
      panel.querySelectorAll('[data-chart-metric]').forEach((btn) => {
        btn.addEventListener('click', () => {
          chartMetric = btn.getAttribute('data-chart-metric') || 'revenue';
          paintDashboard();
        });
      });
    } else if (activeTab === 'config') {
      panel.innerHTML = `
        <form id="devConfigForm">
          <div class="cs-dev-grid-2">
            <div>
              <h3 style="margin:0 0 14px; font-size:16px;">Razorpay API Credentials (Encrypted / Hidden)</h3>
              <div class="cs-pay-field">
                <label>Razorpay Key ID ${config.razorpay?.hasKeyId ? '<span class="cs-badge is-green" style="margin-left:6px;">Saved · Hidden</span>' : '<span class="cs-badge is-amber" style="margin-left:6px;">Not Set</span>'}</label>
                <input type="password" id="cfgKeyId" class="cs-pay-input" value="" placeholder="${config.razorpay?.hasKeyId ? 'Hidden — paste new Key ID only to replace' : 'Paste rzp_live_... or rzp_test_...'}" autocomplete="new-password" />
              </div>
              <div class="cs-pay-field">
                <label>Razorpay Key Secret ${config.razorpay?.hasKeySecret ? '<span class="cs-badge is-green" style="margin-left:6px;">Saved · Hidden</span>' : '<span class="cs-badge is-amber" style="margin-left:6px;">Not Set</span>'}</label>
                <input type="password" id="cfgKeySecret" class="cs-pay-input" value="" placeholder="${config.razorpay?.hasKeySecret ? 'Hidden — paste new Key Secret only to replace' : 'Paste Razorpay Key Secret'}" autocomplete="new-password" />
              </div>
              <div class="cs-pay-field">
                <label>Razorpay Webhook Secret ${config.razorpay?.hasWebhookSecret ? '<span class="cs-badge is-green" style="margin-left:6px;">Saved · Hidden</span>' : '<span class="cs-badge is-amber" style="margin-left:6px;">Optional</span>'}</label>
                <input type="password" id="cfgWebhookSecret" class="cs-pay-input" value="" placeholder="${config.razorpay?.hasWebhookSecret ? 'Hidden — paste new Webhook Secret only to replace' : 'Optional webhook secret'}" autocomplete="new-password" />
              </div>

              <h3 style="margin:20px 0 12px; font-size:16px;">UPI Gateway Credentials (Self-Hosted Free)</h3>
              <div class="cs-pay-field">
                <label>UPI Gateway API URL</label>
                <input type="text" id="cfgUpiBaseUrl" class="cs-pay-input" value="${esc(config.upiGateway?.baseUrl || 'https://upi.155.248.255.29.sslip.io/api/v1')}" placeholder="https://upi.155.248.255.29.sslip.io/api/v1" />
              </div>
              <div class="cs-pay-field">
                <label>UPI Gateway API Key ${config.upiGateway?.hasApiKey ? '<span class="cs-badge is-green" style="margin-left:6px;">Saved · Hidden</span>' : '<span class="cs-badge is-amber" style="margin-left:6px;">Not Set</span>'}</label>
                <input type="password" id="cfgUpiApiKey" class="cs-pay-input" value="" placeholder="${config.upiGateway?.hasApiKey ? 'Hidden — paste new key only to replace' : 'Paste key_...'}" autocomplete="new-password" />
              </div>
              <div class="cs-pay-field">
                <label>UPI Gateway API Secret ${config.upiGateway?.hasApiSecret ? '<span class="cs-badge is-green" style="margin-left:6px;">Saved · Hidden</span>' : '<span class="cs-badge is-amber" style="margin-left:6px;">Not Set</span>'}</label>
                <input type="password" id="cfgUpiApiSecret" class="cs-pay-input" value="" placeholder="${config.upiGateway?.hasApiSecret ? 'Hidden — paste new secret only to replace' : 'Paste sec_...'}" autocomplete="new-password" />
              </div>
              <div class="cs-pay-field">
                <label>UPI Gateway Webhook Secret ${config.upiGateway?.hasWebhookSecret ? '<span class="cs-badge is-green" style="margin-left:6px;">Saved · Hidden</span>' : '<span class="cs-badge is-amber" style="margin-left:6px;">Optional</span>'}</label>
                <input type="password" id="cfgUpiWebhookSecret" class="cs-pay-input" value="" placeholder="${config.upiGateway?.hasWebhookSecret ? 'Hidden — paste new webhook secret only to replace' : 'Optional webhook secret'}" autocomplete="new-password" />
              </div>

              <div style="padding:12px; border-radius:12px; border:1px solid rgba(255,255,255,0.1); background:#0b0b09; font-size:12px; color:rgba(246,241,230,0.72); margin-top:10px;">
                <div style="font-weight:800; color:#d9ff4a; margin-bottom:4px;">Webhook Endpoint URL (Razorpay &amp; UPI Gateway):</div>
                <code style="word-break:break-all;">${esc(window.location.origin)}/api/payments/webhook</code>
              </div>
            </div>

            <div>
              <h3 style="margin:0 0 14px; font-size:16px;">Gateway Behavior &amp; Security</h3>
              <div class="cs-pay-field">
                <label>Gateway Mode</label>
                <select id="cfgMode" class="cs-pay-input">
                  <option value="upi_gateway" ${config.mode === 'upi_gateway' ? 'selected' : ''}>UPI Gateway (Self-Hosted Free)</option>
                  <option value="razorpay" ${config.mode === 'razorpay' ? 'selected' : ''}>Razorpay Official Checkout (Test / Live Keys)</option>
                  <option value="sandbox" ${config.mode === 'sandbox' ? 'selected' : ''}>Sandbox Demo Simulator</option>
                </select>
              </div>
              <div class="cs-dev-grid-3">
                <div class="cs-pay-field">
                  <label>Default Price (INR)</label>
                  <input type="number" id="cfgDefaultPrice" class="cs-pay-input" min="0" value="${Number(config.defaultPriceInr ?? 99)}" />
                </div>
                <div class="cs-pay-field">
                  <label>2+ Cart Bundle Off %</label>
                  <input type="number" id="cfgBundleDiscount" class="cs-pay-input" min="0" max="80" value="${Number(config.bundleDiscountPercent ?? 15)}" />
                </div>
                <div class="cs-pay-field">
                  <label>Currency</label>
                  <input type="text" id="cfgCurrency" class="cs-pay-input" value="${esc(config.currency || 'INR')}" />
                </div>
              </div>
              <div class="cs-pay-field">
                <label style="display:flex; align-items:center; gap:8px; text-transform:none; letter-spacing:0; font-size:13px; color:#fff; cursor:pointer;">
                  <input type="checkbox" id="cfgPaywallEnabled" ${config.paywallEnabled ? 'checked' : ''} />
                  Enable Paywall before publishing share links
                </label>
              </div>
              <div class="cs-pay-field">
                <label style="display:flex; align-items:center; gap:8px; text-transform:none; letter-spacing:0; font-size:13px; color:#fff; cursor:pointer;">
                  <input type="checkbox" id="cfgSandboxFallback" ${config.allowSandboxFallback ? 'checked' : ''} />
                  Fallback to Sandbox if Razorpay keys are empty
                </label>
              </div>
              <div class="cs-pay-field">
                <label>Change Developer Passcode (min 6 chars)</label>
                <input type="password" id="cfgNewPasscode" class="cs-pay-input" placeholder="Leave blank to keep current passcode" autocomplete="new-password" />
              </div>
              <div class="cs-pay-field">
                <label>Google Sign-In OAuth Client ID</label>
                <input type="text" id="cfgGoogleClientId" class="cs-pay-input" placeholder="xxxxx.apps.googleusercontent.com" value="${esc(config.auth?.googleClientId || '')}" />
              </div>
            </div>
          </div>

          <h3 style="margin:24px 0 12px; font-size:16px;">Per-Template Pricing &amp; Free Overrides</h3>
          <div class="cs-dev-table-wrap">
            <table class="cs-dev-table">
              <thead>
                <tr>
                  <th>Template</th>
                  <th>ID</th>
                  <th>Price (₹)</th>
                  <th>Free Override</th>
                </tr>
              </thead>
              <tbody>
                ${templates.map((t) => {
                  const p = config.templatePrices?.[t.id] ?? config.defaultPriceInr ?? 99;
                  const isFree = (config.freeTemplates || []).includes(t.id);
                  return `
                    <tr>
                      <td><strong>${esc(t.icon || '✦')} ${esc(t.name)}</strong></td>
                      <td style="font-family:monospace; font-size:12px; color:rgba(246,241,230,0.65);">${esc(t.id)}</td>
                      <td>
                        <input type="number" min="0" class="cs-pay-input" style="max-width:110px; padding:7px 10px;" data-tmpl-price="${esc(t.id)}" value="${Number(p)}" />
                      </td>
                      <td>
                        <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer; font-size:12.5px;">
                          <input type="checkbox" data-tmpl-free="${esc(t.id)}" ${isFree ? 'checked' : ''} />
                          Make Free
                        </label>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>

          <div style="margin-top:20px; display:flex; justify-content:flex-end;">
            <button type="submit" class="cs-btn-lime-pop">
              <i data-lucide="save"></i>
              <span>Save All Gateway &amp; Pricing Settings</span>
            </button>
          </div>
        </form>
      `;

      panel.querySelector('#devConfigForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const templatePrices = {};
        panel.querySelectorAll('[data-tmpl-price]').forEach((inp) => {
          templatePrices[inp.getAttribute('data-tmpl-price')] = Number(inp.value || 0);
        });
        const freeTemplates = [];
        panel.querySelectorAll('[data-tmpl-free]').forEach((chk) => {
          if (chk.checked) freeTemplates.push(chk.getAttribute('data-tmpl-free'));
        });

        try {
          state = await updateAdminConfig({
            paywallEnabled: panel.querySelector('#cfgPaywallEnabled').checked,
            mode: panel.querySelector('#cfgMode').value,
            allowSandboxFallback: panel.querySelector('#cfgSandboxFallback').checked,
            defaultPriceInr: Number(panel.querySelector('#cfgDefaultPrice').value || 99),
            bundleDiscountPercent: Number(panel.querySelector('#cfgBundleDiscount').value ?? 15),
            currency: panel.querySelector('#cfgCurrency').value.trim() || 'INR',
            templatePrices,
            freeTemplates,
            razorpay: {
              keyId: panel.querySelector('#cfgKeyId').value.trim(),
              keySecret: panel.querySelector('#cfgKeySecret').value.trim(),
              webhookSecret: panel.querySelector('#cfgWebhookSecret').value.trim()
            },
            upiGateway: {
              baseUrl: panel.querySelector('#cfgUpiBaseUrl')?.value.trim(),
              apiKey: panel.querySelector('#cfgUpiApiKey')?.value.trim(),
              apiSecret: panel.querySelector('#cfgUpiApiSecret')?.value.trim(),
              webhookSecret: panel.querySelector('#cfgUpiWebhookSecret')?.value.trim()
            },
            auth: {
              googleClientId: panel.querySelector('#cfgGoogleClientId')?.value.trim() || ''
            },
            newAdminPasscode: panel.querySelector('#cfgNewPasscode').value.trim() || undefined
          });
          showToast('Saved gateway & pricing configuration!');
          paintDashboard();
        } catch (err) {
          showToast(err.message, true);
        }
      });
    } else if (activeTab === 'coupons') {
      panel.innerHTML = `
        <form id="devCouponForm" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:10px; align-items:end; margin-bottom:22px; padding-bottom:20px; border-bottom:1px solid rgba(255,255,255,0.1);">
          <div class="cs-pay-field" style="margin:0;">
            <label>Code</label>
            <input type="text" id="cpCode" class="cs-pay-input" placeholder="LOVE50" required />
          </div>
          <div class="cs-pay-field" style="margin:0;">
            <label>Type</label>
            <select id="cpType" class="cs-pay-input">
              <option value="percent">Percent (%)</option>
              <option value="flat">Flat (₹)</option>
            </select>
          </div>
          <div class="cs-pay-field" style="margin:0;">
            <label>Value</label>
            <input type="number" id="cpValue" class="cs-pay-input" min="1" value="50" required />
          </div>
          <div class="cs-pay-field" style="margin:0;">
            <label>Max Uses (0=∞)</label>
            <input type="number" id="cpMaxUses" class="cs-pay-input" min="0" value="100" />
          </div>
          <div class="cs-pay-field" style="margin:0;">
            <label>Note</label>
            <input type="text" id="cpNote" class="cs-pay-input" placeholder="Promo description" />
          </div>
          <button type="submit" class="cs-btn-lime-pop cs-btn-sm" style="height:43px;">
            <i data-lucide="plus"></i> Save Coupon
          </button>
        </form>

        <div class="cs-dev-table-wrap">
          <table class="cs-dev-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Usage</th>
                <th>Status</th>
                <th>Note</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${coupons.map((c) => `
                <tr>
                  <td><strong style="font-family:monospace; color:#d9ff4a;">${esc(c.code)}</strong></td>
                  <td>${c.type === 'percent' ? `${c.value}% OFF` : `₹${c.value} OFF`}</td>
                  <td>${c.uses || 0} / ${c.maxUses || '∞'}</td>
                  <td><span class="cs-badge ${c.active ? 'is-green' : 'is-amber'}">${c.active ? 'Active' : 'Paused'}</span></td>
                  <td style="color:rgba(246,241,230,0.65);">${esc(c.note || '—')}</td>
                  <td>
                    <div style="display:flex; gap:6px;">
                      <button type="button" class="cs-dev-mini-btn" data-cp-toggle="${esc(c.code)}">${c.active ? 'Pause' : 'Enable'}</button>
                      <button type="button" class="cs-dev-mini-btn is-danger" data-cp-del="${esc(c.code)}">Delete</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

      panel.querySelector('#devCouponForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await upsertAdminCoupon({
            code: panel.querySelector('#cpCode').value,
            type: panel.querySelector('#cpType').value,
            value: Number(panel.querySelector('#cpValue').value),
            maxUses: Number(panel.querySelector('#cpMaxUses').value),
            note: panel.querySelector('#cpNote').value,
            active: true
          });
          showToast('Coupon saved.');
          state = await fetchAdminDashboard();
          paintDashboard();
        } catch (err) {
          showToast(err.message, true);
        }
      });

      panel.querySelectorAll('[data-cp-toggle]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const code = btn.getAttribute('data-cp-toggle');
          const c = coupons.find((item) => item.code === code);
          if (!c) return;
          try {
            await upsertAdminCoupon({ ...c, active: !c.active });
            state = await fetchAdminDashboard();
            paintDashboard();
          } catch (err) { showToast(err.message, true); }
        });
      });

      panel.querySelectorAll('[data-cp-del]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const code = btn.getAttribute('data-cp-del');
          if (btn.dataset.armed !== '1') {
            btn.dataset.armed = '1';
            btn.textContent = 'Confirm?';
            setTimeout(() => { if (document.contains(btn)) { btn.dataset.armed = '0'; btn.textContent = 'Delete'; } }, 4000);
            return;
          }
          try {
            await deleteAdminCoupon(code);
            showToast(`Deleted coupon ${code}.`);
            state = await fetchAdminDashboard();
            paintDashboard();
          } catch (err) { showToast(err.message, true); }
        });
      });
    } else if (activeTab === 'sites') {
      panel.innerHTML = `
        <div class="cs-dev-table-wrap">
          <table class="cs-dev-table">
            <thead>
              <tr>
                <th>Slug</th>
                <th>Template</th>
                <th>Recipient</th>
                <th>Payment</th>
                <th>Created</th>
                <th>Controls</th>
              </tr>
            </thead>
            <tbody>
              ${sites.map((s) => `
                <tr>
                  <td><a href="/s/${esc(s.slug)}" target="_blank" rel="noopener noreferrer" style="color:#d9ff4a; font-weight:700;">/s/${esc(s.slug)} ↗</a></td>
                  <td>${esc(s.templateId)}</td>
                  <td>${esc(s.recipientName)}</td>
                  <td>
                    <span class="cs-badge ${s.accessRevoked ? 'is-red' : statusBadgeClass(s.paymentStatus)}">
                      ${s.accessRevoked ? 'LOCKED' : esc(s.paymentStatus)}
                    </span>
                  </td>
                  <td style="font-size:11.5px; color:rgba(246,241,230,0.55);">${s.createdAt ? new Date(s.createdAt).toLocaleDateString() : '—'}</td>
                  <td>
                    <div style="display:flex; gap:6px;">
                      <button type="button" class="cs-dev-mini-btn" data-site-lock="${esc(s.slug)}" data-revoked="${s.accessRevoked ? '1' : '0'}">
                        ${s.accessRevoked ? 'Unlock' : 'Lock'}
                      </button>
                      <button type="button" class="cs-dev-mini-btn is-danger" data-site-del="${esc(s.slug)}">Delete</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

      panel.querySelectorAll('[data-site-lock]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const slug = btn.getAttribute('data-site-lock');
          const nextRevoked = btn.getAttribute('data-revoked') !== '1';
          try {
            await toggleAdminSiteAccess(slug, nextRevoked);
            showToast(`Site /s/${slug} ${nextRevoked ? 'locked' : 'unlocked'}.`);
            state = await fetchAdminDashboard();
            paintDashboard();
          } catch (err) { showToast(err.message, true); }
        });
      });

      panel.querySelectorAll('[data-site-del]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const slug = btn.getAttribute('data-site-del');
          if (btn.dataset.armed !== '1') {
            btn.dataset.armed = '1';
            btn.textContent = 'Confirm Delete?';
            setTimeout(() => { if (document.contains(btn)) { btn.dataset.armed = '0'; btn.textContent = 'Delete'; } }, 4000);
            return;
          }
          btn.disabled = true;
          btn.textContent = 'Deleting...';
          try {
            await deleteAdminSite(slug);
            showToast(`Deleted /s/${slug}.`);
            state = await fetchAdminDashboard();
            paintDashboard();
          } catch (err) {
            btn.disabled = false;
            btn.dataset.armed = '0';
            btn.textContent = 'Delete';
            showToast(err.message, true);
          }
        });
      });
    } else if (activeTab === 'media') {
      const mediaList = state.userMedia || [];
      panel.innerHTML = `
        <div style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <h3 style="margin:0; font-size:17px;">Private User Media Vault (${mediaList.length})</h3>
            <p style="margin:3px 0 0; font-size:12px; color:rgba(246,241,230,0.65);">
              Accessible only to the owning user account and this Developer Dashboard. Public access without owner/admin authorization is blocked.
            </p>
          </div>
        </div>
        <div class="cs-dev-table-wrap">
          <table class="cs-dev-table">
            <thead>
              <tr>
                <th>Preview</th>
                <th>Owner Account</th>
                <th>Type / File</th>
                <th>Uploaded</th>
                <th>Controls</th>
              </tr>
            </thead>
            <tbody>
              ${mediaList.length === 0 ? `
                <tr><td colspan="5" style="text-align:center; color:rgba(246,241,230,0.55); padding:24px;">No private user media uploads yet.</td></tr>
              ` : mediaList.map((m) => {
                const url = buildApiUrl(m.signedUrl || m.url);
                return `
                  <tr>
                    <td>
                      ${m.kind === 'image'
                        ? `<a href="${esc(url)}" target="_blank" rel="noopener"><img src="${esc(url)}" alt="${esc(m.originalName)}" style="width:52px; height:52px; object-fit:cover; border-radius:8px; border:1px solid rgba(255,255,255,0.16);" /></a>`
                        : m.kind === 'audio'
                          ? `<audio controls src="${esc(url)}" style="width:190px; height:32px;"></audio>`
                          : `<a href="${esc(url)}" target="_blank" rel="noopener" style="color:#d9ff4a; font-weight:700;">View Video ↗</a>`}
                    </td>
                    <td>
                      <div style="font-weight:700;">${esc(m.ownerEmail || m.ownerUserId)}</div>
                      <div style="font-size:11px; color:rgba(246,241,230,0.5); font-family:monospace;">${esc(m.ownerUserId)}</div>
                    </td>
                    <td>
                      <span class="cs-badge is-lime">${esc(m.kind)}</span>
                      <div style="font-size:12px; margin-top:4px;">${esc(m.originalName || m.filename)}</div>
                      <div style="font-size:11px; color:rgba(246,241,230,0.5);">${(Number(m.size || 0) / 1024).toFixed(1)} KB</div>
                    </td>
                    <td style="font-size:11.5px; color:rgba(246,241,230,0.55);">${m.createdAt ? new Date(m.createdAt).toLocaleString() : '—'}</td>
                    <td>
                      <div style="display:flex; gap:6px;">
                        <a href="${esc(url)}" target="_blank" rel="noopener" class="cs-dev-mini-btn" style="text-decoration:none;">Open ↗</a>
                        <button type="button" class="cs-dev-mini-btn is-danger" data-admin-del-media="${esc(m.id)}">Delete</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;

      panel.querySelectorAll('[data-admin-del-media]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const mid = btn.getAttribute('data-admin-del-media');
          if (!mid) return;
          if (btn.dataset.armed !== '1') {
            btn.dataset.armed = '1';
            btn.textContent = 'Confirm?';
            setTimeout(() => { if (document.contains(btn)) { btn.dataset.armed = '0'; btn.textContent = 'Delete'; } }, 4000);
            return;
          }
          btn.disabled = true;
          try {
            await deleteAdminMedia(mid);
            showToast('Deleted user media from private vault.');
            state = await fetchAdminDashboard();
            paintDashboard();
          } catch (err) {
            btn.disabled = false;
            showToast(err.message, true);
          }
        });
      });
    } else if (activeTab === 'logs') {
      panel.innerHTML = `
        <div class="cs-dev-table-wrap">
          <table class="cs-dev-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Event</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              ${(logs || []).length === 0 ? `
                <tr><td colspan="3" style="text-align:center; color:rgba(246,241,230,0.55); padding:24px;">No audit logs yet.</td></tr>
              ` : logs.map((l) => `
                <tr>
                  <td style="font-size:11.5px; color:rgba(246,241,230,0.55); white-space:nowrap;">${new Date(l.at).toLocaleString()}</td>
                  <td><span class="cs-badge is-lime">${esc(l.type)}</span></td>
                  <td>
                    <div>${esc(l.message)}</div>
                    ${l.meta && Object.keys(l.meta).length ? `<div style="font-family:monospace; font-size:11px; color:rgba(246,241,230,0.5); margin-top:3px;">${esc(JSON.stringify(l.meta))}</div>` : ''}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    renderStudioIcons(root);

    root.querySelector('#btnDevRefresh')?.addEventListener('click', async () => {
      try {
        state = await fetchAdminDashboard();
        showToast('Refreshed live dashboard state.');
        paintDashboard();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    root.querySelector('#btnDevLogout')?.addEventListener('click', () => {
      setAdminSessionToken('');
      renderLoginScreen(root);
    });

    root.querySelector('#btnTogglePaywall')?.addEventListener('click', async () => {
      try {
        state = await updateAdminConfig({ paywallEnabled: !state.config.paywallEnabled });
        showToast(`Paywall turned ${state.config.paywallEnabled ? 'ON' : 'OFF'}.`);
        paintDashboard();
      } catch (err) { showToast(err.message, true); }
    });

    root.querySelector('#btnToggleMode')?.addEventListener('click', async () => {
      const nextMode = nextGatewayMode(state.config.mode);
      try {
        state = await updateAdminConfig({ mode: nextMode });
        showToast(`Switched gateway mode to ${modeDisplayLabel(nextMode)}.`);
        paintDashboard();
      } catch (err) { showToast(err.message, true); }
    });

    root.querySelectorAll('[data-dev-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-dev-tab');
        paintDashboard();
        if (activeTab === 'analytics' && !probeResult && !probeLoading) {
          runGatewayProbe();
        }
      });
    });
  }

  loadAndRender();
}

function renderLoginScreen(root, initialError = '') {
  setEditorModeFlag(true);
  root.innerHTML = `
    <div class="cs-dev-login-wrap">
      <form class="cs-dev-login-card" id="devLoginForm">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:22px;">
          <img src="/images/brand/logo-wordmark.png" alt="Celebration Studio" style="height:32px; width:auto;" />
          <span class="cs-badge is-lime">Ops Console</span>
        </div>
        <h1 style="margin:0 0 8px; font-family:'Host Grotesk',system-ui,sans-serif; font-size:26px; font-weight:700; letter-spacing:-0.025em; color:#f8fafc;">
          Developer Console
        </h1>
        <p style="margin:0 0 22px; font-size:13.5px; color:rgba(244,242,236,0.72); line-height:1.55;">
          Manage payment gateways, dynamic template pricing, coupons, and private vault assets.
        </p>

        <div class="cs-pay-field">
          <label for="inpDevPasscode">Developer Passcode</label>
          <input type="password" id="inpDevPasscode" class="cs-pay-input" placeholder="Enter developer passcode" required autofocus />
        </div>

        <div id="devLoginError" style="min-height:18px; margin-bottom:14px; font-size:12.5px; font-weight:600; color:#fb7185;">
          ${esc(initialError)}
        </div>

        <button type="submit" class="cs-btn-lime-pop cs-pay-submit">
          <i data-lucide="key"></i>
          <span>Sign In to Developer Console</span>
        </button>

        <div style="margin-top:18px; padding-top:16px; border-top:1px solid rgba(255,255,255,0.08); text-align:center;">
          <a href="/" style="color:rgba(244,242,236,0.72); font-size:13px; text-decoration:none; font-weight:500;">← Return to Celebration Studio</a>
        </div>
      </form>
    </div>
  `;
  renderStudioIcons(root);

  root.querySelector('#devLoginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const passcode = root.querySelector('#inpDevPasscode')?.value || '';
    const errEl = root.querySelector('#devLoginError');
    try {
      await adminLogin(passcode);
      renderDevDashboard(root);
    } catch (err) {
      if (errEl) errEl.textContent = err.message || 'Invalid passcode';
    }
  });
}
