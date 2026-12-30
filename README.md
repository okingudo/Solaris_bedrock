# Solaris Bedrock

Addon de moeda física para o servidor Valdória (Minecraft Bedrock).

## Estado atual
- Item customizado: `solaris:coin`
- Nome exibido: Solaris
- Textura própria em pixel art
- Um único tipo de moeda

## Limite de pilha
O Minecraft Bedrock limita o componente oficial `minecraft:max_stack_size` a 64 itens por espaço. Por isso, esta primeira versão usa 64 por slot. O pedido de 1.000 por espaço fica registrado como requisito, mas não é possível configurá-lo diretamente no item sem uma solução alternativa que precisará ser testada no jogo.

## Instalação
Copie as pastas `behavior_pack` e `resource_pack` para as pastas de packs do mundo, ou compacte-as em um arquivo .mcaddon para importar.

## Próximas etapas
1. Testar o item no Bedrock 1.26.x.
2. Implementar transferência entre jogadores.
3. Implementar comandos administrativos para emitir e remover Solaris.
4. Adicionar persistência e consulta de saldo, se necessário.
