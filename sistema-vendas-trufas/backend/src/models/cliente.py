from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
# Importando db do modelo user para usar a mesma instância
from src.models.user import db

class Cliente(db.Model):
    """
    Modelo para representar um cliente no sistema.
    
    Atributos:
        id: Identificador único do cliente (chave primária)
        nome: Nome completo do cliente (obrigatório)
        setor: Setor onde o cliente trabalha (opcional)
        telefone: Número de telefone do cliente (opcional)
        data_cadastro: Data e hora do cadastro do cliente
        saldo_devedor: Saldo devedor calculado dinamicamente
    """
    __tablename__ = 'clientes'
    
    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(100), nullable=False)
    setor = db.Column(db.String(100), nullable=True)
    telefone = db.Column(db.String(20), nullable=True)
    data_cadastro = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relacionamento com transações
    transacoes = db.relationship('Transacao', backref='cliente', lazy=True, cascade='all, delete-orphan')
    
    @property
    def saldo_devedor(self):
        """
        Calcula o saldo devedor do cliente baseado nas transações.
        Vendas aumentam a dívida, pagamentos diminuem.
        """
        total_vendas = sum(t.valor for t in self.transacoes if t.tipo_transacao == 'venda')
        total_pagamentos = sum(t.valor for t in self.transacoes if t.tipo_transacao == 'pagamento')
        return total_vendas - total_pagamentos
    
    def to_dict(self):
        """
        Converte o objeto Cliente para um dicionário para serialização JSON.
        """
        return {
            'id': self.id,
            'nome': self.nome,
            'setor': self.setor,
            'telefone': self.telefone,
            'data_cadastro': self.data_cadastro.isoformat() if self.data_cadastro else None,
            'saldo_devedor': self.saldo_devedor
        }
    
    def __repr__(self):
        return f'<Cliente {self.nome}>'

