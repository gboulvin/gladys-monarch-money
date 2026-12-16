# Monarch Money

Saldos, patrimonio neto y flujo de caja de Monarch Money en Gladys Assistant. Solo lectura, nube.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Monarch Money** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

- **Token de sesión** (obligatorio): el token de su sesión de Monarch Money. Inicie sesión en [monarchmoney.com](https://www.monarchmoney.com/) en un navegador, abra las herramientas de desarrollo, la pestaña _Application_ (o _Almacenamiento_), _Local Storage_, y copie el valor `token` guardado por la aplicación. Trátelo como una contraseña: Gladys lo mantiene secreto y solo lo usa para **leer** sus datos. Si caduca, pegue uno nuevo.
- **Intervalo de actualización**: frecuencia de lectura de Monarch Money (900 s por defecto, mínimo 5 minutos).
- El botón **Probar la conexión** comprueba el token e indica cuántas cuentas se encontraron.

## Uso

- Abra la pestaña **Descubrimiento**: se ofrecen un dispositivo **Monarch Money summary** (patrimonio neto, activos, pasivos, ingresos, gastos y ahorro del mes en curso) y un dispositivo por cuenta (su saldo). Las cuentas ocultas y cerradas se omiten.
- El patrimonio neto es activos menos pasivos, para las cuentas que Monarch Money cuenta en el patrimonio neto. Los importes están en la moneda de su perfil de Monarch.

## Escenas y paneles

- **Disparadores**: _Saldo de una cuenta modificado_ y _Patrimonio neto modificado_, con un filtro de aumento/disminución y los importes nuevo, anterior y variación como variables. Se disparan cuando una actualización ve un valor distinto (no en la primera lectura).
- **Acción**: _Actualizar Monarch Money_ lee los datos ahora y devuelve el número de cuentas y el patrimonio neto.
- **Widget**: _Resumen financiero_ muestra patrimonio neto, ingresos, gastos, tasa de ahorro, el estado de la conexión y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra un issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-monarch-money/issues). Esta integración no está afiliada a Monarch Money.
