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

