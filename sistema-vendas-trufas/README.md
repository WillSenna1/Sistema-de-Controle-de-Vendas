# Sistema de Vendas de Trufas e Geladinhos

Sistema completo para gerenciamento de vendas de produtos alimentícios, desenvolvido com Flask (backend) e React (frontend).

## 🚀 Início Rápido

### Pré-requisitos
- Python 3.11+
- Node.js 18+
- npm ou pnpm

### Instalação e Execução

1. **Clone o repositório**:
   ```bash
   git clone <url-do-repositorio>
   cd sistema-vendas-trufas
   ```

2. **Configure o Backend**:
   ```bash
   cd backend
   source venv/bin/activate  # Linux/Mac
   # venv\Scripts\activate   # Windows
   pip install -r requirements.txt
   python src/main.py
   ```

3. **Configure o Frontend** (novo terminal):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Acesse a aplicação**: http://localhost:5173

## 📁 Estrutura do Projeto

```
sistema-vendas-trufas/
├── backend/                 # API Flask
│   ├── src/
│   │   ├── models/         # Modelos de dados
│   │   ├── routes/         # Rotas da API
│   │   └── main.py         # Aplicação principal
│   └── requirements.txt    # Dependências Python
├── frontend/               # Interface React
│   ├── src/
│   │   ├── components/     # Componentes React
│   │   └── App.jsx         # Componente principal
│   └── package.json        # Dependências Node.js
└── MANUAL_TECNICO_COMPLETO.md  # Documentação detalhada
```

## 🔧 Funcionalidades

- ✅ Gerenciamento de clientes
- ✅ Cadastro de produtos (regulares e especiais)
- ✅ Registro de vendas e pagamentos
- ✅ Cálculo automático de saldos devedores
- ✅ Dashboard com métricas e gráficos
- ✅ Relatórios analíticos
- ✅ Interface responsiva para mobile e desktop

## 📖 Documentação

Para documentação completa, consulte o [Manual Técnico Completo](./MANUAL_TECNICO_COMPLETO.md).

## 🛠️ Tecnologias

**Backend:**
- Flask
- SQLAlchemy
- SQLite
- Flask-CORS

**Frontend:**
- React 18
- Vite
- Tailwind CSS
- Shadcn/UI
- Recharts

## 📝 API Endpoints

### Clientes
- `GET /api/clientes` - Listar clientes
- `POST /api/clientes` - Criar cliente
- `GET /api/clientes/devedores` - Clientes devedores

### Produtos
- `GET /api/produtos` - Listar produtos
- `POST /api/produtos` - Criar produto
- `GET /api/produtos/sabores` - Sabores mais vendidos

### Transações
- `GET /api/transacoes` - Listar transações
- `POST /api/transacoes` - Criar transação (venda/pagamento)

### Relatórios
- `GET /api/relatorios/resumo-vendas` - Resumo financeiro
- `GET /api/relatorios/vendas-por-periodo` - Vendas por período

## 🚀 Deploy

Para deploy em produção:

1. **Build do frontend**:
   ```bash
   cd frontend
   npm run build
   cp -r dist/* ../backend/src/static/
   ```

2. **Deploy do backend** (inclui frontend):
   ```bash
   cd backend
   # Deploy na plataforma de sua escolha
   ```

## 🐛 Troubleshooting

**Erro de CORS**: Verifique se o backend está rodando na porta 5000

**Banco não encontrado**: O SQLite é criado automaticamente na primeira execução

**Dependências**: Reinstale com `pip install -r requirements.txt` ou `npm install`

## 📄 Licença

Este projeto foi desenvolvido pela Manus AI para fins educacionais e comerciais.

---

Para mais detalhes, consulte o [Manual Técnico Completo](./MANUAL_TECNICO_COMPLETO.md).

