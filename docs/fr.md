# Monarch Money

Soldes des comptes, patrimoine net et flux de trésorerie de Monarch Money dans Gladys Assistant. Lecture seule, cloud.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Monarch Money** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

- **Jeton de session** (obligatoire) : le jeton de votre session Monarch Money. Connectez-vous sur [monarchmoney.com](https://www.monarchmoney.com/) dans un navigateur, ouvrez les outils de développement, onglet _Application_ (ou _Stockage_), _Local Storage_, et copiez la valeur `token` enregistrée par l'application. Traitez-le comme un mot de passe : Gladys le garde secret et ne s'en sert que pour **lire** vos données. S'il expire, collez-en un nouveau.
- **Intervalle de rafraîchissement** : fréquence de lecture de Monarch Money (900 s par défaut, 5 minutes minimum).
- Le bouton **Tester la connexion** vérifie le jeton et indique le nombre de comptes trouvés.

## Utilisation

- Ouvrez l'onglet **Découverte** : un appareil **Monarch Money summary** (patrimoine net, actifs, passifs, revenus, dépenses et épargne du mois en cours) et un appareil par compte (son solde) sont proposés. Les comptes masqués et fermés sont ignorés.
- Le patrimoine net est les actifs moins les passifs, pour les comptes comptés dans le patrimoine net par Monarch Money. Les montants sont dans la devise de votre profil Monarch.

## Scènes et tableaux de bord

- **Déclencheurs** : _Solde d'un compte modifié_ et _Patrimoine net modifié_, avec un filtre hausse/baisse et les montants nouveau, précédent et variation en variables. Ils se déclenchent quand un rafraîchissement voit une valeur différente (pas à la première lecture).
- **Action** : _Actualiser Monarch Money_ lit les données tout de suite et renvoie le nombre de comptes et le patrimoine net.
- **Widget** : _Vue d'ensemble financière_ montre le patrimoine net, les revenus, les dépenses, le taux d'épargne, l'état de la connexion et un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-monarch-money/issues). Cette intégration n'est pas affiliée à Monarch Money.
