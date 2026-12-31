# Solaris Bedrock

Addon de economia física para Valdória (Minecraft Bedrock).

Versão atual do addon: **1.2.6**.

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
- Geração na superfície do Overworld: o recurso procura a superfície do terreno e encaixa o minério no bloco superficial permitido, deixando-o exposto ao céu.
- Pode aparecer em superfícies de grama, terra, pedra, granito, diorito, andesito, areia, cascalho e neve (camada de neve, bloco de neve e neve fofa).
- A geração natural ocorre durante a criação de chunks. Em mundos já existentes, chunks que já foram gerados não recebem minério retroativamente; é necessário gerar terreno novo ou usar um sistema separado de atualização de chunks.
- A geração usa feature rules e o recurso `minecraft:snap_to_surface_feature` (formato 1.26.50).

## Observações
- Somente o rei deve fabricar Solaris segundo as regras de Valdória; o addon disponibiliza a receita no jogo, mas não consegue impor sozinho a autorização por jogador.
- O addon não possui banco virtual nem transferências remotas. A Solaris continua sendo um item físico.
- O Bedrock limita pilhas de itens a 64 por slot.

## Instalação
Ative o Behavior Pack e o Resource Pack no mundo. Para testar a geração natural, crie um mundo de teste ou explore chunks ainda não gerados em um mundo existente.
