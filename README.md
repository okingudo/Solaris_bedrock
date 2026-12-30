# Solaris Bedrock

Addon de moeda física para Valdória (Minecraft Bedrock).

## Recursos
- Moeda física única: Solaris (`solaris:coin`).
- Saldo calculado pelas moedas no inventário.
- Transferência entre jogadores online.
- Emissão e remoção por administradores autorizados.
- A moeda é um item físico; não existe saldo virtual separado.

## Comandos
- `!solaris ajuda`
- `!solaris saldo`
- `!solaris pagar <jogador> <quantia>`
- `!solaris dar <jogador> <quantia>` (administrador)
- `!solaris tirar <jogador> <quantia>` (administrador)

Para autorizar um administrador, execute no jogo:
`/tag NOME_DO_JOGADOR add solaris_admin`

## Limite de pilha
O componente oficial `minecraft:max_stack_size` do Bedrock aceita no máximo 64. A versão atual mantém esse limite por slot. Não promete 1.000 por espaço porque isso não é suportado pelo componente padrão.

## Instalação e teste
Ative o Behavior Pack e seu Resource Pack no mundo. O script usa `@minecraft/server` 2.0.0. Teste primeiro em uma cópia do mundo.

## Próximas etapas
- Testar no Bedrock 1.26.x.
- Gerar pacote `.mcaddon`.
- Validar ícone e funcionamento dos comandos.
