@import url("https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap");
:root {
  font-family: "DM Sans", Arial, sans-serif;
  color: #172033;
  background: #f5f7fb;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}
* {
  box-sizing: border-box;
}
body {
  margin: 0;
}
button,
input,
select,
textarea {
  font: inherit;
}
button {
  cursor: pointer;
}
.hidden {
  display: none !important;
}
.muted {
  color: #758096;
}
.tiny {
  font-size: 11px;
}
.small-text {
  font-size: 12px;
}
.eyebrow {
  font-size: 10px;
  letter-spacing: 1.4px;
  font-weight: 700;
  color: #8a94a8;
  margin: 0 0 5px;
}
.login-wrap {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #f5f7fb;
}
.login-card {
  background: #fff;
  width: min(420px, 100%);
  padding: 36px;
  border: 1px solid #e8edf5;
  border-radius: 18px;
  box-shadow: 0 12px 40px #1c31500d;
}
.login-card h1 {
  font-size: 28px;
  margin: 8px 0;
}
.login-card > p {
  line-height: 1.5;
}
.login-card label {
  display: block;
  margin: 18px 0 0;
}
.login-card input {
  margin-top: 7px;
}
.brand-mark {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: #2563eb;
  color: white;
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: 16px;
}
.brand-mark.small {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  font-size: 13px;
}
.app-shell {
  min-height: 100vh;
}
.sidebar {
  width: 246px;
  background: #fff;
  border-right: 1px solid #e9edf4;
  position: fixed;
  inset: 0 auto 0 0;
  padding: 22px 15px;
  display: flex;
  flex-direction: column;
  z-index: 5;
}
.brand {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 0 8px 26px;
}
.brand strong,
.brand span {
  display: block;
}
.brand strong {
  font-size: 14px;
}
.brand span {
  font-size: 11px;
  color: #8993a5;
  margin-top: 3px;
}
.nav-caption {
  font-size: 9px;
  letter-spacing: 1.2px;
  font-weight: 700;
  color: #a0a9b8;
  padding: 18px 12px 7px;
  margin: 0;
}
.nav-item {
  width: 100%;
  border: 0;
  background: transparent;
  color: #667187;
  text-align: left;
  padding: 10px 12px;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 2px 0;
}
.nav-item span {
  width: 17px;
  text-align: center;
  font-size: 16px;
}
.nav-item:hover,
.nav-item.active {
  background: #edf4ff;
  color: #2563eb;
}
.sidebar-bottom {
  margin-top: auto;
}
.admin-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 7px;
  border-top: 1px solid #edf0f5;
  margin-bottom: 8px;
}
.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #e9f0ff;
  color: #2563eb;
  display: grid;
  place-items: center;
  font-weight: 700;
}
.admin-meta {
  min-width: 0;
}
.admin-meta strong,
.admin-meta span {
  display: block;
}
.admin-meta strong {
  font-size: 11px;
}
.admin-meta span {
  font-size: 10px;
  color: #8993a5;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 160px;
}
.main-content {
  margin-left: 246px;
  padding: 0 32px 28px;
  max-width: 1600px;
}
.topbar {
  height: 91px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #e8edf4;
  margin-bottom: 25px;
}
.topbar h1 {
  font-size: 23px;
  margin: 0;
  font-weight: 700;
}
.topbar-right {
  display: flex;
  align-items: center;
  gap: 9px;
}
.online-dot {
  width: 7px;
  height: 7px;
  background: #16b981;
  border-radius: 50%;
}
.date-label {
  font-size: 11px;
  color: #667187;
  background: #fff;
  border: 1px solid #e8edf4;
  padding: 8px 11px;
  border-radius: 8px;
  margin-left: 10px;
}
.page {
  display: none;
}
.page.active {
  display: block;
}
.footer-note {
  font-size: 10px;
  color: #a1a9b7;
  padding: 30px 0 5px;
}
.mobile-only {
  display: none;
}
.btn {
  border: 1px solid #e1e7f0;
  background: #fff;
  color: #526078;
  padding: 9px 13px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 700;
}
.btn:hover {
  filter: brightness(0.98);
}
.btn.primary {
  background: #2563eb;
  color: #fff;
  border-color: #2563eb;
}
.btn.danger {
  background: #fff1f2;
  color: #dc2626;
  border-color: #fecdd3;
}
.btn.subtle {
  background: #f7f9fc;
}
.btn.full {
  width: 100%;
  margin-top: 16px;
}
.btn.small {
  padding: 6px 9px;
  font-size: 10px;
}
.icon-btn {
  border: 0;
  background: transparent;
  color: #667187;
  font-size: 22px;
  padding: 5px 9px;
  border-radius: 7px;
}
.icon-btn:hover {
  background: #f0f3f8;
}
.grid {
  display: grid;
  gap: 14px;
}
.stats-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-bottom: 18px;
}
.stat-card,
.panel {
  background: #fff;
  border: 1px solid #e8edf4;
  border-radius: 12px;
  padding: 17px;
}
.stat-label {
  font-size: 11px;
  color: #7d8799;
}
.stat-value {
  font-size: 22px;
  font-weight: 700;
  margin: 9px 0 4px;
  letter-spacing: -0.5px;
}
.stat-foot {
  font-size: 10px;
  color: #9aa3b2;
}
.stat-icon {
  float: right;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: #eff5ff;
  color: #2563eb;
  display: grid;
  place-items: center;
}
.two-col {
  grid-template-columns: 1.3fr 1fr;
}
.panel {
  margin-bottom: 16px;
}
.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 15px;
}
.panel-head h2,
.section-head h2 {
  font-size: 14px;
  margin: 0;
}
.panel-head p {
  font-size: 10px;
  color: #8b95a7;
  margin: 4px 0 0;
}
.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 0 0 16px;
}
.section-head h2 {
  font-size: 17px;
}
.section-head p {
  font-size: 11px;
  color: #8993a5;
  margin: 5px 0 0;
}
.toolbar {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.input,
input,
select,
textarea {
  width: 100%;
  border: 1px solid #e1e7f0;
  background: #fff;
  border-radius: 8px;
  padding: 9px 10px;
  color: #253149;
  font-size: 11px;
  outline: none;
}
.input:focus,
input:focus,
select:focus,
textarea:focus {
  border-color: #8ab2ff;
  box-shadow: 0 0 0 3px #2563eb12;
}
label {
  font-size: 10px;
  color: #647087;
  font-weight: 600;
  display: block;
  margin-bottom: 11px;
}
label input,
label select,
label textarea {
  margin-top: 6px;
}
.toolbar input,
.toolbar select {
  width: auto;
  min-width: 135px;
}
.table-wrap {
  overflow: auto;
  border: 1px solid #edf0f5;
  border-radius: 9px;
}
table {
  border-collapse: collapse;
  width: 100%;
  min-width: 650px;
  background: #fff;
}
th {
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: #8993a5;
  background: #f8fafd;
  text-align: left;
  padding: 11px 12px;
  font-weight: 700;
  white-space: nowrap;
}
td {
  font-size: 11px;
  color: #455169;
  padding: 11px 12px;
  border-top: 1px solid #f0f2f6;
  white-space: nowrap;
}
td strong {
  color: #26334a;
}
.empty {
  text-align: center;
  padding: 28px;
  color: #9aa3b2;
  font-size: 11px;
}
.pill {
  display: inline-flex;
  padding: 4px 7px;
  border-radius: 20px;
  font-size: 9px;
  font-weight: 700;
  background: #eff6ff;
  color: #2563eb;
}
.pill.red {
  background: #fff0f0;
  color: #dc2626;
}
.pill.green {
  background: #eafaf3;
  color: #0f9f6e;
}
.pill.gray {
  background: #f0f2f6;
  color: #778196;
}
.money {
  font-variant-numeric: tabular-nums;
}
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 12px;
}
.form-grid .span-2 {
  grid-column: span 2;
}
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 15px;
}
.modal {
  border: 0;
  border-radius: 14px;
  padding: 0;
  width: min(680px, calc(100% - 28px));
  max-height: 90vh;
  box-shadow: 0 20px 70px #17203330;
}
.modal::backdrop {
  background: #17203380;
}
.modal-head {
  padding: 18px 22px;
  border-bottom: 1px solid #edf0f5;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.modal-head h2 {
  font-size: 15px;
  margin: 0;
}
.modal-body,
#modal-body {
  padding: 20px 22px;
  max-height: calc(90vh - 65px);
  overflow: auto;
}
.notice {
  padding: 11px 14px;
  border-radius: 9px;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 11px;
  margin-bottom: 16px;
}
.notice.error {
  background: #fff1f2;
  color: #be123c;
}
.notice.success {
  background: #ecfdf5;
  color: #047857;
}
.request-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  border-bottom: 1px solid #f0f2f6;
  font-size: 11px;
  gap: 12px;
}
.request-row:last-child {
  border-bottom: 0;
}
.checkline {
  display: flex;
  align-items: center;
  gap: 8px;
}
.checkline input {
  width: 15px;
}
.muted-box {
  background: #f8fafd;
  border-radius: 9px;
  padding: 13px;
  font-size: 11px;
  color: #647087;
  line-height: 1.6;
}
.product-line {
  display: grid;
  grid-template-columns: 1.5fr 0.8fr 0.8fr 0.9fr 32px;
  gap: 7px;
  align-items: end;
  margin-bottom: 8px;
}
.product-line label {
  margin: 0;
}
.product-line button {
  margin-bottom: 1px;
}
.report-total {
  font-size: 20px;
  font-weight: 700;
  color: #0f9f6e;
}
.bar-row {
  display: grid;
  grid-template-columns: 100px 1fr 90px;
  gap: 10px;
  align-items: center;
  font-size: 10px;
  margin: 12px 0;
}
.bar-track {
  height: 7px;
  background: #edf1f7;
  border-radius: 10px;
  overflow: hidden;
}
.bar-fill {
  height: 100%;
  background: #4f83e8;
  border-radius: 10px;
}
.danger-text {
  color: #dc2626;
}
.help {
  font-size: 10px;
  color: #8993a5;
  line-height: 1.5;
  margin-top: 5px;
}
@media (max-width: 1050px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .two-col {
    grid-template-columns: 1fr;
  }
  .main-content {
    padding: 0 22px 24px;
  }
}
@media (max-width: 720px) {
  .sidebar {
    transform: translateX(-100%);
    transition: transform 0.2s;
  }
  .sidebar.open {
    transform: translateX(0);
    box-shadow: 10px 0 30px #17203320;
  }
  .main-content {
    margin-left: 0;
    padding: 0 14px 22px;
  }
  .mobile-only {
    display: inline-block;
  }
  .topbar {
    height: 75px;
    margin-bottom: 18px;
  }
  .topbar h1 {
    font-size: 19px;
  }
  .topbar-right .small-text {
    display: none;
  }
  .date-label {
    font-size: 9px;
    margin-left: 0;
    padding: 7px;
  }
  .stats-grid {
    gap: 9px;
  }
  .stat-card {
    padding: 12px;
  }
  .stat-value {
    font-size: 18px;
  }
  .stat-label {
    font-size: 10px;
  }
  .panel {
    padding: 13px;
  }
  .section-head {
    align-items: flex-start;
  }
  .section-head .btn {
    font-size: 9px;
  }
  .form-grid {
    grid-template-columns: 1fr;
  }
  .form-grid .span-2 {
    grid-column: auto;
  }
  .product-line {
    grid-template-columns: 1fr 1fr;
  }
  .product-line button {
    width: 100%;
  }
  .login-card {
    padding: 25px;
  }
  .bar-row {
    grid-template-columns: 75px 1fr 75px;
  }
}
.product-line {
  grid-template-columns: 1.35fr 0.9fr 0.65fr 0.85fr 0.85fr 32px;
}
@media (max-width: 720px) {
  .product-line {
    grid-template-columns: 1fr 1fr;
  }
}


/* Refresh tampilan: dashboard pembukuan yang lebih bersih dan modern */
:root {
  color: #18243a;
  background: #f3f6fb;
  --brand: #315ee8;
  --brand-dark: #2449c4;
  --ink: #18243a;
  --muted: #748198;
  --line: #e5eaf2;
}
body { background: #f3f6fb; color: var(--ink); }
.sidebar {
  background: linear-gradient(180deg, #17243d 0%, #101a2e 100%);
  border-right: 0;
  box-shadow: 8px 0 28px rgba(18, 32, 58, .08);
  padding: 24px 16px;
}
.brand { padding-bottom: 30px; }
.brand strong { color: #fff; font-size: 15px; letter-spacing: .1px; }
.brand span { color: #aab8d0; }
.brand-mark { background: linear-gradient(135deg, #5b83ff, #3154d9); box-shadow: 0 8px 18px #315ee833; }
.nav-caption { color: #8291ad; }
.nav-item { color: #bdc8da; border-radius: 10px; padding: 11px 12px; font-size: 12px; transition: .18s ease; }
.nav-item:hover { background: #ffffff12; color: #fff; }
.nav-item.active { background: linear-gradient(90deg, #315ee8, #416ff1); color: #fff; box-shadow: 0 7px 16px #315ee844; }
.admin-chip { border-color: #ffffff20; }
.admin-meta strong { color: #fff; }
.admin-meta span { color: #aab8d0; }
.sidebar .btn.subtle { background: #ffffff12; border-color: #ffffff20; color: #fff; }
.main-content { padding-left: 34px; padding-right: 34px; }
.topbar { border-bottom-color: #e6ebf3; margin-bottom: 26px; }
.topbar h1 { color: #17243b; letter-spacing: -.6px; }
.eyebrow { color: #8793a8; }
.date-label { background: #fff; border-color: #e5eaf2; color: #53627b; }
.stat-card, .panel {
  border: 1px solid #e7ecf4;
  border-radius: 16px;
  box-shadow: 0 5px 18px rgba(25, 42, 70, .035);
}
.stat-card { padding: 19px; min-height: 126px; }
.stat-icon { background: #edf2ff; color: #315ee8; border-radius: 11px; }
.stat-value { color: #1d2b45; font-size: 23px; letter-spacing: -.7px; }
.panel { padding: 20px; }
.section-head { margin-bottom: 20px; }
.section-head h2 { font-size: 18px; color: #1d2b45; letter-spacing: -.25px; }
.section-head p { font-size: 12px; color: #8792a5; }
.btn { border-radius: 9px; padding: 10px 14px; transition: .18s ease; }
.btn:hover { transform: translateY(-1px); box-shadow: 0 5px 12px #1b2d4b12; }
.btn.primary { background: linear-gradient(135deg, #3869f0, #2c55d7); border-color: #315ee8; box-shadow: 0 5px 12px #315ee825; }
input, select, textarea { border-radius: 9px; border-color: #dfe6f0; padding: 10px 11px; font-size: 12px; }
input:focus, select:focus, textarea:focus { border-color: #8aa8ff; box-shadow: 0 0 0 3px #315ee817; }
.table-wrap { border-color: #e9edf4; border-radius: 12px; }
table { min-width: 690px; }
th { background: #f6f8fc; color: #77849a; padding: 13px 14px; }
td { padding: 13px 14px; border-top-color: #edf1f6; }
tbody tr:hover { background: #f8faff; }
td strong { color: #1e2d47; }
.pill { padding: 5px 9px; }
.modal { border-radius: 18px; }
.modal-head { background: #fbfcfe; }
.notice { border: 1px solid #dce8ff; border-radius: 11px; }
.footer-note { color: #9aa5b6; }
.ledger-page { padding: 22px; }
.ledger-page-head { display: flex; justify-content: space-between; align-items: center; gap: 18px; padding-bottom: 18px; margin-bottom: 17px; border-bottom: 1px solid #edf0f5; }
.ledger-page-head h2 { font-size: 21px; letter-spacing: -.5px; color: #1d2b45; margin: 3px 0 4px; }
.ledger-page-head p { margin: 0; color: #8792a5; font-size: 11px; }
.ledger-date-controls { display: flex; align-items: center; gap: 8px; }
.ledger-date-controls > .btn { min-width: 38px; height: 38px; padding: 0; font-size: 16px; }
.date-select-label { margin: 0; min-width: 150px; font-size: 10px; }
.date-select-label input { margin-top: 5px; }
.ledger-toolbar { margin-bottom: 13px; }
.ledger-toolbar > input { max-width: 260px; }
.ledger-toolbar .pill { margin-left: auto; }
#tx-table { min-height: 110px; }
@media (max-width: 720px) {
  .sidebar { background: #17243d; }
  .main-content { padding-left: 14px; padding-right: 14px; }
  .ledger-page { padding: 14px; }
  .ledger-page-head { align-items: flex-start; flex-direction: column; }
  .ledger-date-controls { width: 100%; }
  .date-select-label { flex: 1; }
  .ledger-toolbar > input { max-width: none; width: 100%; }
  .ledger-toolbar .pill { margin-left: 0; }
}
