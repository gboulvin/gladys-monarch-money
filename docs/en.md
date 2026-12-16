# Monarch Money

Monarch Money personal finance: account balances, net worth, cash flow in Gladys Assistant. Read-only, cloud.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Monarch Money** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

- **Session token** (required): the token of your Monarch Money session. Sign in to [monarchmoney.com](https://www.monarchmoney.com/) in a browser, open the developer tools, then the _Application_ (or _Storage_) tab, _Local Storage_, and copy the `token` value stored by the app. Treat it like a password: it is kept secret by Gladys and only used to **read** your data. If it expires, paste a new one.
- **Refresh interval**: how often Monarch Money is read (900 s by default, 5 minutes minimum).
- Use the **Test the connection** button to check the token: it tells how many accounts were found.

## Usage

- Open the **Discovery** tab: a **Monarch Money summary** device (net worth, assets, liabilities, income, expenses and savings of the current month) and one device per account (its balance) are offered. Hidden and closed accounts are skipped.
- Net worth is assets minus liabilities, for the accounts counted in the net worth by Monarch Money. Amounts are in the currency of your Monarch profile.

## Scenes and dashboards

- **Triggers**: _Account balance changed_ and _Net worth changed_, with an increase/decrease filter and the new, previous and changed amounts as variables. They fire when a refresh sees a different value (not on the first read).
- **Action**: _Refresh Monarch Money_ reads the data now and returns the number of accounts and the net worth.
- **Widget**: _Finance overview_ shows net worth, income, expenses, savings rate, the connection state and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-monarch-money/issues). This integration is not affiliated with Monarch Money.
