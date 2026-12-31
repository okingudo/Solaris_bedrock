# Solaris Bedrock

Addon de economia física para Valdória (Minecraft Bedrock).

Versão atual do addon: **1.2.8**.

## Minério do Sol
- Geração natural na superfície do Overworld durante a criação de chunks.
- Inclui superfícies naturais comuns e nevadas.
- O sistema retroativo verifica, aos poucos, chunks já carregadas próximas aos jogadores.
- Em chunks antigas, o minério é colocado no espaço de ar imediatamente acima de um bloco de terreno natural válido. Assim, o sistema não remove nem substitui o bloco do mapa.
- Cada chunk é processada uma única vez por mundo, com progresso salvo em propriedades dinâmicas.
- A verificação retroativa alcança chunks existentes à medida que elas são carregadas e visitadas; não varre regiões inteiras que nunca foram carregadas.
