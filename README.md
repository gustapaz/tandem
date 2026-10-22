# Tandem

**Projetos no mesmo ritmo.** Um workspace de um estúdio criativo, com uma interface leve para transformar ideias em próximos passos.

[Abrir demonstração](https://gustapaz.github.io/tandem/)

![Visão geral do Tandem](docs/dashboard.png)

## Experimente

- Dashboard com indicadores calculados a partir das tarefas, prioridades pessoais e progresso dos projetos.
- Projetos com nome, descrição, cor e prazo; criação, edição e exclusão com confirmação.
- Kanban com quatro situações, arraste pelo ícone de pontos e reordenação. Uma alternativa por teclado está disponível no seletor de situação do editor e na lista.
- Visualização em lista, busca sem distinção de acentos e filtros por projeto, responsável, prioridade e situação.
- Editor de tarefas com descrição, checklist, comentários locais, prazo e etiqueta.
- Histórico de atividades, exportação JSON e restauração do exemplo.
- Persistência no dispositivo, recuperação de dados inválidos e aviso quando o navegador não permite salvar.

![Quadro Kanban](docs/kanban.png)

## Stack e decisões

Angular 22, TypeScript 6, Angular CDK e CSS. Componentes standalone, signals para o estado derivado e rotas carregadas sob demanda. A navegação usa hash para funcionar com refresh no GitHub Pages. O build ajusta a base para `/tandem/`.

Fonte Inter variável hospedada com o próprio site, ícones SVG locais e ilustrações feitas em CSS. Nenhuma imagem ou fonte depende de CDN. Layout adaptável, movimento reduzido, links de salto, rótulos, foco visível e diálogos nativos com foco restaurado.

## Dados fictícios e privacidade

Este projeto é exclusivamente front-end. Os três projetos, 22 tarefas e quatro integrantes iniciais são fictícios. Não há autenticação, servidor de aplicação, API, banco, analytics nem sincronização entre dispositivos. Os comentários são anotações locais e não enviam mensagens a pessoas reais.

O estado fica na chave `tandem-workspace` do localStorage. Limpar os dados do site remove as alterações. As datas iniciais são relativas ao dia de abertura do exemplo. Use conteúdo fictício: o navegador não é um cofre para informações sensíveis. A exportação gera um JSON local; não há importação. A hospedagem do GitHub Pages está sujeita à [política de privacidade do GitHub](https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement).

## Executar

Requer Node.js 24 ou superior e npm.

```sh
npm ci
npm start
npm test
npm run build
```

`npm start` abre o servidor de desenvolvimento na porta padrão do Angular, normalmente 4200. A saída de produção está em `dist/tandem/browser`. Para prévia estática:

```sh
npx vite preview --outDir dist/tandem/browser --base /tandem/ --port 5180
```

O workflow de Pages instala as dependências pelo lockfile, executa os testes, gera o build e publica o artefato estático. Hospedagem e ferramentas gratuitas, sem faturamento ou serviços externos de aplicação.

## Validação

Seis testes com o runner nativo do Node verificam restauração de dados, referências inválidas, IDs duplicados, enums, busca/filtros, progresso e prazos. Build de produção validado. Inspeção manual no navegador em 320, 390, 768 e 1440 pixels: criação/edição/exclusão de projetos e tarefas, arraste entre colunas, checklist, comentários, persistência após refresh, busca, estados vazios, histórico, exportação e reset. Teclado: ciclo de foco no menu móvel, Escape e retorno de foco dos diálogos. As tabelas mantêm rolagem horizontal em sua própria região nas telas pequenas.

Não foram medidos escores Lighthouse nem realizada auditoria completa com leitores de tela. Os metadados e títulos estão configurados, mas este é um app estático interativo que requer JavaScript.

## Licença

Código, ilustrações CSS e ícones: [MIT](LICENSE), Gustavo Paz. A fonte Inter é distribuída sob [SIL Open Font License 1.1](docs/INTER-OFL.txt). Licenças das dependências são preservadas pelo build no arquivo `3rdpartylicenses.txt`.
