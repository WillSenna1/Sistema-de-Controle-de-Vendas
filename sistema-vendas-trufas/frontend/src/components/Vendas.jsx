import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ShoppingCart, Check, Search } from 'lucide-react';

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

const Vendas = () => {
  const [clientes, setClientes] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [formData, setFormData] = useState({
    cliente_id: '',
    produto_id: '',
    quantidade: 1,
    observacoes: ''
  });
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);
  const [pesquisaCliente, setPesquisaCliente] = useState('');
  const [pesquisaProduto, setPesquisaProduto] = useState('');

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      setLoading(true);
      
      // Carregar clientes
      const clientesResponse = await fetch('/api/clientes');
      if (clientesResponse.ok) {
        const clientesData = await clientesResponse.json();
        setClientes(clientesData);
      }

      // Carregar produtos ativos
      const produtosResponse = await fetch('/api/produtos?ativo=true');
      if (produtosResponse.ok) {
        const produtosData = await produtosResponse.json();
        setProdutos(produtosData);
      }

    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filtrar clientes baseado na pesquisa
  const clientesFiltrados = clientes.filter(cliente =>
    cliente.nome.toLowerCase().includes(pesquisaCliente.toLowerCase()) ||
    (cliente.setor && cliente.setor.toLowerCase().includes(pesquisaCliente.toLowerCase()))
  );

  // Filtrar produtos baseado na pesquisa
  const produtosFiltrados = produtos.filter(produto =>
    produto.nome.toLowerCase().includes(pesquisaProduto.toLowerCase()) ||
    (produto.sabor && produto.sabor.toLowerCase().includes(pesquisaProduto.toLowerCase()))
  );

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

    // Se selecionou um produto, buscar seus detalhes
    if (name === 'produto_id' && value) {
      const produto = produtos.find(p => p.id.toString() === value);
      setProdutoSelecionado(produto);
      setPesquisaProduto(''); // Limpar pesquisa após seleção
    } else if (name === 'produto_id' && !value) {
      setProdutoSelecionado(null);
    }

    // Se selecionou um cliente, limpar pesquisa
    if (name === 'cliente_id' && value) {
      setPesquisaCliente(''); // Limpar pesquisa após seleção
    }
  };

  const calcularValorTotal = () => {
    if (!produtoSelecionado || !formData.quantidade) return 0;
    return produtoSelecionado.valor_unitario * parseInt(formData.quantidade);
  };

  const realizarVenda = async () => {
    try {
      if (!formData.cliente_id) {
        alert('Selecione um cliente');
        return;
      }

      if (!formData.produto_id) {
        alert('Selecione um produto');
        return;
      }

      if (!formData.quantidade || parseInt(formData.quantidade) <= 0) {
        alert('Quantidade deve ser maior que zero');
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
          produto_id: parseInt(formData.produto_id),
          tipo_transacao: 'venda',
          quantidade: parseInt(formData.quantidade),
          observacoes: (formData.observacoes || '').trim() || null
        }),
      });

      if (response.ok) {
        // Limpar formulário
        setFormData({
          cliente_id: '',
          produto_id: '',
          quantidade: 1,
          observacoes: ''
        });
        setProdutoSelecionado(null);
        setPesquisaCliente('');
        setPesquisaProduto('');
        
        alert('Venda realizada com sucesso!');
      } else {
        const errorData = await response.json();
        alert(errorData.erro || 'Erro ao realizar venda');
      }
    } catch (error) {
      console.error('Erro ao realizar venda:', error);
      alert('Erro ao realizar venda');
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

  // Compute selected client outside JSX for better readability
  const clienteSelecionado = clientes.find(c => c.id.toString() === formData.cliente_id);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Nova Venda</h2>
        <p className="text-gray-600">Registre uma nova venda no sistema</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Formulário de Venda */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <ShoppingCart className="h-5 w-5 mr-2" />
              Dados da Venda
            </CardTitle>
            <CardDescription>
              Preencha as informações da venda abaixo
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Cliente */}
            <div className="grid gap-2">
              <Label htmlFor="cliente">Cliente *</Label>
              <Select value={formData.cliente_id} onValueChange={(value) => handleSelectChange('cliente_id', value)}>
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
                            <span className="font-medium">{cliente.nome} {cliente.setor && `(${cliente.setor})`}</span>
                            <span className="text-xs text-gray-500">
                              Saldo: <span className={cliente.saldo_devedor > 0 ? 'text-red-600' : 'text-green-600'}>
                                {formatarMoeda(cliente.saldo_devedor || 0)}
                              </span>
                            </span>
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

            {/* Produto */}
            <div className="grid gap-2">
              <Label htmlFor="produto">Produto *</Label>
              <Select value={formData.produto_id} onValueChange={(value) => handleSelectChange('produto_id', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o produto" />
                </SelectTrigger>
                <SelectContent className="max-h-80">
                  {/* Barra de pesquisa */}
                  <div className="p-2 border-b">
                    <div className="relative">
                      <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                      <Input
                        placeholder="Pesquisar produto..."
                        value={pesquisaProduto}
                        onChange={(e) => setPesquisaProduto(e.target.value)}
                        className="pl-8"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  </div>
                  
                  {/* Lista de produtos filtrados */}
                  <div className="max-h-60 overflow-y-auto">
                    {produtosFiltrados.length > 0 ? (
                      produtosFiltrados.map((produto) => (
                        <SelectItem key={produto.id} value={produto.id.toString()}>
                          <div className="flex flex-col">
                            <span className="font-medium">{produto.nome} {produto.sabor && `- ${produto.sabor}`}</span>
                            <span className="text-xs text-green-600">
                              {formatarMoeda(produto.valor_unitario)}
                            </span>
                          </div>
                        </SelectItem>
                      ))
                    ) : (
                      <div className="p-2 text-center text-gray-500">
                        Nenhum produto encontrado
                      </div>
                    )}
                  </div>
                </SelectContent>
              </Select>
            </div>

            {/* Quantidade */}
            <div className="grid gap-2">
              <Label htmlFor="quantidade">Quantidade *</Label>
              <Input
                id="quantidade"
                name="quantidade"
                type="number"
                min="1"
                value={formData.quantidade}
                onChange={handleInputChange}
                placeholder="1"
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
              onClick={realizarVenda} 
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
                  Realizar Venda
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Resumo da Venda */}
        <Card>
          <CardHeader>
            <CardTitle>Resumo da Venda</CardTitle>
            <CardDescription>
              Confira os detalhes antes de finalizar
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Cliente Selecionado */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Cliente</h4>
              {formData.cliente_id && clienteSelecionado ? (
                <div>
                  <div>
                    <p className="font-medium">{clienteSelecionado.nome}</p>
                    {clienteSelecionado.setor && <p className="text-sm text-gray-500">{clienteSelecionado.setor}</p>}
                    <p className="text-sm text-gray-500">
                      Saldo atual: <span className={clienteSelecionado.saldo_devedor > 0 ? 'text-red-600' : 'text-green-600'}>
                        {formatarMoeda(clienteSelecionado.saldo_devedor || 0)}
                      </span>
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500">Nenhum cliente selecionado</p>
              )}
            </div>

            {/* Produto Selecionado */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Produto</h4>
              {produtoSelecionado ? (
                <div>
                  <p className="font-medium">{produtoSelecionado.nome}</p>
                  {produtoSelecionado.sabor && (
                    <p className="text-sm text-gray-500">Sabor: {produtoSelecionado.sabor}</p>
                  )}
                  <p className="text-sm text-gray-500">
                    Valor unitário: {formatarMoeda(produtoSelecionado.valor_unitario)}
                  </p>
                </div>
              ) : (
                <p className="text-gray-500">Nenhum produto selecionado</p>
              )}
            </div>

            {/* Cálculo Total */}
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-700">Quantidade:</span>
                <span className="font-medium">{formatarNumero(formData.quantidade || 0)}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-700">Valor unitário:</span>
                <span className="font-medium">
                  {produtoSelecionado ? formatarMoeda(produtoSelecionado.valor_unitario) : 'R$ 0,00'}
                </span>
              </div>
              <hr className="my-2 border-blue-200" />
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900">Total:</span>
                <span className="text-lg font-bold text-blue-600">
                  {formatarMoeda(calcularValorTotal())}
                </span>
              </div>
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
      </div>
    </div>
  );
};

export default Vendas;