from flask import Blueprint, request, jsonify
from src.models.produto import Produto, db
from sqlalchemy.exc import IntegrityError

produto_bp = Blueprint('produto', __name__)

@produto_bp.route('/produtos', methods=['GET'])
def get_produtos():
    """
    Retorna lista de todos os produtos cadastrados.
    
    Query Parameters:
        tipo (str, opcional): Filtrar por tipo ('trufa','geladinho' ou 'especial')
        ativo (bool, opcional): Filtrar por status ativo (true/false)
    
    Returns:
        JSON: Lista de produtos
    """
    try:
        query = Produto.query
        
        # Filtros opcionais
        tipo = request.args.get('tipo')
        if tipo and tipo in ['trufa','geladinho', 'especial']:
            query = query.filter(Produto.tipo == tipo)
        
        ativo = request.args.get('ativo')
        if ativo is not None:
            ativo_bool = ativo.lower() == 'true'
            query = query.filter(Produto.ativo == ativo_bool)
        
        produtos = query.order_by(Produto.nome).all()
        
        return jsonify([produto.to_dict() for produto in produtos]), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao buscar produtos: {str(e)}'}), 500

@produto_bp.route('/produtos', methods=['POST'])
def create_produto():
    """
    Cria um novo produto.
    
    Request Body (JSON):
        nome (str): Nome do produto
        tipo (str): 'trufa','geladinho' ou 'especial'
        valor_unitario (float): Preço unitário
        sabor (str, opcional): Sabor (para trufas/geladinhos)
        descricao (str, opcional): Descrição (para especiais)
    
    Returns:
        JSON: Dados do produto criado
    """
    try:
        data = request.get_json()
        
        # Validações obrigatórias
        required_fields = ['nome', 'tipo', 'valor_unitario']
        for field in required_fields:
            if not data or not data.get(field):
                return jsonify({'erro': f'{field} é obrigatório'}), 400
        
        # Validar tipo de produto
        if data['tipo'] not in ['trufa','geladinho', 'especial']:
            return jsonify({'erro': 'Tipo deve ser trufa , geladinho ou especial'}), 400
        
        # Validar valor unitário
        try:
            valor = float(data['valor_unitario'])
            if valor <= 0:
                return jsonify({'erro': 'Valor unitário deve ser positivo'}), 400
        except (ValueError, TypeError):
            return jsonify({'erro': 'Valor unitário deve ser um número válido'}), 400
        
        # Criar produto
        produto = Produto(
            nome=data['nome'].strip(),
            tipo=data['tipo'],
            valor_unitario=valor,
            sabor=data.get('sabor', '').strip() or None,
            descricao=data.get('descricao', '').strip() or None
        )
        
        db.session.add(produto)
        db.session.commit()
        
        return jsonify(produto.to_dict()), 201
    
    except IntegrityError:
        db.session.rollback()
        return jsonify({'erro': 'Erro de integridade dos dados'}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({'erro': f'Erro ao criar produto: {str(e)}'}), 500

@produto_bp.route('/produtos/<int:produto_id>', methods=['GET'])
def get_produto(produto_id):
    """
    Retorna dados de um produto específico.
    
    Args:
        produto_id (int): ID do produto
    
    Returns:
        JSON: Dados do produto
    """
    try:
        produto = Produto.query.get(produto_id)
        if not produto:
            return jsonify({'erro': 'Produto não encontrado'}), 404
        
        return jsonify(produto.to_dict()), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao buscar produto: {str(e)}'}), 500

@produto_bp.route('/produtos/<int:produto_id>', methods=['PUT'])
def update_produto(produto_id):
    """
    Atualiza dados de um produto.
    
    Args:
        produto_id (int): ID do produto
    
    Request Body (JSON):
        nome (str, opcional): Nome do produto
        tipo (str, opcional): Tipo do produto
        valor_unitario (float, opcional): Preço unitário
        sabor (str, opcional): Sabor
        descricao (str, opcional): Descrição
        ativo (bool, opcional): Status ativo
    
    Returns:
        JSON: Dados do produto atualizado
    """
    try:
        produto = Produto.query.get(produto_id)
        if not produto:
            return jsonify({'erro': 'Produto não encontrado'}), 404
        
        data = request.get_json()
        if not data:
            return jsonify({'erro': 'Dados não fornecidos'}), 400
        
        # Atualizar campos se fornecidos
        if 'nome' in data and data['nome'].strip():
            produto.nome = data['nome'].strip()
        
        if 'tipo' in data:
            if data['tipo'] not in ['trufa','geladinho', 'especial']:
                return jsonify({'erro': 'Tipo deve ser trufa , geladinho ou especial'}), 400
            produto.tipo = data['tipo']
        
        if 'valor_unitario' in data:
            try:
                valor = float(data['valor_unitario'])
                if valor <= 0:
                    return jsonify({'erro': 'Valor unitário deve ser positivo'}), 400
                produto.valor_unitario = valor
            except (ValueError, TypeError):
                return jsonify({'erro': 'Valor unitário deve ser um número válido'}), 400
        
        if 'sabor' in data:
            produto.sabor = data['sabor'].strip() or None
        
        if 'descricao' in data:
            produto.descricao = data['descricao'].strip() or None
        
        if 'ativo' in data:
            produto.ativo = bool(data['ativo'])
        
        db.session.commit()
        
        return jsonify(produto.to_dict()), 200
    
    except IntegrityError:
        db.session.rollback()
        return jsonify({'erro': 'Erro de integridade dos dados'}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({'erro': f'Erro ao atualizar produto: {str(e)}'}), 500

@produto_bp.route('/produtos/<int:produto_id>', methods=['DELETE'])
def delete_produto(produto_id):
    """
    Remove um produto do sistema (soft delete - marca como inativo).
    
    Args:
        produto_id (int): ID do produto
    
    Returns:
        JSON: Mensagem de confirmação
    """
    try:
        produto = Produto.query.get(produto_id)
        if not produto:
            return jsonify({'erro': 'Produto não encontrado'}), 404
        
        # Soft delete - marca como inativo ao invés de remover
        produto.ativo = False
        db.session.commit()
        
        return jsonify({'mensagem': 'Produto desativado com sucesso'}), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'erro': f'Erro ao desativar produto: {str(e)}'}), 500
    
@produto_bp.route('/produtos/sabores-mais-vendidos', methods=['GET'])
def get_sabores_mais_vendidos():
    """
    Retorna os sabores mais vendidos para gráficos.
    """
    try:
        from src.models.transacao import Transacao
        from sqlalchemy import func
        
        tipo = request.args.get('tipo')
        
        query = db.session.query(
            Produto.sabor.label('name'),
            func.sum(Transacao.quantidade).label('value')
        ).join(Transacao).filter(
            Transacao.tipo_transacao == 'venda',
            Produto.sabor.isnot(None)
        ).group_by(Produto.sabor)
        
        if tipo:
            query = query.filter(Produto.tipo == tipo)
        
        sabores = query.order_by(db.desc('value')).limit(5).all()
        
        resultado = [{'name': sabor.name, 'value': int(sabor.value or 0)} for sabor in sabores]
        
        return jsonify(resultado), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao buscar sabores mais vendidos: {str(e)}'}), 500
    
    

""" Estatísticas de sabores mais vendidos

@produto_bp.route('/produtos/sabores', methods=['GET'])
def get_sabores_mais_vendidos():
    """"""
    Retorna estatísticas dos sabores mais vendidos.
    
    Returns:
        JSON: Lista de sabores com quantidade vendida
    """ """
    try:
        from src.models.transacao import Transacao
        from sqlalchemy import func
        
        # Query para contar vendas por sabor
        sabores_vendas = db.session.query(
            Produto.sabor,
            func.sum(Transacao.quantidade).label('total_vendido'),
            func.sum(Transacao.valor).label('total_valor')
        ).join(
            Transacao, Produto.id == Transacao.produto_id
        ).filter(
            Transacao.tipo_transacao == 'venda',
            Produto.sabor.isnot(None)
        ).group_by(
            Produto.sabor
        ).order_by(
            func.sum(Transacao.quantidade).desc()
        ).all()
        
        resultado = []
        for sabor, total_vendido, total_valor in sabores_vendas:
            resultado.append({
                'sabor': sabor,
                'total_vendido': int(total_vendido or 0),
                'total_valor': float(total_valor or 0)
            })
        
        return jsonify(resultado), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao buscar sabores: {str(e)}'}), 500

"""