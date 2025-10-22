import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Star, Plus, ShoppingCart, Check, Edit, Trash2, Search } from 'lucide-react';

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

const Especiais = () => {
  const [clientes, setClientes] = useState([]);
  const [produtosEspeciais, setProdutosEspeciais] = useState([]);
  const [vendasEspeciais, setVendasEspeciais] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [modalTipo, setModalTipo] = useState('produto'); // 'produto' ou 'venda'
  const [salvando, setSalvando] = useState(false);
  
  // Estados para pesquisa
  const [pesquisaCliente, setPesquisaCliente] = useState('');
  const [pesquisaProduto, setPesquisaProduto] = useState('');
  const [pesquisaProdutosLista, setPesquisaProdutosLista] = useState('');

  const [formProduto, setFormProduto] = useState({
    nome: '',
    valor_unitario: '',
    descricao: ''
  });

  const [formVenda, setFormVenda] = useState({
    cliente_id: '',
    produto_id: '',
    quantidade: 1,
    observacoes: ''
  });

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

      // Carregar produtos especiais
      const produtosResponse = await fetch('/api/produtos?tipo=especial&ativo=true');
      if (produtosResponse.ok) {
        const produtosData = await produtosResponse.json();
        setProdutosEspeciais(produtosData);
      }

      // Carregar vendas de produtos especiais
      const vendasResponse = await fetch('/api/transacoes?tipo_transacao=venda&limit=50');
      if (vendasResponse.ok) {
        const vendasData = await vendasResponse.json();
        // Filtrar apenas vendas de produtos especiais
        const vendasEspeciaisData = vendasData.filter(venda => {
          const produto = produtosData.find(p => p.id === venda.produto_id);
          return produto && produto.tipo === 'especial';
        });
        setVendasEspeciais(vendasEspeciaisData);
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

  // Filtrar produtos para o select baseado na pesquisa
  const produtosFiltradosSelect = produtosEspeciais.filter(produto =>
    produto.nome.toLowerCase().includes(pesquisaProduto.toLowerCase()) ||
    (produto.descricao && produto.descricao.toLowerCase().includes(pesquisaProduto.toLowerCase()))
  );

  // Filtrar produtos para a lista baseado na pesquisa
  const produtosFiltradosLista = produtosEspeciais.filter(produto =>
    produto.nome.toLowerCase().includes(pesquisaProdutosLista.toLowerCase()) ||
    (produto.descricao && produto.descricao.toLowerCase().includes(pesquisaProdutosLista.toLowerCase()))
  );

  const abrirModal = (tipo, item = null) => {
    setModalTipo(tipo);
    
    // Limpar pesquisas ao abrir modal
    setPesquisaCliente('');
    setPesquisaProduto('');
    
    if (tipo === 'produto') {
      if (item) {
        setFormProduto({
          nome: item.nome,
          valor_unitario: item.valor_unitario.toString(),
          descricao: item.descricao || ''
        });
      } else {
        setFormProduto({
          nome: '',
          valor_unitario: '',
          descricao: ''
        });
      }
    } else if (tipo === 'venda') {
      setFormVenda({
        cliente_id: '',
        produto_id: '',
        quantidade: 1,
        observacoes: ''
      });
    }
    
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setFormProduto({
      nome: '',
      valor_unitario: '',
      descricao: ''
    });
    setFormVenda({
      cliente_id: '',
      produto_id: '',
      quantidade: 1,
      observacoes: ''
    });
    // Limpar pesquisas ao fechar modal
    setPesquisaCliente('');
    setPesquisaProduto('');
  };

  const handleInputChangeProduto = (e) => {
    const { name, value } = e.target;
    setFormProduto(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleInputChangeVenda = (e) => {
    const { name, value } = e.target;
    setFormVenda(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSelectChangeVenda = (name, value) => {
    setFormVenda(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpar pesquisa quando selecionar um item
    if (name === 'cliente_id') {
      setPesquisaCliente('');
    } else if (name === 'produto_id') {
      setPesquisaProduto('');
    }
  };

  const salvarProdutoEspecial = async () => {
    try {
      if (!formProduto.nome.trim()) {
        alert('Nome é obrigatório');
        return;
      }

      if (!formProduto.valor_unitario || parseFloat(formProduto.valor_unitario) <= 0) {
        alert('Valor unitário deve ser maior que zero');
        return;
      }

      setSalvando(true);

      const response = await fetch('/api/produtos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formProduto,
          tipo: 'especial',
          valor_unitario: parseFloat(formProduto.valor_unitario)
        }),
      });

      if (response.ok) {
        await carregarDados();
        fecharModal();
        alert('Produto especial criado com sucesso!');
      } else {
        const errorData = await response.json();
        alert(errorData.erro || 'Erro ao criar produto especial');
      }
    } catch (error) {
      console.error('Erro ao criar produto especial:', error);
      alert('Erro ao criar produto especial');
    } finally {
      setSalvando(false);
    }
  };

  const realizarVendaEspecial = async () => {
    try {
      if (!formVenda.cliente_id) {
        alert('Selecione um cliente');
        return;
      }

      if (!formVenda.produto_id) {
        alert('Selecione um produto especial');
        return;
      }

      if (!formVenda.quantidade || parseInt(formVenda.quantidade) <= 0) {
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
          cliente_id: parseInt(formVenda.cliente_id),
          produto_id: parseInt(formVenda.produto_id),
          tipo_transacao: 'venda',
          quantidade: parseInt(formVenda.quantidade),
          observacoes: formVenda.observacoes.trim() || null
        }),
      });

      if (response.ok) {
        await carregarDados();
        fecharModal();
        alert('Venda especial realizada com sucesso!');
      } else {
        const errorData = await response.json();
        alert(errorData.erro || 'Erro ao realizar venda especial');
      }
    } catch (error) {
      console.error('Erro ao realizar venda especial:', error);
      alert('Erro ao realizar venda especial');
    } finally {
      setSalvando(false);
    }
  };

  const calcularValorTotalVenda = () => {
    if (!formVenda.produto_id || !formVenda.quantidade) return 0;
    const produto = produtosEspeciais.find(p => p.id.toString() === formVenda.produto_id);
    if (!produto) return 0;
    return produto.valor_unitario * parseInt(formVenda.quantidade);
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
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Produtos Especiais</h2>
          <p className="text-gray-600">Gerencie produtos sob encomenda</p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={modalAberto} onOpenChange={setModalAberto}>
            <DialogTrigger asChild>
              <Button variant="outline" onClick={() => abrirModal('produto')}>
                <Plus className="h-4 w-4 mr-2" />
                Novo Produto
              </Button>
            </DialogTrigger>
          </Dialog>
          <Dialog open={modalAberto} onOpenChange={setModalAberto}>
            <DialogTrigger asChild>
              <Button onClick={() => abrirModal('venda')}>
                <ShoppingCart className="h-4 w-4 mr-2" />
                Nova Venda
              </Button>
            </DialogTrigger>
          </Dialog>
        </div>
      </div>

      {/* Modal */}
      <Dialog open={modalAberto} onOpenChange={setModalAberto}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {modalTipo === 'produto' ? 'Novo Produto Especial' : 'Nova Venda Especial'}
            </DialogTitle>
            <DialogDescription>
              {modalTipo === 'produto' 
                ? 'Crie um novo produto especial sob encomenda'
                : 'Registre uma venda de produto especial'
              }
            </DialogDescription>
          </DialogHeader>
          
          {modalTipo === 'produto' ? (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="nome">Nome *</Label>
                <Input
                  id="nome"
                  name="nome"
                  value={formProduto.nome}
                  onChange={handleInputChangeProduto}
                  placeholder="Nome do produto especial"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="valor_unitario">Valor Unitário *</Label>
                <Input
                  id="valor_unitario"
                  name="valor_unitario"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formProduto.valor_unitario}
                  onChange={handleInputChangeProduto}
                  placeholder="0,00"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="descricao">Descrição</Label>
                <Textarea
                  id="descricao"
                  name="descricao"
                  value={formProduto.descricao}
                  onChange={handleInputChangeProduto}
                  placeholder="Descrição detalhada do produto especial"
                  rows={3}
                />
              </div>
            </div>
          ) : (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="cliente">Cliente *</Label>
                <Select value={formVenda.cliente_id} onValueChange={(value) => handleSelectChangeVenda('cliente_id', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o cliente" />
                  </SelectTrigger>
                  <SelectContent className="max-h-80">
                    {/* Barra de pesquisa para clientes */}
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

              <div className="grid gap-2">
                <Label htmlFor="produto">Produto Especial *</Label>
                <Select value={formVenda.produto_id} onValueChange={(value) => handleSelectChangeVenda('produto_id', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o produto" />
                  </SelectTrigger>
                  <SelectContent className="max-h-80">
                    {/* Barra de pesquisa para produtos */}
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
                      {produtosFiltradosSelect.length > 0 ? (
                        produtosFiltradosSelect.map((produto) => (
                          <SelectItem key={produto.id} value={produto.id.toString()}>
                            <div className="flex flex-col">
                              <span className="font-medium">{produto.nome}</span>
                              <span className="text-xs text-green-600">
                                {formatarMoeda(produto.valor_unitario)}
                              </span>
                              {produto.descricao && (
                                <span className="text-xs text-gray-500 truncate">
                                  {produto.descricao}
                                </span>
                              )}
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

              <div className="grid gap-2">
                <Label htmlFor="quantidade">Quantidade *</Label>
                <Input
                  id="quantidade"
                  name="quantidade"
                  type="number"
                  min="1"
                  value={formVenda.quantidade}
                  onChange={handleInputChangeVenda}
                  placeholder="1"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="observacoes">Observações</Label>
                <Textarea
                  id="observacoes"
                  name="observacoes"
                  value={formVenda.observacoes}
                  onChange={handleInputChangeVenda}
                  placeholder="Observações da encomenda"
                  rows={2}
                />
              </div>

              {formVenda.produto_id && formVenda.quantidade && (
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Total:</span>
                    <span className="text-lg font-bold text-blue-600">
                      {formatarMoeda(calcularValorTotalVenda())}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={fecharModal}>
              Cancelar
            </Button>
            <Button 
              onClick={modalTipo === 'produto' ? salvarProdutoEspecial : realizarVendaEspecial}
              disabled={salvando}
            >
              {salvando ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Salvando...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  {modalTipo === 'produto' ? 'Criar' : 'Registrar Venda'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Produtos Especiais */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Star className="h-5 w-5 mr-2 text-pink-500" />
              Produtos Especiais
            </CardTitle>
            <CardDescription>
              Lista de produtos sob encomenda
            </CardDescription>
            
            {/* Barra de pesquisa para a lista de produtos */}
            <div className="relative mt-2">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                placeholder="Pesquisar produtos por nome ou descrição..."
                value={pesquisaProdutosLista}
                onChange={(e) => setPesquisaProdutosLista(e.target.value)}
                className="pl-8"
              />
            </div>
          </CardHeader>
          <CardContent>
            {produtosFiltradosLista.length > 0 ? (
              <div className="space-y-3">
                {produtosFiltradosLista.map((produto) => (
                  <div key={produto.id} className="p-3 bg-pink-50 rounded-lg border border-pink-200">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{produto.nome}</h4>
                        <p className="text-sm text-gray-600 mt-1">{produto.descricao}</p>
                        <p className="text-lg font-bold text-pink-600 mt-2">
                          {formatarMoeda(produto.valor_unitario)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {pesquisaProdutosLista ? 'Nenhum produto encontrado' : 'Nenhum produto especial'}
                </h3>
                <p className="text-gray-500 mb-4">
                  {pesquisaProdutosLista 
                    ? 'Tente ajustar os termos de busca.'
                    : 'Crie produtos especiais para vendas sob encomenda'
                  }
                </p>
                {!pesquisaProdutosLista && (
                  <Button onClick={() => abrirModal('produto')}>
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Primeiro Produto
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Vendas Recentes */}
        <Card>
          <CardHeader>
            <CardTitle>Vendas Recentes</CardTitle>
            <CardDescription>
              Últimas vendas de produtos especiais
            </CardDescription>
          </CardHeader>
          <CardContent>
            {vendasEspeciais.length > 0 ? (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {vendasEspeciais.map((venda) => (
                  <div key={venda.id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">{venda.cliente_nome}</p>
                        <p className="text-sm text-gray-600">{venda.produto_nome}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(venda.data_hora).toLocaleDateString('pt-BR')} às{' '}
                          {new Date(venda.data_hora).toLocaleTimeString('pt-BR', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">Qtd: {formatarNumero(venda.quantidade)}</p>
                        <p className="font-bold text-green-600">
                          {formatarMoeda(venda.valor)}
                        </p>
                      </div>
                    </div>
                    {venda.observacoes && (
                      <p className="text-xs text-gray-600 mt-2 italic">
                        {venda.observacoes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Nenhuma venda registrada
                </h3>
                <p className="text-gray-500 mb-4">
                  As vendas de produtos especiais aparecerão aqui
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Especiais;