# Controle de Gastos

Aplicativo mobile para registrar receitas e despesas e acompanhar o saldo do mês, feito com React Native + Expo.

Trabalho Final de **Desenvolvimento para Dispositivos Móveis** — Faculdade Senac Criciúma, 2026.2
Professor: Fabricio Junior · Aluno: Joao

## O problema que o app resolve

Quem não anota os gastos costuma chegar ao fim do mês sem saber para onde o dinheiro foi. O Controle de Gastos permite registrar cada receita e despesa em poucos toques, mostra o saldo do mês e compara o gasto de cada categoria (alimentação, transporte, lazer etc.) com um limite definido pelo próprio usuário.

Os dados ficam salvos também no aparelho, então a lista continua disponível mesmo sem conexão com o servidor.

## Telas

1. **Início:** saldo do mês (receitas, despesas e saldo) e lista de transações com filtro. Puxar para baixo atualiza; tocar em um item abre os detalhes.
2. **Nova transação:** formulário de cadastro (descrito abaixo).
3. **Detalhes:** mostra os dados da transação e permite editar ou excluir.
4. **Resumo:** gasto por categoria no mês, com barra de progresso em relação ao limite de cada uma.
5. **Configurações:** tema, moeda exibida e limpeza do cache local.

## Formulário principal (Nova transação)

| Campo | Tipo | Regra |
|---|---|---|
| Descrição | texto | obrigatório, mínimo 3 caracteres |
| Valor | numérico | obrigatório, maior que zero |
| Categoria | seletor | obrigatório (opções vêm da API) |
| Data | texto com máscara | obrigatória, data válida (DD/MM/AAAA) |
| Tipo | switch | despesa ou receita |
| Observação | texto longo | opcional, até 150 caracteres |

Campos inválidos ficam destacados com a mensagem de erro abaixo. O envio só ocorre com tudo válido, o botão mostra carregamento durante a requisição, e o resultado é informado por alerta (sucesso ou erro de comunicação).

## Tecnologias

- React Native + Expo (TypeScript), expo-router
- Axios para as requisições HTTP
- json-server como API fake
- expo-sqlite (cache de transações e limites por categoria)
- AsyncStorage (preferências)
- @react-native-picker/picker

## Como rodar

### Pré-requisitos

- Node.js 20 ou superior
- Celular com o app **Expo Go** (ou emulador Android / simulador iOS)
- Celular e computador na **mesma rede Wi-Fi** (no caso do celular físico)

### 1. Instalar as dependências

```bash
git clone https://github.com/JVsalvan/controle-gastos-app
cd controle-gastos
npm install
```

### 2. Subir a API (json-server)

Em um terminal separado, na pasta do projeto:

```bash
npm run api
```

Teste no navegador: `http://localhost:3000/categories` deve listar as categorias.

### 3. Configurar o endereço da API

```bash
cp .env.example .env
```

Edite o `.env` com o IP do seu computador na rede local:

```
EXPO_PUBLIC_API_URL=http://192.168.0.10:3000
```

Como descobrir o IP: `ipconfig` (Windows) ou `ip a` / `ifconfig` (Linux/macOS).

- Emulador Android: use `http://10.0.2.2:3000`.
- Simulador iOS: `http://localhost:3000` funciona.
- Celular físico: **não** use `localhost`, use o IP da máquina.
- Se o firewall perguntar, permita o acesso à porta 3000.

### 4. Iniciar o app

```bash
npx expo start
```

Escaneie o QR code com o Expo Go (Android) ou com a câmera do celular (iOS). Para emulador, pressione `a` (Android) ou `i` (iOS) no terminal. Se alterar o `.env`, reinicie com `npx expo start -c`.

## Rotas da API

| Método | Rota | Uso |
|---|---|---|
| GET | `/transactions` | listar transações |
| GET | `/transactions/:id` | detalhes |
| POST | `/transactions` | criar |
| PUT | `/transactions/:id` | editar |
| DELETE | `/transactions/:id` | excluir |
| GET | `/categories` | categorias do formulário |

## Persistência de dados

- **API (json-server):** fonte principal das transações e das categorias.
- **SQLite:** cópia local das transações (usada quando a API está fora do ar) e limites mensais por categoria. Valores guardados em centavos.
- **AsyncStorage:** tema, moeda e mês selecionado.

## Problemas comuns

| Sintoma | Solução |
|---|---|
| "Network Error" no app | conferir se o json-server está rodando com `--host 0.0.0.0` e se o IP no `.env` está correto |
| Lista vazia no celular, mas funciona no navegador | firewall bloqueando a porta 3000, ou celular em outra rede |
| Mudou o `.env` e nada mudou | reiniciar com `npx expo start -c` |

## Estrutura do projeto

```
src/
  app/          telas e rotas (expo-router)
  components/   componentes reutilizáveis
  services/     cliente Axios e chamadas da API
  db/           schema e repositórios SQLite
  storage/      AsyncStorage
  hooks/        hooks próprios
  utils/        dinheiro, datas e validadores
  theme/        cores e espaçamentos
api/db.json     dados do json-server
```
