import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { CreditCard, Check, AlertCircle, Search } from 'lucide-react';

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

const Pagamentos = () => {
  const [clientes, setClientes] = useState([]);
  const [clientesDevedores, setClientesDevedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [formData, setFormData] = useState({
    cliente_id: '',
    valor: '',
    observacoes: ''
  });
  const [clienteSelecionado, setClienteSelecionado] = useState(null);
  const [pesquisaCliente, setPesquisaCliente] = useState('');

  // Função para converter saldo para número com segurança
  const parseSaldoDevedor = (saldo) => {
    if (saldo === null || saldo === undefined) return 0;
    if (typeof saldo === 'number') return saldo;
    if (typeof saldo === 'string') {
      const parsed = parseFloat(saldo);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  };

  // Filtrar clientes baseado na pesquisa
  const clientesFiltrados = clientes.filter(cliente =>
    cliente.nome.toLowerCase().includes(pesquisaCliente.toLowerCase()) ||
    (cliente.setor && cliente.setor.toLowerCase().includes(pesquisaCliente.toLowerCase()))
  );

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      setLoading(true);
      
      // Carregar todos os clientes
      const clientesResponse = await fetch('/api/clientes');
      if (clientesResponse.ok) {
        const clientesData = await clientesResponse.json();
        setClientes(clientesData);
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Se selecionou um cliente, buscar seus detalhes
    if (name === 'cliente_id' && value) {
      const cliente = clientes.find(c => c.id.toString() === value);
      setClienteSelecionado(cliente);
      setPesquisaCliente(''); // Limpar pesquisa após seleção
    } else if (name === 'cliente_id' && !value) {
      setClienteSelecionado(null);
    }
  };

  const preencherSaldoTotal = () => {
    if (clienteSelecionado) {
      const saldo = parseSaldoDevedor(clienteSelecionado.saldo_devedor);
      if (saldo > 0) {
        setFormData(prev => ({
          ...prev,
          valor: saldo.toFixed(2)
        }));
      }
    }
  };

  const registrarPagamento = async () => {
    try {
      if (!formData.cliente_id) {
        alert('Selecione um cliente');
        return;
      }

      if (!formData.valor || parseFloat(formData.valor) <= 0) {
        alert('Valor deve ser maior que zero');
        return;
      }

      setSalvando(true);

      const response = await fetch('/api/transacoes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cliente_id: parseInt(formData.cliente_id),
          tipo_transacao: 'pagamento',
          valor: parseFloat(formData.valor),
          observacoes: formData.observacoes.trim() || null
        }),
      });

      if (response.ok) {
        // Limpar formulário
        setFormData({
          cliente_id: '',
          valor: '',
          observacoes: ''
        });
        setClienteSelecionado(null);
        setPesquisaCliente('');
        
        // Recarregar dados para atualizar saldos
        await carregarDados();
        
        alert('Pagamento registrado com sucesso!');
      } else {
        const errorData = await response.json();
        alert(errorData.erro || 'Erro ao registrar pagamento');
      }
    } catch (error) {
      console.error('Erro ao registrar pagamento:', error);
      alert('Erro ao registrar pagamento');
    } finally {
      setSalvando(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando dados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Registrar Pagamento</h2>
        <p className="text-gray-600">Registre um pagamento recebido de cliente</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Formulário de Pagamento */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CreditCard className="h-5 w-5 mr-2" />
              Dados do Pagamento
            </CardTitle>
            <CardDescription>
              Preencha as informações do pagamento abaixo
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Cliente */}
            <div className="grid gap-2">
              <Label htmlFor="cliente">Cliente *</Label>
              <Select value={formData.cliente_id?.toString() || ''} onValueChange={(value) => handleSelectChange('cliente_id', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o cliente" />
                </SelectTrigger>
                <SelectContent className="max-h-80">
                  {/* Barra de pesquisa */}
                  <div className="p-2 border-b">
                    <div className="relative">
                      <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                      <Input
                        placeholder="Pesquisar cliente..."
                        value={pesquisaCliente}
                        onChange={(e) => setPesquisaCliente(e.target.value)}
                        className="pl-8"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  </div>
                  
                  {/* Lista de clientes filtrados */}
                  <div className="max-h-60 overflow-y-auto">
                    {clientesFiltrados.length > 0 ? (
                      clientesFiltrados.map((cliente) => (
                        <SelectItem key={cliente.id} value={cliente.id.toString()}>
                          <div className="flex flex-col">
                            <span className="font-medium">{cliente.nome} {cliente.setor ? `(${cliente.setor})` : ''}</span>
                            {parseSaldoDevedor(cliente.saldo_devedor) > 0 && (
                              <span className="text-red-600 text-xs">
                                Deve: {formatarMoeda(parseSaldoDevedor(cliente.saldo_devedor))}
                              </span>
                            )}
                          </div>
                        </SelectItem>
                      ))
                    ) : (
                      <div className="p-2 text-center text-gray-500">
                        Nenhum cliente encontrado
                      </div>
                    )}
                  </div>
                </SelectContent>
              </Select>
            </div>

            {/* Valor */}
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="valor">Valor *</Label>
                {clienteSelecionado && parseSaldoDevedor(clienteSelecionado.saldo_devedor) > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={preencherSaldoTotal}
                    className="text-xs"
                  >
                    Pagar total
                  </Button>
                )}
              </div>
              <Input
                id="valor"
                name="valor"
                type="number"
                step="0.01"
                min="0"
                value={formData.valor}
                onChange={handleInputChange}
                placeholder="0,00"
              />
            </div>

            {/* Observações */}
            <div className="grid gap-2">
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea
                id="observacoes"
                name="observacoes"
                value={formData.observacoes}
                onChange={handleInputChange}
                placeholder="Observações adicionais (opcional)"
                rows={3}
              />
            </div>

            {/* Botão de Salvar */}
            <Button 
              onClick={registrarPagamento} 
              disabled={salvando}
              className="w-full"
            >
              {salvando ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Processando...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Registrar Pagamento
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Resumo do Pagamento */}
        <div className="space-y-6">
          {/* Resumo */}
          <Card>
            <CardHeader>
              <CardTitle>Resumo do Pagamento</CardTitle>
              <CardDescription>
                Confira os detalhes antes de finalizar
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Cliente Selecionado */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Cliente</h4>
                {clienteSelecionado ? (
                  <div>
                    <p className="font-medium">{clienteSelecionado.nome}</p>
                    {clienteSelecionado.setor && (
                      <p className="text-sm text-gray-500">{clienteSelecionado.setor}</p>
                    )}
                    <p className="text-sm text-gray-500">
                      Saldo atual: <span className={parseSaldoDevedor(clienteSelecionado.saldo_devedor) > 0 ? 'text-red-600' : 'text-green-600'}>
                        {formatarMoeda(parseSaldoDevedor(clienteSelecionado.saldo_devedor))}
                      </span>
                    </p>
                  </div>
                ) : (
                  <p className="text-gray-500">Nenhum cliente selecionado</p>
                )}
              </div>

              {/* Valor do Pagamento */}
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900">Valor do Pagamento:</span>
                  <span className="text-lg font-bold text-green-600">
                    {formData.valor ? formatarMoeda(parseFloat(formData.valor)) : 'R$ 0,00'}
                  </span>
                </div>
                {clienteSelecionado && formData.valor && (
                  <div className="mt-2 pt-2 border-t border-green-200">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-700">Saldo após pagamento:</span>
                      <span className={`font-medium ${
                        (parseSaldoDevedor(clienteSelecionado.saldo_devedor) - parseFloat(formData.valor)) > 0 
                          ? 'text-red-600' 
                          : 'text-green-600'
                      }`}>
                        {formatarMoeda(parseSaldoDevedor(clienteSelecionado.saldo_devedor) - parseFloat(formData.valor))}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Observações */}
              {formData.observacoes && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Observações</h4>
                  <p className="text-sm text-gray-700">{formData.observacoes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Lista de Clientes Devedores */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertCircle className="h-5 w-5 mr-2 text-orange-500" />
                Clientes Devedores
              </CardTitle>
              <CardDescription>
                Clientes com saldo em aberto
              </CardDescription>
            </CardHeader>
            <CardContent>
              {clientesDevedores.length > 0 ? (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {clientesDevedores.slice(0, 10).map((cliente) => (
                    <div 
                      key={cliente.id} 
                      className="flex items-center justify-between p-2 bg-red-50 rounded-lg cursor-pointer hover:bg-red-100 transition-colors"
                      onClick={() => handleSelectChange('cliente_id', cliente.id.toString())}
                    >
                      <div>
                        <p className="font-medium text-gray-900">{cliente.nome}</p>
                        {cliente.setor && (
                          <p className="text-xs text-gray-500">{cliente.setor}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-red-600">
                          {formatarMoeda(parseSaldoDevedor(cliente.saldo_devedor))}
                        </p>
                      </div>
                    </div>
                  ))}
                  {clientesDevedores.length > 10 && (
                    <p className="text-sm text-gray-500 text-center pt-2">
                      E mais {clientesDevedores.length - 10} clientes...
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-gray-500">Nenhum cliente devedor</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Pagamentos;