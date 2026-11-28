# Plugins

Dépose ici tes plugins tiers. Chaque plugin doit exporter un objet par défaut respectant le même contrat qu'une commande :

```js
export default {
  name: 'mon-plugin',
  aliases: ['mp'],           // optionnel
  category: 'plugins',       // optionnel (défaut : "plugins")
  description: 'Ce que fait le plugin',
  async execute(ctx, args) {
    // ta logique
  },
};
```

Les plugins sont chargés au démarrage et ajoutés au registre de commandes via `!menu`, aux côtés des commandes natives. **Une commande native garde toujours la priorité** si un plugin utilise le même nom ou alias.

Les plugins sont chargés et exécutés de manière isolée : une erreur dans un plugin (chargement ou exécution) est journalisée et n'affecte jamais le reste du bot.
