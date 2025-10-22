from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
# Importando db do modelo user para usar a mesma instância
from src.models.user import db

class Transacao(db.Model):
    """
    Modelo para representar uma transação no sistema.
    
    Atributos:
        id: Identificador único da transação (chave primária)
        cliente_id: ID do cliente (chave estrangeira, obrigatório)
        produto_id: ID do produto (chave estrangeira, opcional para pagamentos)
        tipo_transacao: Tipo da transação - 'venda' ou 'pagamento' (obrigatório)
        valor: Valor da transação (obrigatório)
        quantidade: Quantidade de produtos (opcional, padrão 1)
        data_hora: Data e hora da transação
        observacoes: Observações adicionais (opcional)
    """
    __tablename__ = 'transacoes'
    
    id = db.Column(db.Integer, primary_key=True)
    cliente_id = db.Column(db.Integer, db.ForeignKey('clientes.id'), nullable=False)
    produto_id = db.Column(db.Integer, db.ForeignKey('produtos.id'), nullable=True)
    tipo_transacao = db.Column(db.String(20), nullable=False)  # 'venda' ou 'pagamento'
    valor = db.Column(db.Numeric(10, 2), nullable=False)
    quantidade = db.Column(db.Integer, nullable=True, default=1)
    data_hora = db.Column(db.DateTime, default=datetime.utcnow)
    observacoes = db.Column(db.Text, nullable=True)
    
    def to_dict(self):
        """
        Converte o objeto Transacao para um dicionário para serialização JSON.
        Inclui informações relacionadas do cliente e produto.
        """
        return {
            'id': self.id,
            'cliente_id': self.cliente_id,
            'produto_id': self.produto_id,
            'tipo_transacao': self.tipo_transacao,
            'valor': float(self.valor),
            'quantidade': self.quantidade,
            'data_hora': self.data_hora.isoformat() if self.data_hora else None,
            'observacoes': self.observacoes,
            # Incluindo informações do cliente e produto se disponíveis
            'cliente_nome': self.cliente.nome if self.cliente else None,
            'produto_nome': self.produto.nome if self.produto else None,
            'produto_sabor': self.produto.sabor if self.produto else None
        }
    
    def __repr__(self):
        return f'<Transacao {self.tipo_transacao} - R$ {self.valor}>'

