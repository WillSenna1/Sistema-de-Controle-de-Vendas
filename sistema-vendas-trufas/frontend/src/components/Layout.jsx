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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-xl font-bold text-gray-900">
                  Sistema de Vendas - Trufas & Geladinhos
                </h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <nav className="w-64 bg-white shadow-sm min-h-screen">
          <div className="p-4">
            <ul className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => onTabChange(item.id)}
                      className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors duration-200 ${
                        isActive
                          ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-700'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <div className={`p-2 rounded-lg mr-3 ${isActive ? 'bg-blue-100' : item.color}`}>
                        <Icon className={`h-5 w-5 ${isActive ? 'text-blue-700' : 'text-white'}`} />
                      </div>
                      <span className="font-medium">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;

