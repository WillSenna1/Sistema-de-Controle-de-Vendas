import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { BarChart3, TrendingUp, Calendar, Download } from 'lucide-react';

// Funções de formatação
const formatarNumero = (numero) => {
  if (numero === null || numero === undefined) return '0';
  return new Intl.NumberFormat('pt-BR').format(numero);
};

const formatarMoeda = (valor) => {
  if (valor === null || valor === undefined) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valor);
};

const Relatorios = () => {
  const [loading, setLoading] = useState(true);
  const [resumoVendas, setResumoVendas] = useState({
    total_vendas: 0,
    total_pagamentos: 0,
    saldo_pendente: 0
  });
  const [saboresMaisVendidos, setSaboresMaisVendidos] = useState([]);
  const [vendasPorPeriodo, setVendasPorPeriodo] = useState([]);
  const [clientesDevedores, setClientesDevedores] = useState([]);
  const [trufasMaisVendidas, setTrufasMaisVendidas] = useState([]);
  const [geladinhosMaisVendidos, setGeladinhosMaisVendidos] = useState([]);
  const [vendasPorMes, setVendasPorMes] = useState([]);
  const [vendasMesResponse, setVendasMesResponse] = useState([]);
  const [filtros, setFiltros] = useState({
    data_inicio: '',
    data_fim: '',
    periodo: 'dia'
  });

  useEffect(() => {
    carregarDados();
  }, []);

  useEffect(() => {
    if (filtros.data_inicio || filtros.data_fim) {
      carregarDadosComFiltro();
    }
  }, [filtros]);

  const carregarDados = async () => {
  try {
    setLoading(true);
    
    // Carregar resumo de vendas
    const resumoResponse = await fetch('/api/relatorios/resumo-vendas');
    if (resumoResponse.ok) {
      const resumoData = await resumoResponse.json();
      setResumoVendas(resumoData);
    }

    // Carregar sabores mais vendidos (geral)
    const saboresResponse = await fetch('/api/produtos/sabores-mais-vendidos');
    if (saboresResponse.ok) {
      const saboresData = await saboresResponse.json();
      // Converter para o formato esperado pelo gráfico
      const saboresFormatados = saboresData.map(item => ({
        sabor: item.name,
        total_vendido: item.value
      }));
      setSaboresMaisVendidos(saboresFormatados);
    }

    // Carregar geladinhos mais vendidos
    const geladinhosResponse = await fetch('/api/produtos/sabores-mais-vendidos?tipo=geladinho');
    if (geladinhosResponse.ok) {
      const geladinhosData = await geladinhosResponse.json();
      const geladinhosFormatados = geladinhosData.map(item => ({
        sabor: item.name,
        total_vendido: item.value
      }));
      setGeladinhosMaisVendidos(geladinhosFormatados);
    }

    //carregar vendas por mês
    const vendasPorMesResponse = await fetch('/api/relatorios/vendas-por-periodo?periodo=mes');
    if (vendasPorMesResponse.ok) {
      const vendasPorMesData = await vendasPorMesResponse.json();
      setVendasPorMes(vendasPorMesData);
    }

    // Carregar vendas por mês
    const vendasMesResponse = await fetch('/api/relatorios/vendas-por-periodo?periodo=mes');
    if (vendasMesResponse.ok) {
      const vendasMesData = await vendasMesResponse.json();
      setVendasPorMes(vendasMesData);
    }

    // Carregar trufas mais vendidas
    const trufasResponse = await fetch('/api/produtos/sabores-mais-vendidos?tipo=trufa');
    if (trufasResponse.ok) {
      const trufasData = await trufasResponse.json();
      const trufasFormatadas = trufasData.map(item => ({
        sabor: item.name,
        total_vendido: item.value
      }));
      setTrufasMaisVendidas(trufasFormatadas);
    }

    // Carregar vendas por período
    const vendasResponse = await fetch('/api/relatorios/vendas-por-periodo?periodo=mes');
    if (vendasResponse.ok) {
      const vendasData = await vendasResponse.json();
      setVendasPorPeriodo(vendasData);
    }

    // Carregar clientes devedores
    const devedoresResponse = await fetch('/api/clientes/devedores');
    if (devedoresResponse.ok) {
      const devedoresData = await devedoresResponse.json();
      setClientesDevedores(devedoresData);
    }

  } catch (error) {
    console.error('Erro ao carregar dados:', error);
  } finally {
    setLoading(false);
  }
};


  const carregarDadosComFiltro = async () => {
    try {
      const params = new URLSearchParams();
      if (filtros.data_inicio) params.append('data_inicio', filtros.data_inicio);
      if (filtros.data_fim) params.append('data_fim', filtros.data_fim);

      // Carregar resumo com filtro
      const resumoResponse = await fetch(`/api/relatorios/resumo-vendas?${params}`);
      if (resumoResponse.ok) {
        const resumoData = await resumoResponse.json();
        setResumoVendas(resumoData);
      }

      // Carregar vendas por período com filtro
      params.append('periodo', filtros.periodo);
      const vendasResponse = await fetch(`/api/relatorios/vendas-por-periodo?${params}`);
      if (vendasResponse.ok) {
        const vendasData = await vendasResponse.json();
        setVendasPorPeriodo(vendasData);
      }

    } catch (error) {
      console.error('Erro ao carregar dados com filtro:', error);
    }
  };

  const handleFiltroChange = (name, value) => {
    setFiltros(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const limparFiltros = () => {
    setFiltros({
      data_inicio: '',
      data_fim: '',
      periodo: 'dia'
    });
    carregarDados();
  };

  const exportarRelatorio = () => {
    // Implementação básica de exportação
    const dados = {
      resumo: resumoVendas,
      sabores: saboresMaisVendidos,
      vendas_periodo: vendasPorPeriodo,
      devedores: clientesDevedores,
      filtros: filtros,
      data_geracao: new Date().toISOString()
    };

    const dataStr = JSON.stringify(dados, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-vendas-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando relatórios...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Relatórios</h2>
          <p className="text-gray-600">Análise de vendas e performance</p>
        </div>
        <Button onClick={exportarRelatorio} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Exportar
        </Button>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="data_inicio">Data Início</Label>
              <Input
                id="data_inicio"
                type="date"
                value={filtros.data_inicio}
                onChange={(e) => handleFiltroChange('data_inicio', e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="data_fim">Data Fim</Label>
              <Input
                id="data_fim"
                type="date"
                value={filtros.data_fim}
                onChange={(e) => handleFiltroChange('data_fim', e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="periodo">Período</Label>
              <Select value={filtros.periodo} onValueChange={(value) => handleFiltroChange('periodo', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dia">Por Dia</SelectItem>
                  <SelectItem value="semana">Por Semana</SelectItem>
                  <SelectItem value="mes">Por Mês</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button variant="outline" onClick={limparFiltros} className="w-full">
                Limpar Filtros
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Vendas</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatarMoeda(resumoVendas.total_vendas)}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {filtros.data_inicio || filtros.data_fim ? 'Período filtrado' : 'Total geral'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Pagamentos</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatarMoeda(resumoVendas.total_pagamentos)}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {filtros.data_inicio || filtros.data_fim ? 'Período filtrado' : 'Total geral'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo Pendente</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {formatarMoeda(resumoVendas.saldo_pendente)}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              A receber dos clientes
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Vendas por Período */}
        <Card>
          <CardHeader>
            <CardTitle>Vendas por {filtros.periodo === 'dia' ? 'Dia' : filtros.periodo === 'semana' ? 'Semana' : 'Mês'}</CardTitle>
            <CardDescription>
              Evolução das vendas no período selecionado
            </CardDescription>
          </CardHeader>
          <CardContent>
            {vendasPorPeriodo.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={vendasPorPeriodo}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="periodo" 
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip 
                    formatter={(value, name) => [
                      `${formatarMoeda(value)}`, 
                      name === 'total_vendas' ? 'Vendas' : name
                    ]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="total_vendas" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    dot={{ fill: '#8884d8' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Nenhum dado de vendas disponível para o período
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sabores Mais Vendidos */}
<Card>
  <CardHeader>
    <CardTitle>Sabores Mais Vendidos</CardTitle>
    <CardDescription>
      Distribuição de vendas por sabor
    </CardDescription>
  </CardHeader>
  <CardContent>
    {saboresMaisVendidos.length > 0 ? (
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={saboresMaisVendidos}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ sabor, total_vendido }) => `${sabor}: ${formatarNumero(total_vendido)}`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="total_vendido"
          >
            {saboresMaisVendidos.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => [`${formatarNumero(value)} unidades`, 'Quantidade']} />
        </PieChart>
      </ResponsiveContainer>
    ) : (
      <div className="text-center py-8 text-gray-500">
        Nenhum dado de sabores disponível
      </div>
    )}
  </CardContent>
</Card>

        {/* Trufas Mais Vendidas */}
        <Card>
          <CardHeader>
            <CardTitle>Trufas Mais Vendidas</CardTitle>
            <CardDescription>Distribuição de vendas de trufas por sabor</CardDescription>
          </CardHeader>
          <CardContent>
            {trufasMaisVendidas.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={trufasMaisVendidas}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="sabor" 
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip 
                    formatter={(value, name) => [
                      `${formatarNumero(value)} unidades`, 
                      'Quantidade Vendida'
                    ]}
                  />
                  <Bar 
                    dataKey="total_vendido" 
                    name="Quantidade Vendida"
                    fill="#8884d8" 
                  />
                </BarChart>
              </ResponsiveContainer>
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
            <CardTitle>Geladinhos Mais Vendidos</CardTitle>
            <CardDescription>Distribuição de vendas de geladinhos por sabor</CardDescription>
          </CardHeader>
          <CardContent>
            {geladinhosMaisVendidos.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={geladinhosMaisVendidos}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="sabor" 
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip 
                    formatter={(value, name) => [
                      `${formatarNumero(value)} unidades`, 
                      'Quantidade Vendida'
                    ]}
                  />
                  <Bar 
                    dataKey="total_vendido" 
                    name="Quantidade Vendida"
                    fill="#00C49F" 
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Nenhum dado de geladinhos disponível
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Tabela de Clientes Devedores */}
      <Card>
        <CardHeader>
          <CardTitle>Maiores Devedores</CardTitle>
          <CardDescription>
            Clientes com maior saldo devedor
          </CardDescription>
        </CardHeader>
        <CardContent>
          {clientesDevedores.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Cliente</th>
                    <th className="text-left py-2">Setor</th>
                    <th className="text-left py-2">Telefone</th>
                    <th className="text-right py-2">Saldo Devedor</th>
                  </tr>
                </thead>
                <tbody>
                  {clientesDevedores.slice(0, 10).map((cliente) => (
                    <tr key={cliente.id} className="border-b hover:bg-gray-50">
                      <td className="py-2 font-medium">{cliente.nome}</td>
                      <td className="py-2 text-gray-600">{cliente.setor || '-'}</td>
                      <td className="py-2 text-gray-600">{cliente.telefone || '-'}</td>
                      <td className="py-2 text-right font-bold text-red-600">
                        {formatarMoeda(parseFloat(cliente.saldo_devedor))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {clientesDevedores.length > 10 && (
                <p className="text-sm text-gray-500 text-center mt-4">
                  E mais {clientesDevedores.length - 10} clientes devedores...
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhum cliente devedor
              </h3>
              <p className="text-gray-500">
                Todos os clientes estão em dia com os pagamentos
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Relatorios;