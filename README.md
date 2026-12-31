# Solaris Bedrock

Addon de economia física para Valdória (Minecraft Bedrock).

## Moeda
- Solaris: item físico `solaris:coin`.
- Receita na bancada: 3 Pepitas do Sol + 1 Pepita de ouro, na disposição:
  `XX`
  `XY`
  (X = Pepita do Sol; Y = Pepita de ouro).
- Limite de pilha da moeda: 64.

## Minério do Sol
- Bloco natural: `solaris:solar_ore`.
- Ao minerar, dropa 1 Minério do Sol bruto.
- O Minério do Sol bruto pode ser fundido em forno ou alto-forno para obter 1 Pepita do Sol.
- O minério tenta gerar raramente no Overworld a partir de Y=131, em pequenos veios, acompanhado por tentativas de minério de ouro.
- A geração usa feature rules do Bedrock; em mundos já existentes, só chunks novos gerados depois de ativar o addon podem receber o minério.
- Ative o experimento **Criação de biomas personalizados / Custom Biomes** nas configurações do mundo para permitir features e feature rules.

## Observações
- Somente o rei deve fabricar Solaris segundo as regras de Valdória; o addon disponibiliza a receita no jogo, mas não consegue impor sozinho a autorização por jogador.
- O addon não possui banco virtual nem transferências remotas. A Solaris continua sendo um item físico.
- O Bedrock limita pilhas de itens a 64 por slot.

## Instalação
Ative o Behavior Pack e o Resource Pack no mundo. Para testar geração natural, crie um mundo de teste ou explore chunks ainda não gerados em um mundo existente.
