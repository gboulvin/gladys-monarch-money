// Shared fixtures: a fake Monarch Money API, no network.
export const ACCOUNTS = [
  {
    id: '100',
    displayName: 'Checking',
    currentBalance: 1500.5,
    isAsset: true,
    isHidden: false,
    includeInNetWorth: true,
    deactivatedAt: null,
    displayLastUpdatedAt: '2026-12-16T10:00:00Z',
    type: { name: 'depository', display: 'Cash' },
    institution: { name: 'Big Bank' },
  },
  {
    id: '101',
    displayName: 'Visa',
    currentBalance: -500,
    isAsset: false,
    isHidden: false,
    includeInNetWorth: true,
    deactivatedAt: null,
    displayLastUpdatedAt: null,
    type: { name: 'credit', display: 'Credit Card' },
    institution: null,
  },
  { id: '102', displayName: 'Hidden', currentBalance: 9, isAsset: true, isHidden: true },
  {
    id: '103',
    displayName: 'Closed',
    currentBalance: 9,
    isAsset: true,
    deactivatedAt: '2025-01-01',
  },
];

export const CASH_FLOW = { sumIncome: 4000, sumExpense: -2500, savings: 1500, savingsRate: 0.375 };

/** Install a fake fetch; `state.accounts` can be edited between calls. */
export function installFakeApi() {
  const real = globalThis.fetch;
  const state = { accounts: structuredClone(ACCOUNTS), status: 200, calls: [] };
  globalThis.fetch = async (url, init) => {
    const { query } = JSON.parse(init.body);
    state.calls.push({ url, headers: init.headers, query });
    if (state.status !== 200) return { ok: false, status: state.status };
    const data = query.includes('GetAccounts')
      ? { accounts: state.accounts }
      : { summary: [{ summary: CASH_FLOW }] };
    return { ok: true, status: 200, json: async () => ({ data }) };
  };
  return { state, restore: () => (globalThis.fetch = real) };
}
