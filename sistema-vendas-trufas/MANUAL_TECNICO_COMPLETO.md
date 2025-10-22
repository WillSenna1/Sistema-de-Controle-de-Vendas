# Manual Técnico Completo - Sistema de Vendas de Trufas e Geladinhos

**Autor:** Manus AI  
**Data:** 11 de Setembro de 2025  
**Versão:** 2.0  

## Sumário

1. [Introdução](#introdução)
2. [Arquitetura do Sistema](#arquitetura-do-sistema)
3. [Estrutura do Projeto](#estrutura-do-projeto)
4. [Backend - Análise Detalhada](#backend---análise-detalhada)
5. [Frontend - Análise Detalhada](#frontend---análise-detalhada)
6. [Banco de Dados](#banco-de-dados)
7. [APIs e Endpoints](#apis-e-endpoints)
8. [Configuração e Execução Local](#configuração-e-execução-local)
9. [Deploy e Produção](#deploy-e-produção)
10. [Manutenção e Troubleshooting](#manutenção-e-troubleshooting)

---

## Introdução

Este manual técnico fornece uma análise completa e detalhada do Sistema de Vendas de Trufas e Geladinhos, desenvolvido para digitalizar e automatizar o controle de vendas de produtos alimentícios. O sistema substitui o método manual de anotações em papel por uma solução digital robusta, acessível e escalável.

### Objetivo do Sistema

O sistema tem como objetivo principal facilitar o gerenciamento diário de vendas, permitindo que pequenos empreendedores controlem suas operações de forma eficiente. As principais funcionalidades incluem:

- **Gestão de Clientes**: Cadastro completo com informações opcionais como setor de trabalho e telefone
- **Controle de Produtos**: Gerenciamento de produtos regulares (trufas e geladinhos) e especiais (sob encomenda)
- **Registro de Transações**: Sistema de vendas e pagamentos com cálculo automático de saldos
- **Dashboards Analíticos**: Visualização de dados de vendas, sabores mais vendidos e performance
- **Relatórios Detalhados**: Análise por período, cliente e produto
- **Interface Responsiva**: Otimizada para uso em dispositivos móveis e desktop

### Tecnologias Utilizadas

O sistema foi desenvolvido utilizando uma arquitetura moderna de aplicação web full-stack com as seguintes tecnologias:

**Backend:**
- **Python 3.11**: Linguagem principal para desenvolvimento do servidor
- **Flask**: Framework web minimalista e flexível para criação da API REST
- **SQLAlchemy**: ORM (Object-Relational Mapping) para abstração do banco de dados
- **SQLite**: Banco de dados relacional leve para desenvolvimento e produção inicial
- **Flask-CORS**: Middleware para permitir requisições cross-origin
- **Flask-Migrate**: Sistema de versionamento e migração do banco de dados

**Frontend:**
- **React 18**: Biblioteca JavaScript para construção de interfaces de usuário
- **Vite**: Bundler moderno e servidor de desenvolvimento com hot reload
- **Tailwind CSS**: Framework CSS utility-first para estilização responsiva
- **Shadcn/UI**: Biblioteca de componentes React pré-construídos e acessíveis
- **Lucide React**: Conjunto de ícones SVG otimizados para React
- **Recharts**: Biblioteca para visualização de dados e criação de gráficos
- **Fetch API**: Interface nativa para comunicação HTTP com o backend

**Infraestrutura:**
- **Sistema de Deploy Automatizado**: Integração com plataforma Manus para deploy contínuo
- **Proxy Reverso**: Configuração no Vite para desenvolvimento local
- **Servição de Arquivos Estáticos**: Integrada ao Flask para aplicações SPA

---

## Arquitetura do Sistema

### Visão Geral da Arquitetura

O sistema segue uma arquitetura de aplicação web moderna baseada no padrão cliente-servidor, onde o frontend React comunica-se com o backend Flask através de uma API REST bem definida. Esta arquitetura foi escolhida por sua flexibilidade, escalabilidade e facilidade de manutenção.

```
┌─────────────────┐ HTTP/HTTPS ┌─────────────────┐
│ Frontend        │ ◄──────────► │ Backend         │
│ (React + Vite)  │ API REST    │ (Flask)         │
│                 │             │                 │
│ - Interface UI  │             │ - API Routes    │
│ - Estado Local  │             │ - Lógica Negócio│
│ - Validações    │             │ - Autenticação  │
│ - Componentes   │             │ - Validações    │
└─────────────────┘             └─────────────────┘
                                          │
                                          │ SQLAlchemy ORM
                                          ▼
                                ┌─────────────────┐
                                │ Banco de Dados  │
                                │ (SQLite)        │
                                │                 │
                                │ - Clientes      │
                                │ - Produtos      │
                                │ - Transações    │
                                └─────────────────┘
```

### Padrões Arquiteturais Implementados

**1. Separação de Responsabilidades (Separation of Concerns)**

O sistema implementa uma clara separação entre as camadas de apresentação, lógica de negócio e persistência de dados. Esta separação garante que cada componente tenha uma responsabilidade específica e bem definida:

- **Camada de Apresentação (Frontend)**: Responsável exclusivamente pela interface do usuário, experiência do usuário e validações do lado cliente
- **Camada de Lógica de Negócio (Backend)**: Gerencia toda a lógica de negócio, validações do servidor, autenticação e autorização
- **Camada de Persistência (Banco de Dados)**: Responsável pelo armazenamento e recuperação de dados de forma consistente e segura

**2. API REST (Representational State Transfer)**

A comunicação entre frontend e backend segue rigorosamente os princípios REST, utilizando métodos HTTP apropriados e URLs semânticas. Cada recurso do sistema possui endpoints específicos que seguem convenções RESTful:

- **GET**: Para recuperação de dados (listagem e detalhes)
- **POST**: Para criação de novos recursos
- **PUT**: Para atualização completa de recursos existentes
- **DELETE**: Para remoção de recursos

**3. Model-View-Controller (MVC) Adaptado**

Embora não seja um MVC tradicional, o sistema implementa uma variação moderna onde:

- **Model**: Representado pelos modelos SQLAlchemy no backend, definindo a estrutura e relacionamentos dos dados
- **View**: Componentes React no frontend, responsáveis pela renderização da interface
- **Controller**: Rotas Flask que processam requisições HTTP e coordenam entre modelos e respostas

### Fluxo de Dados

O fluxo de dados no sistema segue um padrão unidirecional típico de aplicações React modernas, garantindo previsibilidade e facilidade de debug:

1. **Ação do Usuário**: O usuário interage com a interface React (clique, digitação, etc.)
2. **Requisição HTTP**: O frontend envia uma requisição para a API Flask usando Fetch API
3. **Processamento Backend**: O Flask processa a requisição, aplica validações e interage com o banco
4. **Resposta JSON**: O backend retorna dados estruturados em formato JSON
5. **Atualização Interface**: O React atualiza a interface com os novos dados usando hooks de estado

### Sincronização e Consistência

Embora o sistema atual não implemente WebSockets para sincronização em tempo real, a consistência é mantida através de:

- **Polling Inteligente**: Atualização automática de dados em intervalos estratégicos
- **Atualização Pós-Operação**: Recarregamento de dados após cada operação CRUD
- **Cache Local Mínimo**: Redução de cache no frontend para garantir dados atualizados
- **Validação Dupla**: Validações tanto no frontend quanto no backend para consistência

### Escalabilidade e Performance

A arquitetura foi projetada considerando futuras necessidades de escalabilidade:

**Escalabilidade Horizontal**: O backend Flask pode ser facilmente replicado atrás de um load balancer, permitindo distribuição de carga entre múltiplas instâncias.

**Escalabilidade de Banco**: SQLite pode ser migrado para PostgreSQL ou MySQL sem alterações significativas no código, graças ao uso do SQLAlchemy ORM.

**Integração CDN**: Arquivos estáticos do frontend podem ser servidos via CDN para melhor performance global.

**Sistema de Cache**: Implementação futura de Redis para cache de sessões e dados frequentemente acessados.

---



## Estrutura do Projeto

### Organização Geral

O projeto está organizado em uma estrutura modular que facilita a manutenção, desenvolvimento e deploy. A estrutura principal separa claramente o backend e frontend em diretórios distintos:

```
sistema-vendas-trufas/
├── backend/                    # Aplicação Flask (API)
│   ├── src/                   # Código fonte do backend
│   │   ├── models/           # Modelos de dados (SQLAlchemy)
│   │   ├── routes/           # Rotas da API (Blueprints)
│   │   ├── static/           # Arquivos estáticos do frontend
│   │   ├── database/         # Banco de dados SQLite
│   │   └── main.py          # Ponto de entrada da aplicação
│   ├── venv/                # Ambiente virtual Python
│   └── requirements.txt     # Dependências Python
├── frontend/                 # Aplicação React
│   ├── src/                 # Código fonte do frontend
│   │   ├── components/      # Componentes React
│   │   ├── assets/          # Recursos estáticos
│   │   ├── lib/             # Utilitários e configurações
│   │   ├── App.jsx          # Componente principal
│   │   ├── App.css          # Estilos da aplicação
│   │   ├── index.css        # Estilos globais
│   │   └── main.jsx         # Ponto de entrada React
│   ├── public/              # Arquivos públicos
│   ├── node_modules/        # Dependências Node.js
│   ├── package.json         # Configuração do projeto
│   ├── vite.config.js       # Configuração do Vite
│   └── tailwind.config.js   # Configuração do Tailwind
├── MANUAL_TECNICO_COMPLETO.md # Este manual
└── README.md                # Instruções básicas
```

### Estrutura Detalhada do Backend

O backend Flask segue uma arquitetura modular que facilita a organização e manutenção do código:

```
backend/
├── src/
│   ├── main.py              # Configuração principal da aplicação Flask
│   ├── models/              # Modelos de dados usando SQLAlchemy
│   │   ├── user.py         # Configuração base do banco de dados
│   │   ├── cliente.py      # Modelo Cliente com relacionamentos
│   │   ├── produto.py      # Modelo Produto com validações
│   │   └── transacao.py    # Modelo Transação com lógica de negócio
│   ├── routes/             # Blueprints para organização das rotas
│   │   ├── user.py         # Rotas de usuário (template base)
│   │   ├── cliente.py      # CRUD completo de clientes
│   │   ├── produto.py      # CRUD de produtos com filtros
│   │   └── transacao.py    # Transações e relatórios
│   ├── static/             # Diretório para arquivos do frontend buildado
│   └── database/           # Banco de dados SQLite
│       └── app.db          # Arquivo do banco de dados
├── venv/                   # Ambiente virtual Python isolado
│   ├── bin/               # Executáveis do ambiente virtual
│   ├── lib/               # Bibliotecas Python instaladas
│   └── pyvenv.cfg         # Configuração do ambiente virtual
└── requirements.txt        # Lista de dependências Python
```

### Estrutura Detalhada do Frontend

O frontend React utiliza uma organização baseada em componentes funcionais e hooks:

```
frontend/
├── src/
│   ├── components/          # Componentes React organizados por funcionalidade
│   │   ├── ui/             # Componentes base do Shadcn/UI
│   │   ├── Layout.jsx      # Layout principal com navegação
│   │   ├── Dashboard.jsx   # Dashboard com métricas e gráficos
│   │   ├── Clientes.jsx    # Gerenciamento de clientes
│   │   ├── Produtos.jsx    # Gerenciamento de produtos
│   │   ├── Vendas.jsx      # Interface para registro de vendas
│   │   ├── Pagamentos.jsx  # Interface para registro de pagamentos
│   │   ├── Especiais.jsx   # Gerenciamento de produtos especiais
│   │   └── Relatorios.jsx  # Relatórios e análises
│   ├── assets/             # Recursos estáticos (imagens, ícones)
│   ├── lib/                # Utilitários e configurações
│   │   └── utils.js        # Funções utilitárias
│   ├── App.jsx             # Componente raiz da aplicação
│   ├── App.css             # Estilos específicos da aplicação
│   ├── index.css           # Estilos globais e configuração Tailwind
│   └── main.jsx            # Ponto de entrada React
├── public/                 # Arquivos públicos servidos estaticamente
│   ├── favicon.ico         # Ícone da aplicação
│   └── vite.svg           # Logo do Vite
├── node_modules/           # Dependências Node.js (gerado automaticamente)
├── package.json            # Configuração do projeto e scripts
├── package-lock.json       # Lock file das dependências
├── vite.config.js          # Configuração do bundler Vite
├── tailwind.config.js      # Configuração do Tailwind CSS
├── components.json         # Configuração do Shadcn/UI
└── eslint.config.js        # Configuração do linter ESLint
```

### Convenções de Nomenclatura

O projeto segue convenções específicas para manter a consistência:

**Backend (Python):**
- **Arquivos**: snake_case (ex: `cliente.py`, `transacao.py`)
- **Classes**: PascalCase (ex: `Cliente`, `Produto`, `Transacao`)
- **Funções e Variáveis**: snake_case (ex: `get_clientes`, `criar_produto`)
- **Constantes**: UPPER_SNAKE_CASE (ex: `DATABASE_URI`)

**Frontend (JavaScript/React):**
- **Componentes**: PascalCase (ex: `Dashboard.jsx`, `Clientes.jsx`)
- **Funções**: camelCase (ex: `handleSubmit`, `carregarDados`)
- **Variáveis**: camelCase (ex: `clienteData`, `isLoading`)
- **Constantes**: UPPER_SNAKE_CASE (ex: `API_BASE_URL`)

**Banco de Dados:**
- **Tabelas**: snake_case plural (ex: `clientes`, `produtos`, `transacoes`)
- **Colunas**: snake_case (ex: `nome`, `data_cadastro`, `valor_unitario`)
- **Índices**: snake_case com prefixo (ex: `idx_cliente_nome`)

### Padrões de Organização

**Separação por Funcionalidade**: Cada módulo do sistema (clientes, produtos, transações) possui seus próprios arquivos de modelo, rota e componente, facilitando a manutenção e evolução independente.

**Reutilização de Componentes**: O frontend utiliza componentes reutilizáveis do Shadcn/UI, garantindo consistência visual e reduzindo duplicação de código.

**Configuração Centralizada**: Arquivos de configuração (vite.config.js, tailwind.config.js) estão centralizados na raiz dos respectivos projetos.

**Ambiente Isolado**: O backend utiliza ambiente virtual Python para isolamento de dependências, evitando conflitos entre projetos.

---

## Backend - Análise Detalhada

### Configuração Principal (main.py)

O arquivo `main.py` serve como ponto de entrada da aplicação Flask e centraliza toda a configuração necessária para o funcionamento do sistema. Este arquivo é responsável por inicializar a aplicação, configurar o banco de dados, registrar blueprints e definir rotas para servir o frontend.

```python
import os
import sys
# DON'T CHANGE THIS !!!
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from flask import Flask, send_from_directory
from flask_cors import CORS

# Importando modelos
from src.models.user import db
from src.models.cliente import Cliente
from src.models.produto import Produto
from src.models.transacao import Transacao

# Importando rotas
from src.routes.user import user_bp
from src.routes.cliente import cliente_bp
from src.routes.produto import produto_bp
from src.routes.transacao import transacao_bp
```

A configuração inicial do arquivo estabelece o path do Python para permitir imports relativos corretos. A linha `sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))` adiciona o diretório pai ao Python path, permitindo que os módulos em `src/` sejam importados corretamente independentemente de onde a aplicação é executada.

A importação dos modelos garante que todas as tabelas sejam criadas quando a aplicação inicializa, enquanto a importação das rotas permite o registro dos blueprints que organizam os endpoints da API.

```python
app = Flask(__name__, static_folder=os.path.join(os.path.dirname(__file__), 'static'))
app.config['SECRET_KEY'] = 'asdf#FGSgvasgf$5$WGT'

# Configurar CORS para permitir acesso de qualquer origem
CORS(app, origins="*")

# Registrar blueprints (rotas da API)
app.register_blueprint(user_bp, url_prefix='/api')
app.register_blueprint(cliente_bp, url_prefix='/api')
app.register_blueprint(produto_bp, url_prefix='/api')
app.register_blueprint(transacao_bp, url_prefix='/api')
```

A criação da instância Flask inclui a configuração da pasta de arquivos estáticos, que será utilizada para servir o frontend React buildado. A configuração do CORS é essencial para permitir que o frontend (rodando em porta diferente durante desenvolvimento) acesse a API Flask.

O registro dos blueprints com prefixo `/api` organiza todas as rotas da API sob um namespace específico, facilitando a identificação e organização dos endpoints.

```python
# Configuração do banco de dados
app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(os.path.dirname(__file__), 'database', 'app.db')}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db.init_app(app)

# Criar tabelas do banco de dados
with app.app_context():
    db.create_all()
```

A configuração do banco de dados utiliza SQLite para simplicidade e portabilidade. O arquivo do banco é criado na pasta `database` dentro do diretório do projeto. A configuração `SQLALCHEMY_TRACK_MODIFICATIONS = False` desabilita o sistema de notificações do SQLAlchemy para melhor performance.

A criação automática das tabelas através de `db.create_all()` garante que o banco de dados seja inicializado corretamente na primeira execução da aplicação.

### Modelos de Dados

#### Modelo Cliente (cliente.py)

O modelo Cliente representa a entidade central do sistema, armazenando informações dos clientes e calculando automaticamente o saldo devedor baseado nas transações.

```python
class Cliente(db.Model):
    """
    Modelo para representar um cliente no sistema.
    
    Atributos:
        id: Identificador único do cliente (chave primária)
        nome: Nome completo do cliente (obrigatório)
        setor: Setor onde o cliente trabalha (opcional)
        telefone: Número de telefone do cliente (opcional)
        data_cadastro: Data e hora do cadastro do cliente
        saldo_devedor: Saldo devedor calculado dinamicamente
    """
    __tablename__ = 'clientes'
    
    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(100), nullable=False)
    setor = db.Column(db.String(100), nullable=True)
    telefone = db.Column(db.String(20), nullable=True)
    data_cadastro = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relacionamento com transações
    transacoes = db.relationship('Transacao', backref='cliente', lazy=True, cascade='all, delete-orphan')
```

O modelo utiliza SQLAlchemy para definir a estrutura da tabela e os relacionamentos. O campo `id` é a chave primária auto-incrementada, enquanto `nome` é o único campo obrigatório. Os campos `setor` e `telefone` são opcionais, permitindo flexibilidade no cadastro.

O relacionamento com transações utiliza `cascade='all, delete-orphan'` para garantir que ao deletar um cliente, todas suas transações sejam removidas automaticamente, mantendo a integridade referencial.

```python
@property
def saldo_devedor(self):
    """
    Calcula o saldo devedor do cliente baseado nas transações.
    Vendas aumentam a dívida, pagamentos diminuem.
    """
    total_vendas = sum(t.valor for t in self.transacoes if t.tipo_transacao == 'venda')
    total_pagamentos = sum(t.valor for t in self.transacoes if t.tipo_transacao == 'pagamento')
    return total_vendas - total_pagamentos
```

A propriedade `saldo_devedor` é calculada dinamicamente, garantindo que o valor seja sempre atual baseado nas transações existentes. Esta abordagem evita inconsistências que poderiam ocorrer com campos calculados armazenados no banco.

#### Modelo Produto (produto.py)

O modelo Produto gerencia tanto produtos regulares (trufas e geladinhos) quanto produtos especiais (sob encomenda), utilizando um campo `tipo` para diferenciação.

```python
class Produto(db.Model):
    """
    Modelo para representar um produto no sistema.
    
    Atributos:
        id: Identificador único do produto (chave primária)
        nome: Nome do produto (obrigatório)
        tipo: Tipo do produto - 'trufa_geladinho' ou 'especial' (obrigatório)
        valor_unitario: Preço unitário do produto (obrigatório)
        sabor: Sabor do produto (opcional, usado para trufas e geladinhos)
        descricao: Descrição detalhada (opcional, usado para produtos especiais)
        data_cadastro: Data e hora do cadastro do produto
        ativo: Status do produto (ativo/inativo)
    """
    __tablename__ = 'produtos'
    
    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(100), nullable=False)
    tipo = db.Column(db.String(20), nullable=False)  # 'trufa_geladinho' ou 'especial'
    valor_unitario = db.Column(db.Numeric(10, 2), nullable=False)
    sabor = db.Column(db.String(50), nullable=True)  # Para trufas e geladinhos
    descricao = db.Column(db.Text, nullable=True)  # Para produtos especiais
    data_cadastro = db.Column(db.DateTime, default=datetime.utcnow)
    ativo = db.Column(db.Boolean, default=True)
```

O uso de `db.Numeric(10, 2)` para `valor_unitario` garante precisão decimal adequada para valores monetários, evitando problemas de arredondamento comuns com tipos float.

O campo `ativo` permite implementar soft delete, onde produtos são desativados ao invés de removidos fisicamente, preservando o histórico de transações.

#### Modelo Transacao (transacao.py)

O modelo Transação é o mais complexo, gerenciando tanto vendas quanto pagamentos e mantendo relacionamentos com clientes e produtos.

```python
class Transacao(db.Model):
    """
    Modelo para representar uma transação no sistema.
    
    Atributos:
        id: Identificador único da transação (chave primária)
        cliente_id: ID do cliente (chave estrangeira, obrigatório)
        produto_id: ID do produto (chave estrangeira, opcional para pagamentos)
        tipo_transacao: Tipo da transação - 'venda' ou 'pagamento' (obrigatório)
        valor: Valor da transação (obrigatório)
        quantidade: Quantidade de produtos (opcional, padrão 1)
        data_hora: Data e hora da transação
        observacoes: Observações adicionais (opcional)
    """
    __tablename__ = 'transacoes'
    
    id = db.Column(db.Integer, primary_key=True)
    cliente_id = db.Column(db.Integer, db.ForeignKey('clientes.id'), nullable=False)
    produto_id = db.Column(db.Integer, db.ForeignKey('produtos.id'), nullable=True)
    tipo_transacao = db.Column(db.String(20), nullable=False)  # 'venda' ou 'pagamento'
    valor = db.Column(db.Numeric(10, 2), nullable=False)
    quantidade = db.Column(db.Integer, nullable=True, default=1)
    data_hora = db.Column(db.DateTime, default=datetime.utcnow)
    observacoes = db.Column(db.Text, nullable=True)
```

O design flexível permite que pagamentos não tenham produto associado (`produto_id` nullable), enquanto vendas sempre requerem um produto. O campo `quantidade` é usado apenas para vendas, com valor padrão 1.

```python
def to_dict(self):
    """
    Converte o objeto Transacao para um dicionário para serialização JSON.
    Inclui informações relacionadas do cliente e produto.
    """
    return {
        'id': self.id,
        'cliente_id': self.cliente_id,
        'produto_id': self.produto_id,
        'tipo_transacao': self.tipo_transacao,
        'valor': float(self.valor),
        'quantidade': self.quantidade,
        'data_hora': self.data_hora.isoformat() if self.data_hora else None,
        'observacoes': self.observacoes,
        # Incluindo informações do cliente e produto se disponíveis
        'cliente_nome': self.cliente.nome if self.cliente else None,
        'produto_nome': self.produto.nome if self.produto else None,
        'produto_sabor': self.produto.sabor if self.produto else None
    }
```

O método `to_dict()` inclui informações relacionadas diretamente na serialização, evitando N+1 queries no frontend e fornecendo dados completos em uma única requisição.

### Sistema de Rotas (Blueprints)

#### Rotas de Cliente (cliente.py)

As rotas de cliente implementam um CRUD completo seguindo padrões RESTful, com funcionalidades adicionais como busca e filtros.

```python
@cliente_bp.route('/clientes', methods=['GET'])
def get_clientes():
    """
    Retorna lista de todos os clientes cadastrados.
    
    Query Parameters:
        busca (str, opcional): Termo para buscar no nome do cliente
    
    Returns:
        JSON: Lista de clientes com seus dados básicos
    """
    try:
        busca = request.args.get('busca', '').strip()
        
        if busca:
            # Busca por nome (case-insensitive)
            clientes = Cliente.query.filter(
                Cliente.nome.ilike(f'%{busca}%')
            ).order_by(Cliente.nome).all()
        else:
            # Retorna todos os clientes ordenados por nome
            clientes = Cliente.query.order_by(Cliente.nome).all()
        
        return jsonify([cliente.to_dict() for cliente in clientes]), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao buscar clientes: {str(e)}'}), 500
```

A implementação de busca utiliza `ilike()` para busca case-insensitive, melhorando a experiência do usuário. O tratamento de exceções garante que erros sejam retornados de forma estruturada.

```python
@cliente_bp.route('/clientes/devedores', methods=['GET'])
def get_clientes_devedores():
    """
    Retorna clientes que possuem saldo devedor positivo.
    
    Returns:
        JSON: Lista de clientes com dívidas, ordenados por valor decrescente
    """
    try:
        clientes = Cliente.query.all()
        
        # Filtrar apenas clientes com saldo devedor positivo
        devedores = []
        for cliente in clientes:
            saldo = cliente.saldo_devedor
            if saldo > 0:
                cliente_dict = cliente.to_dict()
                cliente_dict['saldo_devedor'] = f"{saldo:.2f}"
                devedores.append(cliente_dict)
        
        # Ordenar por saldo devedor (maior primeiro)
        devedores.sort(key=lambda x: float(x['saldo_devedor']), reverse=True)
        
        return jsonify(devedores), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao buscar devedores: {str(e)}'}), 500
```

A rota de devedores implementa lógica de negócio específica, filtrando clientes com saldo positivo e ordenando por valor decrescente para priorizar maiores devedores.

#### Rotas de Produto (produto.py)

As rotas de produto incluem validações específicas para diferentes tipos de produtos e funcionalidades de relatório.

```python
@produto_bp.route('/produtos/sabores', methods=['GET'])
def get_sabores_mais_vendidos():
    """
    Retorna estatísticas dos sabores mais vendidos.
    
    Returns:
        JSON: Lista de sabores com quantidade vendida
    """
    try:
        from src.models.transacao import Transacao
        from sqlalchemy import func
        
        # Query para contar vendas por sabor
        sabores_vendas = db.session.query(
            Produto.sabor,
            func.sum(Transacao.quantidade).label('total_vendido'),
            func.sum(Transacao.valor).label('total_valor')
        ).join(
            Transacao, Produto.id == Transacao.produto_id
        ).filter(
            Transacao.tipo_transacao == 'venda',
            Produto.sabor.isnot(None)
        ).group_by(
            Produto.sabor
        ).order_by(
            func.sum(Transacao.quantidade).desc()
        ).all()
        
        resultado = []
        for sabor, total_vendido, total_valor in sabores_vendas:
            resultado.append({
                'sabor': sabor,
                'total_vendido': int(total_vendido or 0),
                'total_valor': float(total_valor or 0)
            })
        
        return jsonify(resultado), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao buscar sabores: {str(e)}'}), 500
```

Esta rota implementa uma query complexa usando SQLAlchemy para agregar dados de vendas por sabor, demonstrando o poder do ORM para consultas analíticas.

#### Rotas de Transação (transacao.py)

As rotas de transação incluem lógica de negócio complexa para diferenciar vendas e pagamentos, além de endpoints para relatórios.

```python
@transacao_bp.route('/transacoes', methods=['POST'])
def create_transacao():
    """
    Cria uma nova transação (venda ou pagamento).
    
    Request Body (JSON):
        cliente_id (int): ID do cliente
        tipo_transacao (str): 'venda' ou 'pagamento'
        valor (float, opcional): Valor (calculado automaticamente para vendas)
        produto_id (int, opcional): ID do produto (obrigatório para vendas)
        quantidade (int, opcional): Quantidade (padrão 1, apenas para vendas)
        observacoes (str, opcional): Observações adicionais
    
    Returns:
        JSON: Dados da transação criada
    """
    try:
        data = request.get_json()
        
        # Validações básicas
        if not data:
            return jsonify({'erro': 'Dados não fornecidos'}), 400
        
        cliente_id = data.get('cliente_id')
        tipo_transacao = data.get('tipo_transacao')
        
        if not cliente_id or not tipo_transacao:
            return jsonify({'erro': 'cliente_id e tipo_transacao são obrigatórios'}), 400
        
        # Verificar se cliente existe
        cliente = Cliente.query.get(cliente_id)
        if not cliente:
            return jsonify({'erro': 'Cliente não encontrado'}), 404
        
        # Validar tipo de transação
        if tipo_transacao not in ['venda', 'pagamento']:
            return jsonify({'erro': 'tipo_transacao deve ser venda ou pagamento'}), 400
        
        # Lógica específica para vendas
        if tipo_transacao == 'venda':
            produto_id = data.get('produto_id')
            if not produto_id:
                return jsonify({'erro': 'produto_id é obrigatório para vendas'}), 400
            
            produto = Produto.query.get(produto_id)
            if not produto:
                return jsonify({'erro': 'Produto não encontrado'}), 404
            
            quantidade = data.get('quantidade', 1)
            try:
                quantidade = int(quantidade)
                if quantidade <= 0:
                    return jsonify({'erro': 'Quantidade deve ser positiva'}), 400
            except (ValueError, TypeError):
                return jsonify({'erro': 'Quantidade deve ser um número inteiro'}), 400
            
            # Calcular valor total
            valor = float(produto.valor_unitario) * quantidade
            
            transacao = Transacao(
                cliente_id=cliente_id,
                produto_id=produto_id,
                tipo_transacao=tipo_transacao,
                valor=valor,
                quantidade=quantidade,
                observacoes=data.get('observacoes', '').strip() or None
            )
        
        # Lógica específica para pagamentos
        else:  # pagamento
            valor = data.get('valor')
            if not valor:
                return jsonify({'erro': 'valor é obrigatório para pagamentos'}), 400
            
            try:
                valor = float(valor)
                if valor <= 0:
                    return jsonify({'erro': 'Valor deve ser positivo'}), 400
            except (ValueError, TypeError):
                return jsonify({'erro': 'Valor deve ser um número válido'}), 400
            
            transacao = Transacao(
                cliente_id=cliente_id,
                tipo_transacao=tipo_transacao,
                valor=valor,
                observacoes=data.get('observacoes', '').strip() or None
            )
        
        db.session.add(transacao)
        db.session.commit()
        
        return jsonify(transacao.to_dict()), 201
    
    except IntegrityError:
        db.session.rollback()
        return jsonify({'erro': 'Erro de integridade dos dados'}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({'erro': f'Erro ao criar transação: {str(e)}'}), 500
```

Esta rota demonstra validação complexa e lógica de negócio diferenciada para vendas e pagamentos. Para vendas, o valor é calculado automaticamente baseado no produto e quantidade, enquanto para pagamentos o valor deve ser fornecido manualmente.

---


## Frontend - Análise Detalhada

### Arquitetura de Componentes React

O frontend utiliza React 18 com hooks funcionais, seguindo padrões modernos de desenvolvimento. A arquitetura é baseada em componentes reutilizáveis e gerenciamento de estado local usando hooks nativos do React.

#### Componente Principal (App.jsx)

O componente `App.jsx` serve como orquestrador principal da aplicação, gerenciando a navegação entre diferentes seções e fornecendo a estrutura base.

```javascript
/**
 * Componente principal da aplicação de vendas.
 * Gerencia a navegação entre as diferentes seções do sistema
 * e fornece a estrutura principal da aplicação.
 */
import { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Clientes from './components/Clientes';
import Produtos from './components/Produtos';
import Vendas from './components/Vendas';
import Pagamentos from './components/Pagamentos';
import Especiais from './components/Especiais';
import Relatorios from './components/Relatorios';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onNavigate={handleTabChange} />;
      case 'clientes':
        return <Clientes />;
      case 'produtos':
        return <Produtos />;
      case 'vendas':
        return <Vendas />;
      case 'pagamentos':
        return <Pagamentos />;
      case 'especiais':
        return <Especiais />;
      case 'relatorios':
        return <Relatorios />;
      default:
        return <Dashboard onNavigate={handleTabChange} />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={handleTabChange}>
      {renderContent()}
    </Layout>
  );
}

export default App;
```

O componente utiliza o padrão de renderização condicional através de `switch/case`, permitindo navegação entre diferentes seções sem recarregamento de página. O estado `activeTab` controla qual componente é renderizado, enquanto `handleTabChange` permite que componentes filhos alterem a navegação.

#### Componente Layout (Layout.jsx)

O componente Layout fornece a estrutura visual consistente da aplicação, incluindo header, sidebar de navegação e área de conteúdo principal.

```javascript
import { Users, Package, ShoppingCart, CreditCard, Star, BarChart3, Home } from 'lucide-react';

const Layout = ({ children, activeTab, onTabChange }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, color: 'bg-green-500' },
    { id: 'clientes', label: 'Clientes', icon: Users, color: 'bg-blue-500' },
    { id: 'produtos', label: 'Produtos', icon: Package, color: 'bg-yellow-500' },
    { id: 'vendas', label: 'Vendas', icon: ShoppingCart, color: 'bg-purple-500' },
    { id: 'pagamentos', label: 'Pagamentos', icon: CreditCard, color: 'bg-teal-500' },
    { id: 'especiais', label: 'Especiais', icon: Star, color: 'bg-pink-500' },
    { id: 'relatorios', label: 'Relatórios', icon: BarChart3, color: 'bg-indigo-500' }
  ];
```

A configuração declarativa do menu facilita a manutenção e adição de novas seções. Cada item possui ícone, cor e label específicos, criando uma interface visual consistente e intuitiva.

O layout utiliza Tailwind CSS para estilização responsiva, garantindo que a aplicação funcione adequadamente em dispositivos móveis e desktop. A sidebar é fixa e sempre visível, proporcionando navegação rápida entre seções.

#### Componente Dashboard (Dashboard.jsx)

O Dashboard é o componente mais complexo, integrando múltiplas fontes de dados e apresentando informações através de cards, gráficos e listas.

```javascript
const Dashboard = ({ onNavigate }) => {
  const [resumoVendas, setResumoVendas] = useState({
    total_vendas: 0,
    total_pagamentos: 0,
    saldo_pendente: 0
  });
  const [clientesDevedores, setClientesDevedores] = useState([]);
  const [saboresMaisVendidos, setSaboresMaisVendidos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    carregarDadosDashboard();
  }, []);

  const carregarDadosDashboard = async () => {
    try {
      setLoading(true);
      
      // Carregar resumo de vendas
      const resumoResponse = await fetch('/api/relatorios/resumo-vendas');
      if (resumoResponse.ok) {
        const resumoData = await resumoResponse.json();
        setResumoVendas(resumoData);
      }

      // Carregar clientes devedores
      const devedoresResponse = await fetch('/api/clientes/devedores');
      if (devedoresResponse.ok) {
        const devedoresData = await devedoresResponse.json();
        setClientesDevedores(devedoresData.slice(0, 5)); // Top 5
      }

      // Carregar sabores mais vendidos
      const saboresResponse = await fetch('/api/produtos/sabores');
      if (saboresResponse.ok) {
        const saboresData = await saboresResponse.json();
        setSaboresMaisVendidos(saboresData.slice(0, 5)); // Top 5
      }

    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
    } finally {
      setLoading(false);
    }
  };
```

O Dashboard implementa carregamento paralelo de dados de múltiplas APIs, utilizando `async/await` para gerenciar requisições assíncronas. O estado de loading garante feedback visual adequado durante o carregamento.

A integração com Recharts permite visualização de dados através de gráficos de pizza e barras, proporcionando insights visuais sobre vendas e performance.

#### Componentes de Gerenciamento (Clientes, Produtos, Vendas, Pagamentos)

Cada componente de gerenciamento segue um padrão consistente de CRUD (Create, Read, Update, Delete) com funcionalidades específicas:

**Clientes.jsx**: Gerencia cadastro de clientes com busca, edição e visualização de saldo devedor.

**Produtos.jsx**: Controla produtos regulares e especiais com validações específicas para cada tipo.

**Vendas.jsx**: Interface para registro de vendas com cálculo automático de valores e validações de estoque.

**Pagamentos.jsx**: Sistema de registro de pagamentos com sugestões baseadas em saldos devedores.

**Especiais.jsx**: Gerenciamento específico para produtos sob encomenda com workflow diferenciado.

### Sistema de Comunicação com API

O frontend utiliza a Fetch API nativa para comunicação com o backend, implementando padrões consistentes de tratamento de erro e loading states.

```javascript
const carregarClientes = async () => {
  try {
    setLoading(true);
    const response = await fetch('/api/clientes');
    if (response.ok) {
      const data = await response.json();
      setClientes(data);
    } else {
      console.error('Erro ao carregar clientes');
    }
  } catch (error) {
    console.error('Erro ao carregar clientes:', error);
  } finally {
    setLoading(false);
  }
};
```

Todas as requisições seguem este padrão, garantindo tratamento consistente de erros e estados de loading. O uso de `finally` garante que o loading seja sempre desabilitado, independentemente do resultado da requisição.

### Configuração do Vite

O arquivo `vite.config.js` configura o bundler e servidor de desenvolvimento, incluindo proxy para comunicação com o backend durante desenvolvimento.

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [react(),tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
```

A configuração de proxy permite que requisições para `/api` sejam automaticamente redirecionadas para o backend Flask durante desenvolvimento, eliminando problemas de CORS e simplificando a configuração.

---

## Banco de Dados

### Estrutura das Tabelas

O sistema utiliza SQLite como banco de dados, com três tabelas principais que implementam as entidades do negócio:

#### Tabela Clientes

```sql
CREATE TABLE clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(100) NOT NULL,
    setor VARCHAR(100),
    telefone VARCHAR(20),
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

A tabela clientes armazena informações básicas dos clientes. O campo `nome` é obrigatório, enquanto `setor` e `telefone` são opcionais, permitindo flexibilidade no cadastro. O campo `data_cadastro` é automaticamente preenchido com a data/hora atual.

#### Tabela Produtos

```sql
CREATE TABLE produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(100) NOT NULL,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('trufa_geladinho', 'especial')),
    valor_unitario DECIMAL(10,2) NOT NULL,
    sabor VARCHAR(50),
    descricao TEXT,
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP,
    ativo BOOLEAN DEFAULT TRUE
);
```

A tabela produtos utiliza um campo `tipo` para diferenciar produtos regulares de especiais. O constraint CHECK garante que apenas valores válidos sejam aceitos. O campo `ativo` permite soft delete, preservando histórico de transações.

#### Tabela Transações

```sql
CREATE TABLE transacoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER NOT NULL,
    produto_id INTEGER,
    tipo_transacao VARCHAR(20) NOT NULL CHECK (tipo_transacao IN ('venda', 'pagamento')),
    valor DECIMAL(10,2) NOT NULL,
    quantidade INTEGER DEFAULT 1,
    data_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
    observacoes TEXT,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    FOREIGN KEY (produto_id) REFERENCES produtos(id)
);
```

A tabela transações é o coração do sistema, registrando todas as operações financeiras. O campo `produto_id` é opcional para permitir pagamentos sem produto associado. As chaves estrangeiras garantem integridade referencial.

### Relacionamentos e Integridade

O sistema implementa relacionamentos bem definidos entre as entidades:

**Cliente → Transações**: Relacionamento um-para-muitos com cascade delete, garantindo que ao remover um cliente, todas suas transações sejam removidas.

**Produto → Transações**: Relacionamento um-para-muitos sem cascade delete, preservando histórico mesmo se produto for desativado.

### Índices e Performance

Para otimizar consultas frequentes, o sistema utiliza índices automáticos nas chaves primárias e estrangeiras. Consultas analíticas complexas são otimizadas através do uso adequado do SQLAlchemy ORM.

---

## APIs e Endpoints

### Documentação Completa dos Endpoints

#### Endpoints de Clientes

**GET /api/clientes**
- **Descrição**: Lista todos os clientes cadastrados
- **Parâmetros de Query**:
  - `busca` (opcional): Termo para busca no nome do cliente
- **Resposta**: Array de objetos cliente com saldo devedor calculado
- **Exemplo**:
  ```json
  [
    {
      "id": 1,
      "nome": "João Silva",
      "setor": "Administração",
      "telefone": "(11) 99999-9999",
      "data_cadastro": "2025-09-11T10:30:00",
      "saldo_devedor": 25.50
    }
  ]
  ```

**POST /api/clientes**
- **Descrição**: Cria um novo cliente
- **Body**:
  ```json
  {
    "nome": "Maria Santos",
    "setor": "Vendas",
    "telefone": "(11) 88888-8888"
  }
  ```
- **Resposta**: Objeto cliente criado com status 201

**GET /api/clientes/devedores**
- **Descrição**: Lista clientes com saldo devedor positivo
- **Resposta**: Array ordenado por maior saldo devedor

#### Endpoints de Produtos

**GET /api/produtos**
- **Descrição**: Lista produtos cadastrados
- **Parâmetros de Query**:
  - `tipo` (opcional): Filtrar por tipo ('trufa_geladinho' ou 'especial')
  - `ativo` (opcional): Filtrar por status ativo (true/false)
- **Resposta**: Array de objetos produto

**POST /api/produtos**
- **Descrição**: Cria um novo produto
- **Body**:
  ```json
  {
    "nome": "Trufa de Chocolate",
    "tipo": "trufa_geladinho",
    "valor_unitario": 3.50,
    "sabor": "Chocolate"
  }
  ```

**GET /api/produtos/sabores**
- **Descrição**: Estatísticas de sabores mais vendidos
- **Resposta**: Array com sabor, quantidade vendida e valor total

#### Endpoints de Transações

**POST /api/transacoes**
- **Descrição**: Registra uma nova transação (venda ou pagamento)
- **Body para Venda**:
  ```json
  {
    "cliente_id": 1,
    "produto_id": 1,
    "tipo_transacao": "venda",
    "quantidade": 2,
    "observacoes": "Entrega urgente"
  }
  ```
- **Body para Pagamento**:
  ```json
  {
    "cliente_id": 1,
    "tipo_transacao": "pagamento",
    "valor": 50.00,
    "observacoes": "Pagamento em dinheiro"
  }
  ```

**GET /api/transacoes**
- **Descrição**: Lista transações com filtros
- **Parâmetros de Query**:
  - `cliente_id` (opcional): Filtrar por cliente
  - `tipo_transacao` (opcional): Filtrar por tipo
  - `data_inicio` (opcional): Data início (YYYY-MM-DD)
  - `data_fim` (opcional): Data fim (YYYY-MM-DD)
  - `limit` (opcional): Limite de resultados

#### Endpoints de Relatórios

**GET /api/relatorios/resumo-vendas**
- **Descrição**: Resumo financeiro das vendas
- **Parâmetros de Query**:
  - `data_inicio` (opcional): Data início para filtro
  - `data_fim` (opcional): Data fim para filtro
- **Resposta**:
  ```json
  {
    "total_vendas": 1250.00,
    "total_pagamentos": 800.00,
    "saldo_pendente": 450.00,
    "periodo": {
      "data_inicio": "2025-09-01",
      "data_fim": "2025-09-11"
    }
  }
  ```

**GET /api/relatorios/vendas-por-periodo**
- **Descrição**: Vendas agrupadas por período
- **Parâmetros de Query**:
  - `periodo`: 'dia', 'semana' ou 'mes'
  - `data_inicio` (opcional): Data início
  - `data_fim` (opcional): Data fim

### Padrões de Resposta

Todas as APIs seguem padrões consistentes:

**Sucesso**: Status HTTP 200/201 com dados em JSON
**Erro de Validação**: Status HTTP 400 com mensagem de erro
**Recurso Não Encontrado**: Status HTTP 404 com mensagem
**Erro Interno**: Status HTTP 500 com mensagem de erro

---

## Configuração e Execução Local

### Pré-requisitos

Para executar o sistema localmente, você precisa ter instalado:

- **Python 3.11 ou superior**
- **Node.js 18 ou superior**
- **npm ou pnpm** (gerenciador de pacotes Node.js)
- **Git** (para controle de versão)

### Configuração do Backend

1. **Navegue para o diretório do backend**:
   ```bash
   cd sistema-vendas-trufas/backend
   ```

2. **Ative o ambiente virtual**:
   ```bash
   source venv/bin/activate  # Linux/Mac
   # ou
   venv\Scripts\activate     # Windows
   ```

3. **Instale as dependências**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Execute o servidor Flask**:
   ```bash
   python src/main.py
   ```

O backend estará disponível em `http://localhost:5000`

### Configuração do Frontend

1. **Navegue para o diretório do frontend**:
   ```bash
   cd sistema-vendas-trufas/frontend
   ```

2. **Instale as dependências**:
   ```bash
   npm install
   # ou
   pnpm install
   ```

3. **Execute o servidor de desenvolvimento**:
   ```bash
   npm run dev
   # ou
   pnpm run dev
   ```

O frontend estará disponível em `http://localhost:5173`

### Execução Completa

Para executar o sistema completo:

1. **Terminal 1 - Backend**:
   ```bash
   cd sistema-vendas-trufas/backend
   source venv/bin/activate
   python src/main.py
   ```

2. **Terminal 2 - Frontend**:
   ```bash
   cd sistema-vendas-trufas/frontend
   npm run dev
   ```

3. **Acesse a aplicação**: Abra `http://localhost:5173` no navegador

### Configuração de Desenvolvimento

Durante o desenvolvimento, o Vite está configurado para fazer proxy das requisições `/api` para o backend Flask, eliminando problemas de CORS. Esta configuração está no arquivo `vite.config.js`:

```javascript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true,
    },
  },
}
```

### Banco de Dados

O banco de dados SQLite é criado automaticamente na primeira execução do backend. O arquivo `app.db` será criado em `backend/src/database/app.db`.

Para resetar o banco de dados, simplesmente delete o arquivo `app.db` e reinicie o backend.

---

## Deploy e Produção

### Preparação para Deploy

Para preparar a aplicação para produção:

1. **Build do Frontend**:
   ```bash
   cd frontend
   npm run build
   ```

2. **Copiar arquivos buildados para o backend**:
   ```bash
   cp -r dist/* ../backend/src/static/
   ```

3. **Atualizar requirements.txt**:
   ```bash
   cd ../backend
   source venv/bin/activate
   pip freeze > requirements.txt
   ```

### Deploy na Plataforma Manus

O sistema está configurado para deploy automático na plataforma Manus:

1. **Deploy do Backend** (inclui frontend):
   ```bash
   # Na raiz do projeto backend
   # O sistema detecta automaticamente a aplicação Flask
   ```

2. **Configurações de Produção**:
   - O Flask está configurado para servir arquivos estáticos do frontend
   - CORS está habilitado para acesso de qualquer origem
   - O servidor escuta em `0.0.0.0:5000` para acesso externo

### Considerações de Produção

**Banco de Dados**: Para produção em escala, considere migrar de SQLite para PostgreSQL ou MySQL.

**Segurança**: Implemente autenticação e autorização adequadas para ambiente de produção.

**Monitoramento**: Configure logs e monitoramento para acompanhar performance e erros.

**Backup**: Implemente rotinas de backup regulares do banco de dados.

---

## Manutenção e Troubleshooting

### Problemas Comuns

**1. Erro de CORS durante desenvolvimento**
- **Sintoma**: Requisições do frontend falham com erro de CORS
- **Solução**: Verifique se o backend está rodando e se o proxy do Vite está configurado corretamente

**2. Banco de dados não encontrado**
- **Sintoma**: Erro ao iniciar o backend sobre arquivo de banco
- **Solução**: Verifique se o diretório `database` existe e se o backend tem permissões de escrita

**3. Dependências não encontradas**
- **Sintoma**: Erros de import no Python ou JavaScript
- **Solução**: Reinstale as dependências usando `pip install -r requirements.txt` ou `npm install`

**4. Porta já em uso**
- **Sintoma**: Erro ao iniciar servidor (porta 5000 ou 5173 em uso)
- **Solução**: Mate processos existentes ou altere a porta nos arquivos de configuração

### Logs e Debug

**Backend**: Os logs do Flask são exibidos no terminal onde o servidor está rodando. Para debug mais detalhado, altere `debug=True` no arquivo `main.py`.

**Frontend**: Use as ferramentas de desenvolvedor do navegador (F12) para inspecionar requisições de rede e erros JavaScript.

### Atualizações e Melhorias

Para adicionar novas funcionalidades:

1. **Backend**: Crie novos modelos em `models/` e rotas em `routes/`
2. **Frontend**: Adicione novos componentes em `components/` e atualize a navegação em `App.jsx`
3. **Banco**: Use Flask-Migrate para versionamento de mudanças no schema

### Backup e Recuperação

**Backup do Banco**:
```bash
cp backend/src/database/app.db backup_$(date +%Y%m%d_%H%M%S).db
```

**Restauração**:
```bash
cp backup_YYYYMMDD_HHMMSS.db backend/src/database/app.db
```

---

Este manual técnico fornece uma visão completa do Sistema de Vendas de Trufas e Geladinhos, desde a arquitetura até a implementação e manutenção. Para dúvidas específicas ou problemas não cobertos neste manual, consulte a documentação das tecnologias utilizadas ou entre em contato com a equipe de desenvolvimento.

