# Solaris Bedrock

Addon de economia física para Valdória (Minecraft Bedrock).

Versão atual do addon: **1.3.2**.

## Minério do Sol
- A geração retroativa funciona gradualmente nas chunks carregadas próximas aos jogadores no Overworld.
- Cada chunk é verificada uma única vez por versão do sistema, com progresso salvo em propriedades dinâmicas do mundo.
- Cada chunk recebe aleatoriamente 0, 1 ou 2 Minérios do Sol.
- O minério aparece a partir da altura Y=90, sempre exposto acima da superfície.
- As superfícies aceitas nesta versão são pedra, bloco de neve e camada de neve.
- O minério só é colocado em espaço de ar com luz máxima do céu; blocos existentes nunca são substituídos.
- A verificação alcança chunks antigas e chunks recém-geradas quando ficam carregadas perto dos jogadores.
