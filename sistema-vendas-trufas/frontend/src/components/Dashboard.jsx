import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Users, 
  Package, 
  ShoppingCart, 
  CreditCard, 
  TrendingUp, 
  AlertCircle, 
  RefreshCw,
  PieChart as PieChartIcon,
  BarChart3
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const Dashboard = ({ onNavigate }) => {
  const [dashboardData, setDashboardData] = useState({
    resumoVendas: {
      total_vendas: 0,
      total_pagamentos: 0,
      saldo_pendente: 0
    },
    clientesDevedores: [],
    saboresMaisVendidos: [],
    vendasPorMes: [],
    trufasMaisVendidas: [],
    geladinhosMaisVendidos: []
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    carregarDadosDashboard();
  }, []);

  const carregarDadosDashboard = async () => {
  try {
    setLoading(true);
    setRefreshing(true);

    // Fazer todas as requisições em paralelo
    const responses = await Promise.all([
      fetch('/api/relatorios/resumo-vendas'),
      fetch('/api/clientes/devedores'),
      fetch('/api/produtos/sabores-mais-vendidos?tipo=trufa'),
      fetch('/api/produtos/sabores-mais-vendidos?tipo=geladinho'),
      fetch('/api/relatorios/vendas-por-mes'),
      fetch('/api/produtos/sabores-mais-vendidos')
    ]);

    // Processar cada resposta individualmente
    const [
      resumoResponse,
      devedoresResponse,
      trufasResponse,
      geladinhosResponse,
      vendasMesResponse,
      saboresResponse
    ] = responses;

    // Processar resumo de vendas
    if (resumoResponse.ok) {
      try {
        const resumoData = await resumoResponse.clone().json();
        setDashboardData(prev => ({...prev, resumoVendas: resumoData}));
      } catch (error) {
        console.error('Erro ao processar resumo:', error);
      }
    }

    // Processar clientes devedores
    if (devedoresResponse.ok) {
      try {
        const devedoresData = await devedoresResponse.clone().json();
        setDashboardData(prev => ({...prev, clientesDevedores: devedoresData.slice(0, 5)}));
      } catch (error) {
        console.error('Erro ao processar devedores:', error);
      }
    }

    // Processar trufas mais vendidas
    if (trufasResponse.ok) {
      try {
        const trufasData = await trufasResponse.clone().json();
        setDashboardData(prev => ({...prev, trufasMaisVendidas: trufasData}));
      } catch (error) {
        console.error('Erro ao processar trufas:', error);
      }
    }

    // Processar geladinhos mais vendidos
    if (geladinhosResponse.ok) {
      try {
        const geladinhosData = await geladinhosResponse.clone().json();
        setDashboardData(prev => ({...prev, geladinhosMaisVendidos: geladinhosData}));
      } catch (error) {
        console.error('Erro ao processar geladinhos:', error);
      }
    }

    // Processar vendas por mês
    if (vendasMesResponse.ok) {
      try {
        const vendasMesData = await vendasMesResponse.clone().json();
        setDashboardData(prev => ({...prev, vendasPorMes: vendasMesData}));
      } catch (error) {
        console.error('Erro ao processar vendas por mês:', error);
      }
    }

    // Processar sabores mais vendidos
    if (saboresResponse.ok) {
      try {
        const saboresData = await saboresResponse.clone().json();
        setDashboardData(prev => ({...prev, saboresMaisVendidos: saboresData}));
      } catch (error) {
        console.error('Erro ao processar sabores:', error);
      }
    }

  } catch (error) {
    console.error('Erro ao carregar dados do dashboard:', error);
  } finally {
    setLoading(false);
    setRefreshing(false);
  }
};
  

  const formatarMoeda = (valor) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  };

  const cards = [
    {
      title: 'Total de Vendas',
      value: formatarMoeda(dashboardData.resumoVendas.total_vendas),
      description: 'Vendas realizadas',
      icon: ShoppingCart,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Total de Pagamentos',
      value: formatarMoeda(dashboardData.resumoVendas.total_pagamentos),
      description: 'Pagamentos recebidos',
      icon: CreditCard,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Saldo Pendente',
      value: formatarMoeda(dashboardData.resumoVendas.saldo_pendente),
      description: 'A receber dos clientes',
      icon: TrendingUp,
      color: 'text-amber-600',
      bgColor: 'bg-amber-100'
    },
    {
      title: 'Clientes Devedores',
      value: dashboardData.clientesDevedores.length,
      description: 'Com saldo em aberto',
      icon: AlertCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    }
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading) {
    return (
      <div className="space-y-6 p-6">
        <div className="flex justify-between items-center">
          <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-10 rounded-md" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((item) => (
            <Card key={item}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-10 rounded-lg" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-7 w-28 mb-2" />
                <Skeleton className="h-3 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-40 mb-1" />
              <Skeleton className="h-4 w-56" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <Skeleton className="h-6 w-40 mb-1" />
                <Skeleton className="h-4 w-56" />
              </div>
              <Skeleton className="h-8 w-20" />
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((item) => (
                  <Skeleton key={item} className="h-16 w-full" />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-gray-600">Visão geral do sistema de vendas</p>
        </div>
        <Button 
          onClick={carregarDadosDashboard} 
          disabled={refreshing}
          variant="outline" 
          size="sm"
          className="flex items-center gap-2"
        >
          {refreshing ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Atualizar
        </Button>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Card key={index} className="hover:shadow-lg transition-shadow duration-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {card.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${card.bgColor}`}>
                  <Icon className={`h-5 w-5 ${card.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">{card.value}</div>
                <p className="text-xs text-gray-500 mt-1">{card.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Gráficos e Listas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sabores Mais Vendidos */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5" />
              Sabores Mais Vendidos
            </CardTitle>
            <CardDescription>Top 5 sabores por quantidade vendida</CardDescription>
          </CardHeader>
          <CardContent>
            {dashboardData.saboresMaisVendidos.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dashboardData.saboresMaisVendidos}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      nameKey="name"
                    >
                      {dashboardData.saboresMaisVendidos.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} unidades`, 'Quantidade']} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Nenhum dado de vendas disponível
              </div>
            )}
          </CardContent>
        </Card>

        {/* Clientes Devedores */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Maiores Devedores</CardTitle>
              <CardDescription>Top 5 clientes com maior saldo devedor</CardDescription>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => onNavigate('clientes')}
            >
              Ver Todos
            </Button>
          </CardHeader>
          <CardContent>
            {dashboardData.clientesDevedores.length > 0 ? (
              <div className="space-y-3">
                {dashboardData.clientesDevedores.map((cliente, index) => (
                  <div 
                    key={cliente.id || index} 
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{cliente.nome}</p>
                      {cliente.setor && (
                        <p className="text-sm text-gray-500 truncate">{cliente.setor}</p>
                      )}
                    </div>
                    <div className="text-right ml-4">
                      <p className="font-bold text-red-600 whitespace-nowrap">
                        {formatarMoeda(parseFloat(cliente.saldo_devedor))}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Nenhum cliente devedor
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Gráficos de Trufas e Geladinhos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trufas Mais Vendidas */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5" />
              Trufas Mais Vendidas
            </CardTitle>
            <CardDescription>Top 5 trufas por quantidade vendida</CardDescription>
          </CardHeader>
          <CardContent>
            {dashboardData.trufasMaisVendidas && dashboardData.trufasMaisVendidas.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dashboardData.trufasMaisVendidas}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      nameKey="name"
                    >
                      {dashboardData.trufasMaisVendidas.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} unidades`, 'Quantidade']} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Nenhum dado de trufas disponível
              </div>
            )}
          </CardContent>
        </Card>

        {/* Geladinhos Mais Vendidos */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5" />
              Geladinhos Mais Vendidos
            </CardTitle>
            <CardDescription>Top 5 geladinhos por quantidade vendida</CardDescription>
          </CardHeader>
          <CardContent>
            {dashboardData.geladinhosMaisVendidos && dashboardData.geladinhosMaisVendidos.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dashboardData.geladinhosMaisVendidos}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      nameKey="name"
                    >
                      {dashboardData.geladinhosMaisVendidos.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} unidades`, 'Quantidade']} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Nenhum dado de geladinhos disponível
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Gráfico de Vendas Mensais */}
      {dashboardData.vendasPorMes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Vendas Mensais
            </CardTitle>
            <CardDescription>Evolução das vendas nos últimos meses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboardData.vendasPorMes}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mes" />
                  <YAxis />
                  <Tooltip formatter={(value) => [formatarMoeda(value), 'Total de Vendas']} />
                  <Legend />
                  <Bar dataKey="total" name="Total de Vendas" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Ações Rápidas */}
      <Card>
        <CardHeader>
          <CardTitle>Ações Rápidas</CardTitle>
          <CardDescription>Acesso rápido às principais funcionalidades</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button 
              onClick={() => onNavigate('clientes')} 
              className="h-20 flex flex-col items-center justify-center space-y-2 p-2"
              variant="outline"
            >
              <Users className="h-6 w-6" />
              <span className="text-sm">Clientes</span>
            </Button>
            <Button 
              onClick={() => onNavigate('produtos')} 
              className="h-20 flex flex-col items-center justify-center space-y-2 p-2"
              variant="outline"
            >
              <Package className="h-6 w-6" />
              <span className="text-sm">Produtos</span>
            </Button>
            <Button 
              onClick={() => onNavigate('vendas')} 
              className="h-20 flex flex-col items-center justify-center space-y-2 p-2"
              variant="outline"
            >
              <ShoppingCart className="h-6 w-6" />
              <span className="text-sm">Nova Venda</span>
            </Button>
            <Button 
              onClick={() => onNavigate('pagamentos')} 
              className="h-20 flex flex-col items-center justify-center space-y-2 p-2"
              variant="outline"
            >
              <CreditCard className="h-6 w-6" />
              <span className="text-sm">Pagamento</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;