from flask import Blueprint, request, jsonify
from src.models.cliente import Cliente, db
from sqlalchemy.exc import IntegrityError
from datetime import datetime, timedelta

cliente_bp = Blueprint('cliente', __name__)

@cliente_bp.route('/clientes', methods=['GET'])
def get_clientes():
    """
    Retorna lista de todos os clientes cadastrados.
    
    Query Parameters:
        busca (str, opcional): Termo para buscar no nome do cliente
    
    Returns:
        JSON: Lista de clientes com seus dados básicos
    """
    try:
        busca = request.args.get('busca', '').strip()
        
        if busca:
            # Busca por nome (case-insensitive)
            clientes = Cliente.query.filter(
                Cliente.nome.ilike(f'%{busca}%')
            ).order_by(Cliente.nome).all()
        else:
            # Retorna todos os clientes ordenados por nome
            clientes = Cliente.query.order_by(Cliente.nome).all()
        
        return jsonify([cliente.to_dict() for cliente in clientes]), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao buscar clientes: {str(e)}'}), 500

@cliente_bp.route('/clientes', methods=['POST'])
def create_cliente():
    """
    Cria um novo cliente.
    
    Request Body (JSON):
        nome (str, obrigatório): Nome do cliente
        setor (str, opcional): Setor onde trabalha
        telefone (str, opcional): Número de telefone
    
    Returns:
        JSON: Dados do cliente criado com status 201
    """
    try:
        data = request.get_json()
        
        # Validação de dados obrigatórios
        if not data or not data.get('nome'):
            return jsonify({'erro': 'Nome é obrigatório'}), 400
        
        # Criar novo cliente
        cliente = Cliente(
            nome=data['nome'].strip(),
            setor=data.get('setor', '').strip() or None,
            telefone=data.get('telefone', '').strip() or None
        )
        
        db.session.add(cliente)
        db.session.commit()
        
        return jsonify(cliente.to_dict()), 201
    
    except IntegrityError:
        db.session.rollback()
        return jsonify({'erro': 'Erro de integridade dos dados'}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({'erro': f'Erro ao criar cliente: {str(e)}'}), 500

@cliente_bp.route('/clientes/<int:cliente_id>', methods=['GET'])
def get_cliente(cliente_id):
    """
    Retorna dados de um cliente específico.
    
    Args:
        cliente_id (int): ID do cliente
    
    Returns:
        JSON: Dados do cliente
    """
    try:
        cliente = Cliente.query.get(cliente_id)
        if not cliente:
            return jsonify({'erro': 'Cliente não encontrado'}), 404
        
        return jsonify(cliente.to_dict()), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao buscar cliente: {str(e)}'}), 500

@cliente_bp.route('/clientes/<int:cliente_id>', methods=['PUT'])
def update_cliente(cliente_id):
    """
    Atualiza dados de um cliente.
    
    Args:
        cliente_id (int): ID do cliente
    
    Request Body (JSON):
        nome (str, opcional): Nome do cliente
        setor (str, opcional): Setor onde trabalha
        telefone (str, opcional): Número de telefone
    
    Returns:
        JSON: Dados do cliente atualizado
    """
    try:
        cliente = Cliente.query.get(cliente_id)
        if not cliente:
            return jsonify({'erro': 'Cliente não encontrado'}), 404
        
        data = request.get_json()
        if not data:
            return jsonify({'erro': 'Dados não fornecidos'}), 400
        
        # Atualizar campos se fornecidos
        if 'nome' in data and data['nome'].strip():
            cliente.nome = data['nome'].strip()
        if 'setor' in data:
            cliente.setor = data['setor'].strip() or None
        if 'telefone' in data:
            cliente.telefone = data['telefone'].strip() or None
        
        db.session.commit()
        
        return jsonify(cliente.to_dict()), 200
    
    except IntegrityError:
        db.session.rollback()
        return jsonify({'erro': 'Erro de integridade dos dados'}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({'erro': f'Erro ao atualizar cliente: {str(e)}'}), 500

@cliente_bp.route('/clientes/<int:cliente_id>', methods=['DELETE'])
def delete_cliente(cliente_id):
    """
    Remove um cliente do sistema.
    
    Args:
        cliente_id (int): ID do cliente
    
    Returns:
        JSON: Mensagem de confirmação
    """
    try:
        cliente = Cliente.query.get(cliente_id)
        if not cliente:
            return jsonify({'erro': 'Cliente não encontrado'}), 404
        
        db.session.delete(cliente)
        db.session.commit()
        
        return jsonify({'mensagem': 'Cliente removido com sucesso'}), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'erro': f'Erro ao remover cliente: {str(e)}'}), 500

@cliente_bp.route('/clientes/devedores', methods=['GET'])
def get_clientes_devedores():
    """
    Retorna clientes que possuem saldo devedor positivo.
    
    Returns:
        JSON: Lista de clientes com dívidas, ordenados por valor decrescente
    """
    try:
        clientes = Cliente.query.all()
        
        # Filtrar apenas clientes com saldo devedor positivo
        devedores = []
        for cliente in clientes:
            saldo = cliente.saldo_devedor
            if saldo > 0:
                cliente_dict = cliente.to_dict()
                cliente_dict['saldo_devedor'] = f"{saldo:.2f}"
                devedores.append(cliente_dict)
        
        # Ordenar por saldo devedor (maior primeiro)
        devedores.sort(key=lambda x: float(x['saldo_devedor']), reverse=True)
        
        return jsonify(devedores), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao buscar devedores: {str(e)}'}), 500

