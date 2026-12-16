// -----------------------------------------------------------------------------
// Minimal client of the Monarch Money GraphQL API (cloud, read-only).
//
// Monarch has no official public API: the web app talks to this GraphQL
// endpoint with the session token of the user ("Authorization: Token ..."),
// which is what the integration asks for in its configuration. Only reads are
// made, never a mutation. The token is never logged.
// -----------------------------------------------------------------------------

export const API_URL = 'https://api.monarch.com/graphql';

const ACCOUNTS_QUERY = `query GetAccounts {
  accounts {
    id
    displayName
    currentBalance
    isAsset
    isHidden
    includeInNetWorth
    deactivatedAt
    displayLastUpdatedAt
    type { name display }
    institution { name }
  }
}`;

const CASH_FLOW_QUERY = `query Web_GetCashFlowPage($filters: TransactionFilterInput) {
  summary: aggregates(filters: $filters, fillEmptyValues: true) {
    summary { sumIncome sumExpense savings savingsRate }
  }
}`;

const round2 = (value) => Math.round(value * 100) / 100;
const asNumber = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);

/**
 * Send one GraphQL request. Throws a short, token-free message on failure.
 */
export async function graphql(token, query, variables = {}) {
  if (!token) {
    throw new Error('Monarch Money token is missing');
  }
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Token ${token}`,
      'Content-Type': 'application/json',
      'Client-Platform': 'web',
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(20_000),
  });
  if (response.status === 401 || response.status === 403) {
    throw new Error('Monarch Money refused the token (expired or invalid)');
  }
  if (!response.ok) {
    throw new Error(`Monarch Money HTTP ${response.status}`);
  }
  const body = await response.json();
  if (body.errors?.length) {
    throw new Error(`Monarch Money error: ${body.errors[0].message ?? 'unknown'}`);
  }
  return body.data;
}

/** First and last day (YYYY-MM-DD) of the month of `now`, in UTC. */
export function monthRange(now = new Date()) {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const day = (date) => date.toISOString().slice(0, 10);
  return {
    startDate: day(new Date(Date.UTC(year, month, 1))),
    endDate: day(new Date(Date.UTC(year, month + 1, 0))),
  };
}

/**
 * Fetch everything the integration publishes, in one snapshot: the visible
 * accounts, the net worth (assets minus liabilities, from the accounts counted
 * in it) and the cash flow of the current month.
 */
export async function fetchSnapshot(token, now = new Date()) {
  const [accountsData, cashFlowData] = await Promise.all([
    graphql(token, ACCOUNTS_QUERY),
    graphql(token, CASH_FLOW_QUERY, { filters: monthRange(now) }),
  ]);

  const accounts = (accountsData?.accounts ?? [])
    .filter((account) => !account.isHidden && !account.deactivatedAt)
    .map((account) => ({
      id: String(account.id),
      name: account.displayName,
      institution: account.institution?.name ?? null,
      type: account.type?.display ?? account.type?.name ?? null,
      isAsset: Boolean(account.isAsset),
      inNetWorth: account.includeInNetWorth !== false,
      balance: round2(asNumber(account.currentBalance)),
      updatedAt: account.displayLastUpdatedAt ?? null,
    }));

  // Liabilities are reported negative by Monarch: count their size.
  let assets = 0;
  let liabilities = 0;
  for (const account of accounts.filter((a) => a.inNetWorth)) {
    if (account.isAsset) {
      assets += account.balance;
    } else {
      liabilities += Math.abs(account.balance);
    }
  }

  const cashFlow = cashFlowData?.summary?.[0]?.summary ?? {};
  const income = asNumber(cashFlow.sumIncome);
  // Monarch reports the expenses as a negative sum.
  const expenses = Math.abs(asNumber(cashFlow.sumExpense));

  return {
    fetchedAt: now.toISOString(),
    accounts,
    assets: round2(assets),
    liabilities: round2(liabilities),
    netWorth: round2(assets - liabilities),
    income: round2(income),
    expenses: round2(expenses),
    savings: round2(asNumber(cashFlow.savings)),
    savingsRate: round2(asNumber(cashFlow.savingsRate) * 100),
  };
}

// One request burst serves every device polled in the same minute.
const CACHE_TTL_MS = 120_000;
let cache = null;

/**
 * Cached snapshot (2 minutes), or a fresh one with `{ force: true }`.
 */
export async function getSnapshot(config, { force = false } = {}) {
  const now = Date.now();
  if (!force && cache && cache.token === config.token && now - cache.at < CACHE_TTL_MS) {
    return cache.snapshot;
  }
  const snapshot = await fetchSnapshot(config.token, new Date(now));
  cache = { token: config.token, at: now, snapshot };
  return snapshot;
}

/** Forget the cached snapshot (tests, token change). */
export function clearSnapshotCache() {
  cache = null;
}
