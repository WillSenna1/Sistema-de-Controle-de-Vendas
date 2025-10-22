# Instruções de Instalação - Sistema de Vendas de Trufas e Geladinhos

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado em seu computador:

### 1. Python 3.11 ou superior
- **Windows**: Baixe em https://python.org/downloads/
- **Mac**: Use Homebrew: `brew install python@3.11`
- **Linux**: Use o gerenciador de pacotes: `sudo apt install python3.11 python3.11-venv`

### 2. Node.js 18 ou superior
- **Todos os sistemas**: Baixe em https://nodejs.org/
- Verifique a instalação: `node --version` e `npm --version`

### 3. Editor de Código
- **VSCode** (recomendado): https://code.visualstudio.com/
- Ou qualquer editor de sua preferência

## 🚀 Instalação Passo a Passo

### Passo 1: Extrair o Projeto
1. Extraia o arquivo `sistema-vendas-trufas-completo.zip`
2. Abra o VSCode
3. Vá em `File > Open Folder` e selecione a pasta `sistema-vendas-trufas`

### Passo 2: Configurar o Backend (API)

1. **Abra um terminal no VSCode** (`Terminal > New Terminal`)

2. **Navegue para a pasta do backend**:
   ```bash
   cd backend
   ```

3. **Ative o ambiente virtual**:
   
   **No Windows**:
   ```bash
   venv\Scripts\activate
   ```
   
   **No Mac/Linux**:
   ```bash
   source venv/bin/activate
   ```

4. **Instale as dependências**:
   ```bash
   pip install -r requirements.txt
   ```

5. **Execute o backend**:
   ```bash
   python src/main.py
   ```

   ✅ **Sucesso**: Você verá uma mensagem como:
   ```
   * Running on http://0.0.0.0:5000
   * Debug mode: on
   ```

### Passo 3: Configurar o Frontend (Interface)

1. **Abra um NOVO terminal** (`Terminal > New Terminal`)

2. **Navegue para a pasta do frontend**:
   ```bash
   cd frontend
   ```

3. **Instale as dependências**:
   ```bash
   npm install
   ```
   
   ⏳ **Aguarde**: Este processo pode demorar alguns minutos

4. **Execute o frontend**:
   ```bash
   npm run dev
   ```

   ✅ **Sucesso**: Você verá uma mensagem como:
   ```
   Local:   http://localhost:5173/
   Network: http://192.168.x.x:5173/
   ```

### Passo 4: Acessar o Sistema

1. **Abra seu navegador**
2. **Acesse**: http://localhost:5173
3. **Pronto!** O sistema estará funcionando

## 🔧 Verificação da Instalação

### Teste Básico
1. Acesse o sistema no navegador
2. Vá para a seção "Clientes"
3. Tente criar um novo cliente
4. Se funcionar, a instalação está correta!

### Estrutura dos Terminais
Você deve ter **2 terminais abertos**:
- **Terminal 1**: Backend rodando (`python src/main.py`)
- **Terminal 2**: Frontend rodando (`npm run dev`)

## ❌ Problemas Comuns e Soluções

### Erro: "Python não encontrado"
**Solução**: Instale o Python 3.11+ e adicione ao PATH do sistema

### Erro: "npm não encontrado"
**Solução**: Instale o Node.js e reinicie o terminal

### Erro: "Porta 5000 já está em uso"
**Solução**: 
1. Feche outros programas que possam usar a porta 5000
2. Ou mate o processo: `lsof -ti:5000 | xargs kill -9` (Mac/Linux)

### Erro: "Porta 5173 já está em uso"
**Solução**: O Vite automaticamente usará outra porta (5174, 5175, etc.)

### Erro: "CORS" ou "Network Error"
**Solução**: 
1. Certifique-se que o backend está rodando na porta 5000
2. Verifique se não há firewall bloqueando

### Erro: "Module not found"
**Solução**: 
1. Certifique-se que o ambiente virtual está ativado
2. Reinstale as dependências: `pip install -r requirements.txt`

## 📱 Usando no Celular

Para acessar pelo celular na mesma rede:

1. **Descubra o IP do seu computador**:
   - Windows: `ipconfig`
   - Mac/Linux: `ifconfig` ou `ip addr`

2. **Acesse no celular**: `http://SEU_IP:5173`
   - Exemplo: `http://192.168.1.100:5173`

## 🛑 Como Parar o Sistema

1. **Para parar o frontend**: Pressione `Ctrl+C` no terminal do frontend
2. **Para parar o backend**: Pressione `Ctrl+C` no terminal do backend

## 🔄 Como Reiniciar

1. **Reiniciar backend**:
   ```bash
   cd backend
   source venv/bin/activate  # Mac/Linux
   # venv\Scripts\activate   # Windows
   python src/main.py
   ```

2. **Reiniciar frontend**:
   ```bash
   cd frontend
   npm run dev
   ```

## 📊 Banco de Dados

- O banco de dados SQLite é criado automaticamente
- Localização: `backend/src/database/app.db`
- Para resetar: delete o arquivo `app.db` e reinicie o backend

## 🆘 Suporte

Se encontrar problemas:

1. **Verifique os pré-requisitos** estão instalados
2. **Leia as mensagens de erro** nos terminais
3. **Consulte o Manual Técnico** (`MANUAL_TECNICO_COMPLETO.md`)
4. **Verifique se ambos os serviços** (backend e frontend) estão rodando

## 📝 Próximos Passos

Após a instalação bem-sucedida:

1. **Explore o sistema**: Cadastre clientes, produtos e faça vendas
2. **Leia a documentação**: Consulte o Manual Técnico para entender o código
3. **Personalize**: Modifique o código conforme suas necessidades
4. **Deploy**: Quando estiver pronto, faça o deploy para produção

---

**Desenvolvido por Manus AI** | **Versão 2.0** | **Setembro 2025**

