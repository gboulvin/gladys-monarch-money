// -----------------------------------------------------------------------------
// Dashboard widgets (manifest `widgets`). `get` returns a declarative content
// (value tiles bound to device features are LIVE; status rows are computed),
// `action` handles the taps on its buttons.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { getSnapshot } from './monarch.js';
import { refreshAll } from './devices/index.js';
import { summary, FEATURE } from './devices/summary.js';

const logger = createLogger({ name: 'widgets' });

export const FINANCE_OVERVIEW_WIDGET = 'finance_overview';
const ACTIONS = { REFRESH: 'refresh' };

const label = (en, fr, de, es) => ({ en, fr, de, es });

function tile(gladys, featureKey, text, icon) {
  return {
    type: 'value',
    label: text,
    icon,
    device_feature: summary.featureExternalId(gladys, featureKey),
  };
}

export const WIDGETS = {
  [FINANCE_OVERVIEW_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${FINANCE_OVERVIEW_WIDGET}`);
      let status;
      try {
        const snapshot = await getSnapshot(config);
        status = [
          {
            label: label('Connection', 'Connexion', 'Verbindung', 'Conexión'),
            icon: 'cloud',
            value: label('Connected', 'Connecté', 'Verbunden', 'Conectado'),
            color: WIDGET_COLORS.SUCCESS,
          },
          {
            label: label('Accounts', 'Comptes', 'Konten', 'Cuentas'),
            icon: 'credit-card',
            value: String(snapshot.accounts.length),
            color: WIDGET_COLORS.NEUTRAL,
          },
          {
            label: label('Savings rate', "Taux d'épargne", 'Sparquote', 'Tasa de ahorro'),
            icon: 'piggy-bank',
            value: `${snapshot.savingsRate} %`,
            color: snapshot.savingsRate >= 0 ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.WARNING,
          },
        ];
      } catch (err) {
        logger.warn(`Widget content without data: ${err.message}`);
        status = [
          {
            label: label('Connection', 'Connexion', 'Verbindung', 'Conexión'),
            icon: 'cloud-off',
            value: label('Unavailable', 'Indisponible', 'Nicht verfügbar', 'No disponible'),
            color: WIDGET_COLORS.DANGER,
          },
        ];
      }
      return {
        ttl_seconds: 300,
        components: [
          tile(
            gladys,
            FEATURE.NET_WORTH,
            label('Net worth', 'Patrimoine net', 'Nettovermögen', 'Patrimonio neto'),
            'landmark',
          ),
          tile(
            gladys,
            FEATURE.INCOME,
            label('Income', 'Revenus', 'Einnahmen', 'Ingresos'),
            'trending-up',
          ),
          tile(
            gladys,
            FEATURE.EXPENSES,
            label('Expenses', 'Dépenses', 'Ausgaben', 'Gastos'),
            'trending-down',
          ),
          { type: 'status', items: status },
          {
            type: 'button',
            label: label('Refresh now', 'Actualiser', 'Jetzt aktualisieren', 'Actualizar ahora'),
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH, params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${FINANCE_OVERVIEW_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        await refreshAll(gladys, config);
        return label(
          'Data refreshed.',
          'Données actualisées.',
          'Daten aktualisiert.',
          'Datos actualizados.',
        );
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now (config or connection change). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
