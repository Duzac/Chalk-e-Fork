# Chalk & Fork

Diário de treino e de dieta que roda no navegador, pensado para celular e computador.

## O que faz

- **Treino:** anota exercícios por dia da semana, com séries de aquecimento e válidas, carga e repetições.
- **Repetir exercício:** os exercícios já usados viram botões, preenchidos com as séries da última vez.
- **Dieta:** registra refeições em gramas e soma calorias, proteína, carboidrato e gordura.
- **Login:** tela com usuário e senha.

## Passo a passo

1. Crie sua conta na tela de login.
2. No menu, escolha **Diário de treino** ou **Minha dieta**.
3. Toque no dia da semana.
4. Anote as séries do exercício ou os alimentos com os gramas e salve.

## Como publicar

Abra o arquivo `index.html` no navegador, ou publique com o GitHub Pages:

1. No repositório, vá em **Settings > Pages**.
2. Em **Source**, escolha **Deploy from a branch**.
3. Selecione o branch `main`, a pasta `/ (root)` e salve.

Depois de alguns minutos, o GitHub mostra o endereço do site nessa mesma página.

## Limitações

- No GitHub Pages ou no arquivo local, os dados ficam só no navegador (`localStorage`). Eles não passam de um aparelho para outro, e limpar os dados do navegador apaga tudo.
- A senha é apenas uma tranca de tela. Não é autenticação segura e pode ser redefinida por quem usa o aparelho.
- O cálculo automático de alimentos fora da lista só funciona na versão hospedada no Claude. Fora dela, preencha os valores por 100 g.
- Os valores nutricionais são aproximados e não substituem a orientação de um nutricionista.

## Tecnologias

HTML, CSS e JavaScript puros, sem instalação. As fontes vêm do Google Fonts.

## Estrutura

```
chalk-and-fork/
├── index.html   # telas: login, menu, treino e dieta
├── style.css    # cores, tema claro e escuro, layout
├── script.js    # dados, login, treino e cálculo da dieta
└── README.md
```

## Créditos

Criado com a ajuda do Claude, da Anthropic.


## Instalação como aplicativo (PWA)

O projeto inclui `manifest.json`, `service-worker.js` e ícones para instalação em dispositivos compatíveis. Publique a pasta na raiz do GitHub Pages e abra o endereço HTTPS no Chrome do Android. No menu do Chrome, escolha **Instalar app** ou **Adicionar à tela inicial**.
