import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Package, Edit, Trash2, Star } from 'lucide-react';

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

const Produtos = () => {
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [produtoEditando, setProdutoEditando] = useState(null);
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [formData, setFormData] = useState({
    nome: '',
    tipo: 'trufa',
    valor_unitario: '',
    sabor: '',
    descricao: ''
  });

  useEffect(() => {
    carregarProdutos();
  }, []);

  const carregarProdutos = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/produtos?ativo=true');

      if (response.ok) {
        const data = await response.json();
        setProdutos(data);
      } else {
        console.error('Erro ao carregar produtos');
      }
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
    } finally {
      setLoading(false);
    }
  };

  const produtosFiltrados = produtos.filter(produto => {
    if (filtroTipo === 'todos') return true;
    return produto.tipo === filtroTipo;
  });

  const abrirModal = (produto = null) => {
    if (produto) {
      setProdutoEditando(produto);
      setFormData({
        nome: produto.nome,
        tipo: produto.tipo,
        valor_unitario: produto.valor_unitario.toString(),
        sabor: produto.sabor || '',
        descricao: produto.descricao || ''
      });
    } else {
      setProdutoEditando(null);
      setFormData({
        nome: '',
        tipo: 'trufa',
        valor_unitario: '',
        sabor: '',
        descricao: ''
      });
    }
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setProdutoEditando(null);
    setFormData({
      nome: '',
      tipo: 'trufa',
      valor_unitario: '',
      sabor: '',
      descricao: ''
    });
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
  };

  const salvarProduto = async () => {
    try {
      if (!formData.nome.trim()) {
        alert('Nome é obrigatório');
        return;
      }

      if (!formData.valor_unitario || parseFloat(formData.valor_unitario) <= 0) {
        alert('Valor unitário deve ser maior que zero');
        return;
      }

      const url = produtoEditando 
        ? `/api/produtos/${produtoEditando.id}`
        : '/api/produtos';
      
      const method = produtoEditando ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          valor_unitario: parseFloat(formData.valor_unitario)
        }),
      });

      if (response.ok) {
        await carregarProdutos();
        fecharModal();
      } else {
        const errorData = await response.json();
        alert(errorData.erro || 'Erro ao salvar produto');
      }
    } catch (error) {
      console.error('Erro ao salvar produto:', error);
      alert('Erro ao salvar produto');
    }
  };

  const excluirProduto = async (produto) => {
    if (!confirm(`Tem certeza que deseja excluir o produto ${produto.nome}?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/produtos/${produto.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await carregarProdutos();
      } else {
        const errorData = await response.json();
        alert(errorData.erro || 'Erro ao excluir produto');
      }
    } catch (error) {
      console.error('Erro ao excluir produto:', error);
      alert('Erro ao excluir produto');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando produtos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Produtos</h2>
          <p className="text-gray-600">Gerencie os produtos do sistema</p>
        </div>
        <Dialog open={modalAberto} onOpenChange={setModalAberto}>
          <DialogTrigger asChild>
            <Button onClick={() => abrirModal()}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Produto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {produtoEditando ? 'Editar Produto' : 'Novo Produto'}
              </DialogTitle>
              <DialogDescription>
                {produtoEditando 
                  ? 'Edite as informações do produto abaixo.'
                  : 'Preencha as informações do novo produto abaixo.'
                }
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="nome">Nome *</Label>
                <Input
                  id="nome"
                  name="nome"
                  value={formData.nome}
                  onChange={handleInputChange}
                  placeholder="Nome do produto"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="tipo">Tipo *</Label>
                <Select value={formData.tipo} onValueChange={(value) => handleSelectChange('tipo', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="trufa">Trufa</SelectItem>
                    <SelectItem value="geladinho">Geladinho</SelectItem>
                    <SelectItem value="especial">Especial</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="valor_unitario">Valor Unitário *</Label>
                <Input
                  id="valor_unitario"
                  name="valor_unitario"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.valor_unitario}
                  onChange={handleInputChange}
                  placeholder="0,00"
                />
              </div>
              {(formData.tipo === 'trufa' || formData.tipo === 'geladinho') && (
                <div className="grid gap-2">
                  <Label htmlFor="sabor">Sabor</Label>
                  <Input
                    id="sabor"
                    name="sabor"
                    value={formData.sabor}
                    onChange={handleInputChange}
                    placeholder="Sabor do produto"
                  />
                </div>
              )}
              {formData.tipo === 'especial' && (
                <div className="grid gap-2">
                  <Label htmlFor="descricao">Descrição</Label>
                  <Textarea
                    id="descricao"
                    name="descricao"
                    value={formData.descricao}
                    onChange={handleInputChange}
                    placeholder="Descrição detalhada do produto especial"
                    rows={3}
                  />
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={fecharModal}>
                Cancelar
              </Button>
              <Button onClick={salvarProduto}>
                {produtoEditando ? 'Salvar' : 'Criar'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <Label htmlFor="filtro-tipo">Filtrar por tipo:</Label>
            <Select value={filtroTipo} onValueChange={setFiltroTipo}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="trufa">Trufa</SelectItem>
                <SelectItem value="geladinho">Geladinho</SelectItem>
                <SelectItem value="especial">Especial</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Produtos */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {produtosFiltrados.length > 0 ? (
          produtosFiltrados.map((produto) => (
            <Card key={produto.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className={`p-2 rounded-lg ${
                      produto.tipo === 'especial' ? 'bg-pink-100' : 'bg-blue-100'
                    }`}>
                      {produto.tipo === 'especial' ? (
                        <Star className={`h-5 w-5 ${
                          produto.tipo === 'especial' ? 'text-pink-600' : 'text-blue-600'
                        }`} />
                      ) : (
                        <Package className={`h-5 w-5 ${
                          produto.tipo === 'especial' ? 'text-pink-600' : 'text-blue-600'
                        }`} />
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{produto.nome}</CardTitle>
                      <CardDescription>
                        {produto.tipo === 'trufa' ? 'Trufa' : 
                         produto.tipo === 'geladinho' ? 'Geladinho' : 'Especial'}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => abrirModal(produto)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => excluirProduto(produto)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Valor Unitário:</span>
                    <span className="text-lg font-bold text-green-600">
                      {formatarMoeda(parseFloat(produto.valor_unitario))}
                    </span>
                  </div>
                  {produto.sabor && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">Sabor:</span>
                      <span className="text-sm font-medium">{produto.sabor}</span>
                    </div>
                  )}
                  {produto.descricao && (
                    <div className="mt-2">
                      <span className="text-sm text-gray-500">Descrição:</span>
                      <p className="text-sm mt-1 text-gray-700">{produto.descricao}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Nenhum produto encontrado
                  </h3>
                  <p className="text-gray-500 mb-4">
                    {filtroTipo !== 'todos' 
                      ? 'Nenhum produto encontrado para este filtro.' 
                      : 'Comece criando seu primeiro produto.'
                    }
                  </p>
                  {filtroTipo === 'todos' && (
                    <Button onClick={() => abrirModal()}>
                      <Plus className="h-4 w-4 mr-2" />
                      Criar Primeiro Produto
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default Produtos;