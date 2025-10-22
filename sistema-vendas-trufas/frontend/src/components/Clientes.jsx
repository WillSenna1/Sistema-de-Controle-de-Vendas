import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Search, Edit, Trash2, User, Phone, Building, AlertCircle, CheckCircle } from 'lucide-react';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

// Funções de formatação
const formatarMoeda = (valor) => {
  if (valor === null || valor === undefined) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valor);
};

const Clientes = () => {
  const [clientes, setClientes] = useState([]);
  const [clientesFiltrados, setClientesFiltrados] = useState([]);
  const [clientesPaginados, setClientesPaginados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [modalAberto, setModalAberto] = useState(false);
  const [clienteEditando, setClienteEditando] = useState(null);
  const [formData, setFormData] = useState({
    nome: '',
    setor: '',
    telefone: ''
  });

  // Estados para paginação
  const [currentPage, setCurrentPage] = useState(1); // Página atual
  const [itemsPerPage] = useState(5); // Itens por página

  useEffect(() => {
    carregarClientes();
  }, []);

  useEffect(() => {
    filtrarClientes();
  }, [clientes, busca]);

  useEffect(() => {
    paginarClientes();
  }, [clientesFiltrados, currentPage]);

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

  const filtrarClientes = () => {
    if (!busca.trim()) {
      setClientesFiltrados(clientes);
    } else {
      const filtrados = clientes.filter(cliente =>
        cliente.nome.toLowerCase().includes(busca.toLowerCase()) ||
        (cliente.setor && cliente.setor.toLowerCase().includes(busca.toLowerCase()))
      );
      setClientesFiltrados(filtrados);
    }
    // Resetar para a primeira página quando filtrar
    setCurrentPage(1);
  };

  // Função para paginar os clientes
  const paginarClientes = () => {
    // Calcula os índices dos itens para a página atual
    const indexOfLastItem = currentPage * itemsPerPage; // Último item da página
    const indexOfFirstItem = indexOfLastItem - itemsPerPage; // Primeiro item da página
    
    // Pega apenas os clientes da página atual
    const currentItems = clientesFiltrados.slice(indexOfFirstItem, indexOfLastItem);
    setClientesPaginados(currentItems);
  };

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

  // Calcula o total de páginas
  const totalPages = Math.ceil(clientesFiltrados.length / itemsPerPage);

  // Gera array de números de páginas para mostrar na paginação
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxPagesToShow = 5; // Máximo de números de página a mostrar
    
    if (totalPages <= maxPagesToShow) {
      // Se tem poucas páginas, mostra todas
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      // Lógica para mostrar páginas com "..." no meio
      if (currentPage <= 3) {
        // Páginas iniciais
        for (let i = 1; i <= 4; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('ellipsis');
        pageNumbers.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        // Páginas finais
        pageNumbers.push(1);
        pageNumbers.push('ellipsis');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
        // Páginas do meio
        pageNumbers.push(1);
        pageNumbers.push('ellipsis');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('ellipsis');
        pageNumbers.push(totalPages);
      }
    }
    
    return pageNumbers;
  };

  const abrirModal = (cliente = null) => {
    if (cliente) {
      setClienteEditando(cliente);
      setFormData({
        nome: cliente.nome,
        setor: cliente.setor || '',
        telefone: cliente.telefone || ''
      });
    } else {
      setClienteEditando(null);
      setFormData({
        nome: '',
        setor: '',
        telefone: ''
      });
    }
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setClienteEditando(null);
    setFormData({
      nome: '',
      setor: '',
      telefone: ''
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const salvarCliente = async () => {
    try {
      if (!formData.nome.trim()) {
        alert('Nome é obrigatório');
        return;
      }

      const url = clienteEditando 
        ? `/api/clientes/${clienteEditando.id}`
        : '/api/clientes';
      
      const method = clienteEditando ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await carregarClientes();
        fecharModal();
      } else {
        const errorData = await response.json();
        alert(errorData.erro || 'Erro ao salvar cliente');
      }
    } catch (error) {
      console.error('Erro ao salvar cliente:', error);
      alert('Erro ao salvar cliente');
    }
  };

  const excluirCliente = async (cliente) => {
    if (!confirm(`Tem certeza que deseja excluir o cliente ${cliente.nome}?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/clientes/${cliente.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await carregarClientes();
      } else {
        const errorData = await response.json();
        alert(errorData.erro || 'Erro ao excluir cliente');
      }
    } catch (error) {
      console.error('Erro ao excluir cliente:', error);
      alert('Erro ao excluir cliente');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando clientes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Clientes</h2>
          <p className="text-gray-600">Gerencie os clientes do sistema</p>
        </div>
        <Dialog open={modalAberto} onOpenChange={setModalAberto}>
          <DialogTrigger asChild>
            <Button onClick={() => abrirModal()}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Cliente
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {clienteEditando ? 'Editar Cliente' : 'Novo Cliente'}
              </DialogTitle>
              <DialogDescription>
                {clienteEditando 
                  ? 'Edite as informações do cliente abaixo.'
                  : 'Preencha as informações do novo cliente abaixo.'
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
                  placeholder="Nome completo do cliente"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="setor">Setor</Label>
                <Input
                  id="setor"
                  name="setor"
                  value={formData.setor}
                  onChange={handleInputChange}
                  placeholder="Setor onde trabalha (opcional)"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="telefone">Telefone</Label>
                <Input
                  id="telefone"
                  name="telefone"
                  value={formData.telefone}
                  onChange={handleInputChange}
                  placeholder="Número de telefone (opcional)"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={fecharModal}>
                Cancelar
              </Button>
              <Button onClick={salvarCliente}>
                {clienteEditando ? 'Salvar' : 'Criar'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Busca */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Buscar clientes por nome ou setor..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Lista de Clientes */}
      <div className="grid gap-4">
        {clientesPaginados.length > 0 ? (
          clientesPaginados.map((cliente) => {
            const saldo = parseSaldoDevedor(cliente.saldo_devedor);
            const estaDevendo = saldo > 0;
            const temCredito = saldo < 0;
            
            return (
              <Card key={cliente.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className={`p-3 rounded-full ${
                        estaDevendo ? 'bg-red-100' : temCredito ? 'bg-green-100' : 'bg-blue-100'
                      }`}>
                        {estaDevendo ? (
                          <AlertCircle className="h-6 w-6 text-red-600" />
                        ) : temCredito ? (
                          <CheckCircle className="h-6 w-6 text-green-600" />
                        ) : (
                          <User className="h-6 w-6 text-blue-600" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {cliente.nome}
                        </h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          {cliente.setor && (
                            <div className="flex items-center">
                              <Building className="h-4 w-4 mr-1" />
                              {cliente.setor}
                            </div>
                          )}
                          {cliente.telefone && (
                            <div className="flex items-center">
                              <Phone className="h-4 w-4 mr-1" />
                              {cliente.telefone}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="text-sm text-gray-500">
                          {estaDevendo ? 'Saldo Devedor' : temCredito ? 'Crédito' : 'Saldo'}
                        </p>
                        <p className={`text-lg font-bold ${
                          estaDevendo ? 'text-red-600' : 
                          temCredito ? 'text-green-600' : 
                          'text-gray-600'
                        }`}>
                          {formatarMoeda(saldo)}
                        </p>
                        {estaDevendo && (
                          <p className="text-xs text-red-500 mt-1">
                            Cliente em débito
                          </p>
                        )}
                        {temCredito && (
                          <p className="text-xs text-green-500 mt-1">
                            Cliente com crédito
                          </p>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => abrirModal(cliente)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => excluirCliente(cliente)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        ) : (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Nenhum cliente encontrado
                </h3>
                <p className="text-gray-500 mb-4">
                  {busca ? 'Tente ajustar os termos de busca.' : 'Comece criando seu primeiro cliente.'}
                </p>
                {!busca && (
                  <Button onClick={() => abrirModal()}>
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Primeiro Cliente
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Paginação */}
      {clientesFiltrados.length > itemsPerPage && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Informação da página atual */}
              <div className="text-sm text-gray-600">
                Mostrando {((currentPage - 1) * itemsPerPage) + 1} a{' '}
                {Math.min(currentPage * itemsPerPage, clientesFiltrados.length)} de{' '}
                {clientesFiltrados.length} clientes
              </div>

              {/* Componente de paginação */}
              <Pagination>
                <PaginationContent>
                  {/* Botão Anterior */}
                  <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>

                  {/* Números das páginas */}
                  {getPageNumbers().map((pageNumber, index) => (
                    <PaginationItem key={index}>
                      {pageNumber === 'ellipsis' ? (
                        <PaginationEllipsis />
                      ) : (
                        <PaginationLink
                          onClick={() => setCurrentPage(pageNumber)}
                          isActive={currentPage === pageNumber}
                          className="cursor-pointer"
                        >
                          {pageNumber}
                        </PaginationLink>
                      )}
                    </PaginationItem>
                  ))}

                  {/* Botão Próximo */}
                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Resumo de Saldos */}
      {clientes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Resumo de Saldos</CardTitle>
            <CardDescription>
              Visão geral da situação financeira dos clientes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Total de Clientes</p>
                <p className="text-2xl font-bold text-gray-900">{clientes.length}</p>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <p className="text-sm text-red-600">Clientes Devedores</p>
                <p className="text-2xl font-bold text-red-600">
                  {clientes.filter(c => parseSaldoDevedor(c.saldo_devedor) > 0).length}
                </p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-green-600">Clientes com Crédito</p>
                <p className="text-2xl font-bold text-green-600">
                  {clientes.filter(c => parseSaldoDevedor(c.saldo_devedor) < 0).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Clientes;