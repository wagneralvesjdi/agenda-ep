# agenda-ep

Agenda inteligente da Engenharia de Processos: prioridades P1/P2/P3, alerta de conflitos, planejamento automático, Gantt, horas por atividade e relatórios.

App: https://wagneralvesjdi.github.io/agenda-ep/

- Os dados do time ficam no Firebase (projeto agenda-engenharia), protegidos por login e pelas regras em `firestore.rules`.
- `firebase-config.js` não contém senha: é a identificação pública do projeto.
- A cada versão nova, troque o número em `sw.js` (`CACHE_NAME`) para o app avisar "Nova versão disponível".
