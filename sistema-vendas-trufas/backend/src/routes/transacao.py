from flask import Blueprint, request, jsonify
from src.models.transacao import Transacao, db
from src.models.cliente import Cliente
from src.models.produto import Produto
from sqlalchemy.exc import IntegrityError
from datetime import datetime, timedelta
from sqlalchemy import func

transacao_bp = Blueprint('transacao', __name__)

@transacao_bp.route('/transacoes', methods=['GET'])
def get_transacoes():
    """
    Retorna lista de transações com filtros opcionais.
    
    Query Parameters:
        cliente_id (int, opcional): Filtrar por cliente
        tipo_transacao (str, opcional): Filtrar por tipo ('venda' ou 'pagamento')
        data_inicio (str, opcional): Data início (YYYY-MM-DD)
        data_fim (str, opcional): Data fim (YYYY-MM-DD)
        limit (int, opcional): Limite de resultados (padrão 100)
    
    Returns:
        JSON: Lista de transações
    """
    try:
        query = Transacao.query
        
        # Filtros opcionais
        cliente_id = request.args.get('cliente_id')
        if cliente_id:
            query = query.filter(Transacao.cliente_id == cliente_id)
        
        tipo_transacao = request.args.get('tipo_transacao')
        if tipo_transacao and tipo_transacao in ['venda', 'pagamento']:
            query = query.filter(Transacao.tipo_transacao == tipo_transacao)
        
        # Filtros de data
        data_inicio_str = request.args.get('data_inicio')
        if data_inicio_str:
            try:
                data_inicio = datetime.strptime(data_inicio_str, '%Y-%m-%d')
                query = query.filter(Transacao.data_hora >= data_inicio)
            except ValueError:
                return jsonify({'erro': 'Formato de data_inicio inválido. Use YYYY-MM-DD'}), 400
        
        data_fim_str = request.args.get('data_fim')
        if data_fim_str:
            try:
                data_fim = datetime.strptime(data_fim_str, '%Y-%m-%d')
                # Adicionar 1 dia para incluir todo o dia final
                data_fim = data_fim + timedelta(days=1)
                query = query.filter(Transacao.data_hora < data_fim)
            except ValueError:
                return jsonify({'erro': 'Formato de data_fim inválido. Use YYYY-MM-DD'}), 400
        
        # Limite de resultados
        limit = request.args.get('limit', 100)
        try:
            limit = int(limit)
        except (ValueError, TypeError):
            limit = 100
        
        transacoes = query.order_by(Transacao.data_hora.desc()).limit(limit).all()
        
        return jsonify([transacao.to_dict() for transacao in transacoes]), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao buscar transações: {str(e)}'}), 500

@transacao_bp.route('/transacoes', methods=['POST'])
def create_transacao():
    """
    Cria uma nova transação (venda ou pagamento).
    
    Request Body (JSON):
        cliente_id (int): ID do cliente
        tipo_transacao (str): 'venda' ou 'pagamento'
        valor (float, opcional): Valor (calculado automaticamente para vendas)
        produto_id (int, opcional): ID do produto (obrigatório para vendas)
        quantidade (int, opcional): Quantidade (padrão 1, apenas para vendas)
        observacoes (str, opcional): Observações adicionais
    
    Returns:
        JSON: Dados da transação criada
    """
    try:
        data = request.get_json()
        
        # Validações básicas
        if not data:
            return jsonify({'erro': 'Dados não fornecidos'}), 400
        
        cliente_id = data.get('cliente_id')
        tipo_transacao = data.get('tipo_transacao')
        
        if not cliente_id or not tipo_transacao:
            return jsonify({'erro': 'cliente_id e tipo_transacao são obrigatórios'}), 400
        
        # Verificar se cliente existe
        cliente = Cliente.query.get(cliente_id)
        if not cliente:
            return jsonify({'erro': 'Cliente não encontrado'}), 404
        
        # Validar tipo de transação
        if tipo_transacao not in ['venda', 'pagamento']:
            return jsonify({'erro': 'tipo_transacao deve ser venda ou pagamento'}), 400
        
        # CORREÇÃO: Processar observações de forma segura
        observacoes_input = data.get('observacoes')
        if observacoes_input is not None:
            observacoes = observacoes_input.strip() or None
        else:
            observacoes = None
        
        # Lógica específica para vendas
        if tipo_transacao == 'venda':
            produto_id = data.get('produto_id')
            if not produto_id:
                return jsonify({'erro': 'produto_id é obrigatório para vendas'}), 400
            
            produto = Produto.query.get(produto_id)
            if not produto:
                return jsonify({'erro': 'Produto não encontrado'}), 404
            
            quantidade = data.get('quantidade', 1)
            try:
                quantidade = int(quantidade)
                if quantidade <= 0:
                    return jsonify({'erro': 'Quantidade deve ser positiva'}), 400
            except (ValueError, TypeError):
                return jsonify({'erro': 'Quantidade deve ser um número inteiro'}), 400
            
            # Calcular valor total
            valor = float(produto.valor_unitario) * quantidade
            
            transacao = Transacao(
                cliente_id=cliente_id,
                produto_id=produto_id,
                tipo_transacao=tipo_transacao,
                valor=valor,
                quantidade=quantidade,
                observacoes=observacoes  # Usando a variável já processada
            )
        
        # Lógica específica para pagamentos
        else:  # pagamento
            valor = data.get('valor')
            if not valor:
                return jsonify({'erro': 'valor é obrigatório para pagamentos'}), 400
            
            try:
                valor = float(valor)
                if valor <= 0:
                    return jsonify({'erro': 'Valor deve ser positivo'}), 400
            except (ValueError, TypeError):
                return jsonify({'erro': 'Valor deve ser um número válido'}), 400
            
            transacao = Transacao(
                cliente_id=cliente_id,
                tipo_transacao=tipo_transacao,
                valor=valor,
                observacoes=observacoes  # Usando a variável já processada
            )
        
        db.session.add(transacao)
        db.session.commit()
        
        return jsonify(transacao.to_dict()), 201
    
    except IntegrityError:
        db.session.rollback()
        return jsonify({'erro': 'Erro de integridade dos dados'}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({'erro': f'Erro ao criar transação: {str(e)}'}), 500

@transacao_bp.route('/transacoes/<int:transacao_id>', methods=['GET'])
def get_transacao(transacao_id):
    """
    Retorna dados de uma transação específica.
    
    Args:
        transacao_id (int): ID da transação
    
    Returns:
        JSON: Dados da transação
    """
    try:
        transacao = Transacao.query.get(transacao_id)
        if not transacao:
            return jsonify({'erro': 'Transação não encontrada'}), 404
        
        return jsonify(transacao.to_dict()), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao buscar transação: {str(e)}'}), 500

@transacao_bp.route('/transacoes/<int:transacao_id>', methods=['DELETE'])
def delete_transacao(transacao_id):
    """
    Remove uma transação do sistema.
    
    Args:
        transacao_id (int): ID da transação
    
    Returns:
        JSON: Mensagem de confirmação
    """
    try:
        transacao = Transacao.query.get(transacao_id)
        if not transacao:
            return jsonify({'erro': 'Transação não encontrada'}), 404
        
        db.session.delete(transacao)
        db.session.commit()
        
        return jsonify({'mensagem': 'Transação removida com sucesso'}), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'erro': f'Erro ao remover transação: {str(e)}'}), 500

@transacao_bp.route('/relatorios/resumo-vendas', methods=['GET'])
def get_resumo_vendas():
    """
    Retorna resumo financeiro das vendas.
    
    Query Parameters:
        data_inicio (str, opcional): Data início (YYYY-MM-DD)
        data_fim (str, opcional): Data fim (YYYY-MM-DD)
    
    Returns:
        JSON: Resumo com total vendas, pagamentos e saldo pendente
    """
    try:
        # Obter parâmetros de data
        data_inicio_str = request.args.get('data_inicio')
        data_fim_str = request.args.get('data_fim')
        
        # Construir query base
        query = Transacao.query
        
        # Aplicar filtros de data se fornecidos
        if data_inicio_str:
            try:
                data_inicio = datetime.strptime(data_inicio_str, '%Y-%m-%d')
                query = query.filter(Transacao.data_hora >= data_inicio)
            except ValueError:
                return jsonify({'erro': 'Formato de data_inicio inválido. Use YYYY-MM-DD'}), 400
        
        if data_fim_str:
            try:
                data_fim = datetime.strptime(data_fim_str, '%Y-%m-%d')
                # Adicionar 1 dia para incluir todo o dia final
                data_fim = data_fim + timedelta(days=1)
                query = query.filter(Transacao.data_hora < data_fim)
            except ValueError:
                return jsonify({'erro': 'Formato de data_fim inválido. Use YYYY-MM-DD'}), 400
        
        # Executar query
        transacoes = query.all()
        
        # Calcular totais
        total_vendas = sum(t.valor for t in transacoes if t.tipo_transacao == 'venda')
        total_pagamentos = sum(t.valor for t in transacoes if t.tipo_transacao == 'pagamento')
        saldo_pendente = total_vendas - total_pagamentos
        
        return jsonify({
            'total_vendas': float(total_vendas),
            'total_pagamentos': float(total_pagamentos),
            'saldo_pendente': float(saldo_pendente),
            'periodo': {
                'data_inicio': data_inicio_str,
                'data_fim': data_fim_str
            }
        }), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao gerar resumo: {str(e)}'}), 500

@transacao_bp.route('/relatorios/vendas-por-periodo', methods=['GET'])
def get_vendas_por_periodo():
    """
    Retorna vendas agrupadas por período (dia, semana, mês).
    
    Query Parameters:
        periodo (str): 'dia', 'semana' ou 'mes'
        data_inicio (str, opcional): Data início (YYYY-MM-DD)
        data_fim (str, opcional): Data fim (YYYY-MM-DD)
    
    Returns:
        JSON: Vendas agrupadas por período
    """
    try:
        periodo = request.args.get('periodo', 'dia')
        if periodo not in ['dia', 'semana', 'mes']:
            return jsonify({'erro': 'Período deve ser dia, semana ou mes'}), 400
        
        # Construir query base para vendas
        query = Transacao.query.filter(Transacao.tipo_transacao == 'venda')
        
        # Aplicar filtros de data
        data_inicio_str = request.args.get('data_inicio')
        if data_inicio_str:
            try:
                data_inicio = datetime.strptime(data_inicio_str, '%Y-%m-%d')
                query = query.filter(Transacao.data_hora >= data_inicio)
            except ValueError:
                return jsonify({'erro': 'Formato de data_inicio inválido. Use YYYY-MM-DD'}), 400
        
        data_fim_str = request.args.get('data_fim')
        if data_fim_str:
            try:
                data_fim = datetime.strptime(data_fim_str, '%Y-%m-%d')
                data_fim = data_fim + timedelta(days=1)
                query = query.filter(Transacao.data_hora < data_fim)
            except ValueError:
                return jsonify({'erro': 'Formato de data_fim inválido. Use YYYY-MM-DD'}), 400
        
        # Agrupar por período
        vendas_agrupadas = None
        
        if periodo == 'dia':
            vendas_agrupadas = db.session.query(
                func.date(Transacao.data_hora).label('periodo'),
                func.sum(Transacao.valor).label('total_vendas'),
                func.count(Transacao.id).label('total_transacoes')
            ).filter(
                Transacao.tipo_transacao == 'venda'
            ).group_by(
                func.date(Transacao.data_hora)
            ).order_by(
                func.date(Transacao.data_hora)
            ).all()
        
        elif periodo == 'semana':
            vendas_agrupadas = db.session.query(
                func.strftime('%Y-%W', Transacao.data_hora).label('periodo'),
                func.sum(Transacao.valor).label('total_vendas'),
                func.count(Transacao.id).label('total_transacoes')
            ).filter(
                Transacao.tipo_transacao == 'venda'
            ).group_by(
                func.strftime('%Y-%W', Transacao.data_hora)
            ).order_by(
                func.strftime('%Y-%W', Transacao.data_hora)
            ).all()
        
        elif periodo == 'mes':
            vendas_agrupadas = db.session.query(
                func.strftime('%Y-%m', Transacao.data_hora).label('periodo'),
                func.sum(Transacao.valor).label('total_vendas'),
                func.count(Transacao.id).label('total_transacoes')
            ).filter(
                Transacao.tipo_transacao == 'venda'
            ).group_by(
                func.strftime('%Y-%m', Transacao.data_hora)
            ).order_by(
                func.strftime('%Y-%m', Transacao.data_hora)
            ).all()
        
        # Verificar se vendas_agrupadas foi definida
        if vendas_agrupadas is None:
            return jsonify({'erro': 'Período não implementado'}), 400
        
        resultado = []
        for periodo_data, total_vendas, total_transacoes in vendas_agrupadas:
            resultado.append({
                'periodo': str(periodo_data),
                'total_vendas': float(total_vendas or 0),
                'total_transacoes': int(total_transacoes or 0)
            })
        
        return jsonify(resultado), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao gerar relatório: {str(e)}'}), 500
    
@transacao_bp.route('/relatorios/vendas-por-mes', methods=['GET'])
def get_vendas_por_mes():
    """
    Retorna vendas agrupadas por mês para o dashboard.
    """
    try:
        # Buscar dados dos últimos 6 meses
        data_limite = datetime.now() - timedelta(days=180)
        
        vendas_por_mes = db.session.query(
            func.strftime('%Y-%m', Transacao.data_hora).label('mes_ano'),
            func.sum(Transacao.valor).label('total')
        ).filter(
            Transacao.tipo_transacao == 'venda',
            Transacao.data_hora >= data_limite
        ).group_by(
            func.strftime('%Y-%m', Transacao.data_hora)
        ).order_by(
            func.strftime('%Y-%m', Transacao.data_hora)
        ).all()
        
        # Mapear nomes dos meses em português
        meses_pt = {
            '01': 'Jan', '02': 'Fev', '03': 'Mar', '04': 'Abr',
            '05': 'Mai', '06': 'Jun', '07': 'Jul', '08': 'Ago',
            '09': 'Set', '10': 'Out', '11': 'Nov', '12': 'Dez'
        }
        
        resultado = []
        for mes_ano, total in vendas_por_mes:
            ano, mes = mes_ano.split('-')
            nome_mes = meses_pt.get(mes, mes)
            resultado.append({
                'mes': nome_mes,
                'total': float(total or 0)
            })
        
        return jsonify(resultado), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao gerar relatório de vendas por mês: {str(e)}'}), 500

@transacao_bp.route('/clientes/devedores', methods=['GET'])
def get_clientes_devedores():
    """
    Retorna lista de clientes com saldo devedor.
    """
    try:
        from src.models.cliente import Cliente
        
        # Calcular saldo de cada cliente
        subquery_vendas = db.session.query(
            Transacao.cliente_id,
            func.sum(Transacao.valor).label('total_vendas')
        ).filter(Transacao.tipo_transacao == 'venda').group_by(Transacao.cliente_id).subquery()
        
        subquery_pagamentos = db.session.query(
            Transacao.cliente_id,
            func.sum(Transacao.valor).label('total_pagamentos')
        ).filter(Transacao.tipo_transacao == 'pagamento').group_by(Transacao.cliente_id).subquery()
        
        clientes_devedores = db.session.query(
            Cliente.id,
            Cliente.nome,
            Cliente.setor,
            (func.coalesce(subquery_vendas.c.total_vendas, 0) - func.coalesce(subquery_pagamentos.c.total_pagamentos, 0)).label('saldo_devedor')
        ).outerjoin(subquery_vendas, Cliente.id == subquery_vendas.c.cliente_id
        ).outerjoin(subquery_pagamentos, Cliente.id == subquery_pagamentos.c.cliente_id
        ).filter(
            (func.coalesce(subquery_vendas.c.total_vendas, 0) - func.coalesce(subquery_pagamentos.c.total_pagamentos, 0)) > 0
        ).order_by(db.desc('saldo_devedor')).limit(10).all()
        
        resultado = []
        for cliente in clientes_devedores:
            resultado.append({
                'id': cliente.id,
                'nome': cliente.nome,
                'setor': cliente.setor,
                'saldo_devedor': float(cliente.saldo_devedor)
            })
        
        return jsonify(resultado), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao buscar clientes devedores: {str(e)}'}), 500

@transacao_bp.route('/produtos/sabores-mais-vendidos', methods=['GET'])
def get_sabores_mais_vendidos():
    """
    Retorna os sabores mais vendidos.
    
    Query Parameters:
        tipo (str, opcional): 'trufa' ou 'geladinho' para filtrar por tipo
    
    Returns:
        JSON: Lista de sabores mais vendidos
    """
    try:
        tipo = request.args.get('tipo')
        
        query = db.session.query(
            Produto.nome.label('name'),
            func.sum(Transacao.quantidade).label('value')
        ).join(Transacao).filter(
            Transacao.tipo_transacao == 'venda'
        ).group_by(Produto.id)
        
        if tipo:
            query = query.filter(Produto.tipo == tipo)
        
        sabores = query.order_by(db.desc('value')).limit(5).all()
        
        resultado = [{'name': sabor.name, 'value': int(sabor.value or 0)} for sabor in sabores]
        
        return jsonify(resultado), 200
    
    except Exception as e:
        return jsonify({'erro': f'Erro ao buscar sabores mais vendidos: {str(e)}'}), 500