# Chalk & Fork

Diário de treino e alimentação, publicado como site estático e instalável como **PWA (Progressive Web App)**.

## Acessar o site

Depois de ativar o GitHub Pages, abra o endereço publicado pelo repositório. Normalmente, ele terá este formato:

`https://SEU-USUARIO.github.io/chalk-and-fork/`

Troque `SEU-USUARIO` pelo seu nome de usuário do GitHub.

## Instalar como aplicativo

O Chalk & Fork pode ser instalado pelo navegador compatível. É necessário abrir o site publicado pelo endereço HTTPS (não pelo arquivo `index.html` salvo no computador).

### Android (Chrome)

1. Abra o Google Chrome no celular.
2. Acesse o endereço do Chalk & Fork publicado no GitHub Pages.
3. Toque no menu de três pontos (⋮).
4. Escolha **Instalar app**. Em algumas versões do Chrome, a opção pode aparecer como **Adicionar à tela inicial**.
5. Confirme em **Instalar** ou **Adicionar**.
6. O ícone Chalk & Fork aparecerá na tela inicial ou na lista de aplicativos.

Se a opção não aparecer, atualize a página, confirme que está usando HTTPS e tente novamente pelo Chrome.

### iPhone (Safari)

1. Abra o Safari no iPhone.
2. Acesse o endereço do Chalk & Fork publicado no GitHub Pages.
3. Toque no botão **Compartilhar** (quadrado com uma seta para cima).
4. Role as opções e escolha **Adicionar à Tela de Início**.
5. Confirme o nome **Chalk & Fork** e toque em **Adicionar**.
6. O ícone aparecerá na tela inicial.

No iPhone, faça esse processo pelo Safari. A opção pode não aparecer da mesma forma em outros navegadores.

### Computador (Chrome ou Edge)

1. Abra o site publicado no Google Chrome ou Microsoft Edge.
2. Procure o ícone **Instalar** na barra de endereço (geralmente um monitor com uma seta ou símbolo de instalação).
3. Clique em **Instalar** e confirme.
4. O Chalk & Fork será aberto em uma janela própria e poderá ser iniciado pelo menu Iniciar, pela pesquisa de aplicativos ou pelo lançador do navegador.

Se o ícone de instalação não aparecer:
- No Chrome, abra o menu de três pontos (⋮) e procure **Transmitir, salvar e compartilhar → Instalar página como app** ou uma opção semelhante.
- No Edge, abra o menu de três pontos (⋯) e procure **Aplicativos → Instalar este site como aplicativo**.

A disponibilidade e o nome exato das opções podem variar conforme a versão do navegador e do sistema operacional.

## Estrutura do projeto

```text
chalk-and-fork/
├── index.html
├── style.css
├── script.js
├── manifest.json
├── service-worker.js
├── README.md
└── icons/
    ├── icon-192.png
    ├── icon-512.png
    └── icon-maskable-512.png
```

- `index.html`: página principal.
- `style.css`: estilos e layout.
- `script.js`: funcionalidades do site.
- `manifest.json`: nome, ícones e configurações de instalação do PWA.
- `service-worker.js`: cache dos arquivos para recursos básicos offline.
- `icons/`: ícones usados pelo navegador e pelo aplicativo instalado.

## Publicação no GitHub Pages

1. Envie todos os arquivos e a pasta `icons/` para a raiz do repositório.
2. No GitHub, abra **Settings → Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**.
4. Escolha a branch `main` e a pasta `/ (root)`.
5. Salve e aguarde a publicação.

Depois de qualquer atualização, pode levar alguns instantes para o GitHub Pages e o cache do navegador refletirem a nova versão.

## Observação sobre os dados

Os dados gravados pelo site usando `localStorage` ficam armazenados no navegador e no aparelho em que foram cadastrados. Instalar o PWA em outro dispositivo não sincroniza automaticamente os dados entre eles. Para sincronização entre celular e computador, será necessário integrar uma solução de autenticação e banco de dados.
