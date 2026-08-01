# Plugins

Dépose ici tes plugins tiers. Chaque plugin doit exporter un objet par défaut respectant le même contrat qu'une commande :

```js
export default {
  name: 'mon-plugin',
  description: 'Ce que fait le plugin',
  async execute(ctx, args) {
    // ta logique
  },
};
```

Les plugins sont chargés de manière isolée : une erreur dans un plugin ne fait jamais planter le reste du bot.
