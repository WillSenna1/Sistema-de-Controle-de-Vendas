from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
# Importando db do modelo user para usar a mesma instância
from src.models.user import db

class Produto(db.Model):
    """
    Modelo para representar um produto no sistema.
    
    Atributos:
        id: Identificador único do produto (chave primária)
        nome: Nome do produto (obrigatório)
        tipo: Tipo do produto - 'trufa_geladinho' ou 'especial' (obrigatório)
        valor_unitario: Preço unitário do produto (obrigatório)
        sabor: Sabor do produto (opcional, usado para trufas e geladinhos)
        descricao: Descrição detalhada (opcional, usado para produtos especiais)
        data_cadastro: Data e hora do cadastro do produto
        ativo: Status do produto (ativo/inativo)
    """
    __tablename__ = 'produtos'
    
    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(100), nullable=False)
    tipo = db.Column(db.String(20), nullable=False)  # 'trufa_geladinho' ou 'especial'
    valor_unitario = db.Column(db.Numeric(10, 2), nullable=False)
    sabor = db.Column(db.String(50), nullable=True)  # Para trufas e geladinhos
    descricao = db.Column(db.Text, nullable=True)  # Para produtos especiais
    data_cadastro = db.Column(db.DateTime, default=datetime.utcnow)
    ativo = db.Column(db.Boolean, default=True)
    
    # Relacionamento com transações
    transacoes = db.relationship('Transacao', backref='produto', lazy=True)
    
    def to_dict(self):
        """
        Converte o objeto Produto para um dicionário para serialização JSON.
        """
        return {
            'id': self.id,
            'nome': self.nome,
            'tipo': self.tipo,
            'valor_unitario': float(self.valor_unitario),
            'sabor': self.sabor,
            'descricao': self.descricao,
            'data_cadastro': self.data_cadastro.isoformat() if self.data_cadastro else None,
            'ativo': self.ativo
        }
    
    def __repr__(self):
        return f'<Produto {self.nome} - {self.tipo}>'

