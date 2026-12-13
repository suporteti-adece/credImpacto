const database = require('../models');
const { Op } = require('sequelize');

class OperacionalControllers {
    static async listarAtribuicoes(req, res) {
        try {
            const empresas = await database.Cadastro.findAll({
                where: { linha_credito: 'CredImpacto' },
                attributes: [
                    'id',
                    'tipo_proponente',
                    'nome_responsavel',
                    'nome_empreendimento',
                    'iniciativa_impacto',
                ],
                include: [
                    {
                        association: 'ass_cadastro_cidade',
                        attributes: ['id', 'nome_municipio'],
                        include: [
                            {
                                association: 'ass_municipio_regiao',
                                attributes: ['id', 'nome'],
                            },
                        ],
                    },
                    {
                        association: 'ass_cadastro_atribuicao',
                        attributes: ['id', 'agente_id', 'status', 'createdAt'],
                        include: [
                            {
                                association: 'ass_atribuicao_agente',
                                attributes: ['id', 'nome'],
                                include: [
                                    {
                                        association: 'ass_agente_cidade',
                                        attributes: ['id', 'nome_municipio'],
                                    },
                                ],
                            },
                        ],
                    },
                ],
                order: [
                    ['nome_empreendimento', 'ASC'],
                    [
                        { model: database.Atribuicao, as: 'ass_cadastro_atribuicao' },
                        'createdAt',
                        'DESC',
                    ],
                ],
            });

            return res.status(200).json(empresas);
        } catch (error) {
            console.error('Erro ao listar atribuições:', error);
            return res.status(500).json({ message: 'Erro ao carregar atribuições.' });
        }
    }

    static async atribuirAgente(req, res) {
        const cadastroId = Number(req.params.cadastroId);
        const agenteId = Number(req.body?.agente_id);

        if (!Number.isSafeInteger(cadastroId) || cadastroId <= 0 ||
            !Number.isSafeInteger(agenteId) || agenteId <= 0) {
            return res.status(400).json({ message: 'Empresa ou agente inválido.' });
        }

        let transaction;

        try {
            transaction = await database.sequelize.transaction();

            const empresa = await database.Cadastro.findOne({
                where: { id: cadastroId, linha_credito: 'CredImpacto' },
                transaction,
                lock: transaction.LOCK.UPDATE,
            });

            if (!empresa) {
                await transaction.rollback();
                return res.status(404).json({ message: 'Empresa não encontrada.' });
            }

            const agente = await database.Agente.findByPk(agenteId, { transaction });

            if (!agente) {
                await transaction.rollback();
                return res.status(404).json({ message: 'Agente não encontrado.' });
            }

            if (Number(agente.profile_id) !== 5) {
                await transaction.rollback();
                return res.status(409).json({
                    message: 'Somente agentes com perfil 5 podem ser atribuídos.',
                });
            }

            const cidadeEmpresa = await database.Cidades.findByPk(empresa.cidade, {
                attributes: ['id', 'regiao_id'],
                transaction,
            });
            const cidadeAgente = await database.Cidades.findByPk(agente.cidade, {
                attributes: ['id', 'regiao_id'],
                transaction,
            });

            if (
                !cidadeEmpresa ||
                !cidadeAgente ||
                Number(cidadeEmpresa.regiao_id) !== Number(cidadeAgente.regiao_id)
            ) {
                await transaction.rollback();
                return res.status(409).json({
                    message: 'O agente selecionado deve pertencer à mesma região da empresa.',
                });
            }

            const atribuicaoAtual = await database.Atribuicao.findOne({
                where: { cadastro_id: cadastroId, status: true },
                transaction,
                lock: transaction.LOCK.UPDATE,
            });

            if (Number(atribuicaoAtual?.agente_id) === agenteId) {
                await transaction.commit();
                return res.status(200).json({ message: 'Este agente já acompanha a empresa.' });
            }

            await database.Atribuicao.update(
                { status: false },
                { where: { cadastro_id: cadastroId, status: true }, transaction },
            );
            await database.Atribuicao.create(
                { cadastro_id: cadastroId, agente_id: agenteId, status: true },
                { transaction },
            );

            await transaction.commit();
            return res.status(200).json({ message: 'Agente atribuído à empresa com sucesso.' });
        } catch (error) {
            if (transaction && !transaction.finished) {
                await transaction.rollback();
            }

            console.error('Erro ao atribuir agente:', error);
            return res.status(500).json({ message: 'Erro ao atribuir agente à empresa.' });
        }
    }

    static async listarPolos(req, res) {
        try {
            const polos = await database.Polo.findAll({
                attributes: ['id', 'nome_polo'],
                include: [
                    {
                        association: 'ass_polo_cidade',
                        attributes: ['id', 'nome_municipio'],
                    },
                    {
                        association: 'ass_polo_bairro',
                        attributes: ['id', 'nome_bairro', 'cidade'],
                        include: [
                            {
                                association: 'ass_bairro_cidade',
                                attributes: ['id', 'nome_municipio'],
                            },
                        ],
                    },
                ],
                order: [['nome_polo', 'ASC']],
            });

            return res.status(200).json(polos);
        } catch (error) {
            console.error('Erro ao listar polos:', error);
            return res.status(500).json({ message: 'Erro ao carregar polos.' });
        }
    }

    static async cadastraPolo(req, res) {
        const { nome_polo, cidades, bairros = [] } = req.body || {};

        if (typeof nome_polo !== 'string' || !nome_polo.trim()) {
            return res.status(400).json({ message: 'O nome do polo é obrigatório.' });
        }

        if (!Array.isArray(cidades) || cidades.length === 0) {
            return res.status(400).json({ message: 'Selecione pelo menos um município.' });
        }

        if (!Array.isArray(bairros)) {
            return res.status(400).json({ message: 'A lista de bairros é inválida.' });
        }

        const normalizarIds = (ids) =>
            ids.every((id) => Number.isSafeInteger(Number(id)) && Number(id) > 0)
                ? [...new Set(ids.map(Number))]
                : null;

        const cidadesIds = normalizarIds(cidades);
        const bairrosIds = normalizarIds(bairros);

        if (!cidadesIds || !bairrosIds) {
            return res.status(400).json({ message: 'Um ou mais identificadores são inválidos.' });
        }

        let transaction;

        try {
            transaction = await database.sequelize.transaction();

            const cidadesEncontradas = await database.Cidades.findAll({
                where: { id: cidadesIds },
                transaction,
            });

            if (cidadesEncontradas.length !== cidadesIds.length) {
                await transaction.rollback();
                return res.status(400).json({ message: 'Uma ou mais cidades informadas não existem.' });
            }

            const fortaleza = cidadesEncontradas.find(
                (cidade) =>
                    String(cidade.nome_municipio || '').trim().toLocaleLowerCase('pt-BR') ===
                    'fortaleza',
            );
            const outrasCidades = cidadesEncontradas.filter((cidade) => cidade.id !== fortaleza?.id);

            if (fortaleza && bairrosIds.length === 0) {
                await transaction.rollback();
                return res.status(400).json({ message: 'Selecione pelo menos um bairro de Fortaleza.' });
            }

            if (!fortaleza && bairrosIds.length > 0) {
                await transaction.rollback();
                return res.status(400).json({
                    message: 'Bairros só podem ser associados quando Fortaleza fizer parte do polo.',
                });
            }

            const cidadeEmOutroPolo = outrasCidades.find((cidade) => cidade.polo_id != null);

            if (cidadeEmOutroPolo) {
                await transaction.rollback();
                return res.status(409).json({
                    message: `O município ${cidadeEmOutroPolo.nome_municipio} já pertence a um polo.`,
                });
            }

            let bairrosEncontrados = [];

            if (fortaleza) {
                bairrosEncontrados = await database.Bairro.findAll({
                    where: { id: bairrosIds },
                    transaction,
                });

                if (bairrosEncontrados.length !== bairrosIds.length) {
                    await transaction.rollback();
                    return res.status(400).json({ message: 'Um ou mais bairros informados não existem.' });
                }

                const bairroDeOutraCidade = bairrosEncontrados.find(
                    (bairro) => Number(bairro.cidade) !== Number(fortaleza.id),
                );

                if (bairroDeOutraCidade) {
                    await transaction.rollback();
                    return res.status(400).json({
                        message: `O bairro ${bairroDeOutraCidade.nome_bairro} não pertence a Fortaleza.`,
                    });
                }

                const bairroEmOutroPolo = bairrosEncontrados.find((bairro) => bairro.polo_id != null);

                if (bairroEmOutroPolo) {
                    await transaction.rollback();
                    return res.status(409).json({
                        message: `O bairro ${bairroEmOutroPolo.nome_bairro} já pertence a um polo.`,
                    });
                }
            }

            const novoPolo = await database.Polo.create(
                { nome_polo: nome_polo.trim() },
                { transaction },
            );

            if (outrasCidades.length > 0) {
                const [cidadesAtualizadas] = await database.Cidades.update(
                    { polo_id: novoPolo.id },
                    {
                        where: {
                            id: outrasCidades.map((cidade) => cidade.id),
                            polo_id: null,
                        },
                        transaction,
                    },
                );

                if (cidadesAtualizadas !== outrasCidades.length) {
                    await transaction.rollback();
                    return res.status(409).json({
                        message: 'Um ou mais municípios já foram associados a outro polo.',
                    });
                }
            }

            if (bairrosIds.length > 0) {
                const [bairrosAtualizados] = await database.Bairro.update(
                    { polo_id: novoPolo.id },
                    {
                        where: { id: bairrosIds, polo_id: null },
                        transaction,
                    },
                );

                if (bairrosAtualizados !== bairrosIds.length) {
                    await transaction.rollback();
                    return res.status(409).json({
                        message: 'Um ou mais bairros já foram associados a outro polo.',
                    });
                }
            }

            await transaction.commit();

            return res.status(201).json({
                message: 'Polo cadastrado com sucesso.',
                polo: {
                    id: novoPolo.id,
                    nome_polo: novoPolo.nome_polo,
                    cidades: cidadesIds,
                    bairros: bairrosIds,
                },
            });
        } catch (error) {
            if (transaction && !transaction.finished) {
                await transaction.rollback();
            }

            console.error('Erro ao cadastrar polo:', error);
            return res.status(500).json({ message: 'Erro ao cadastrar polo.' });
        }
    }

    static async atualizarPolo(req, res) {
        const poloId = Number(req.params.id);
        const { nome_polo, cidades, bairros = [] } = req.body || {};

        if (!Number.isSafeInteger(poloId) || poloId <= 0) {
            return res.status(400).json({ message: 'Identificador de polo inválido.' });
        }

        if (typeof nome_polo !== 'string' || !nome_polo.trim()) {
            return res.status(400).json({ message: 'O nome do polo é obrigatório.' });
        }

        if (!Array.isArray(cidades) || cidades.length === 0 || !Array.isArray(bairros)) {
            return res.status(400).json({
                message: 'Selecione pelo menos um município e informe uma lista válida de bairros.',
            });
        }

        const normalizarIds = (ids) =>
            ids.every((id) => Number.isSafeInteger(Number(id)) && Number(id) > 0)
                ? [...new Set(ids.map(Number))]
                : null;

        const cidadesIds = normalizarIds(cidades);
        const bairrosIds = normalizarIds(bairros);

        if (!cidadesIds || !bairrosIds) {
            return res.status(400).json({ message: 'Um ou mais identificadores são inválidos.' });
        }

        let transaction;

        try {
            transaction = await database.sequelize.transaction();

            const polo = await database.Polo.findByPk(poloId, { transaction });

            if (!polo) {
                await transaction.rollback();
                return res.status(404).json({ message: 'Polo não encontrado.' });
            }

            const cidadesEncontradas = await database.Cidades.findAll({
                where: { id: cidadesIds },
                transaction,
            });

            if (cidadesEncontradas.length !== cidadesIds.length) {
                await transaction.rollback();
                return res.status(400).json({ message: 'Uma ou mais cidades informadas não existem.' });
            }

            const fortaleza = cidadesEncontradas.find(
                (cidade) =>
                    String(cidade.nome_municipio || '').trim().toLocaleLowerCase('pt-BR') ===
                    'fortaleza',
            );
            const cidadesDoPolo = cidadesEncontradas.filter(
                (cidade) => cidade.id !== fortaleza?.id,
            );

            if (fortaleza && bairrosIds.length === 0) {
                await transaction.rollback();
                return res.status(400).json({ message: 'Selecione pelo menos um bairro de Fortaleza.' });
            }

            if (!fortaleza && bairrosIds.length > 0) {
                await transaction.rollback();
                return res.status(400).json({
                    message: 'Bairros só podem ser associados quando Fortaleza fizer parte do polo.',
                });
            }

            const cidadeEmOutroPolo = cidadesDoPolo.find(
                (cidade) => cidade.polo_id != null && Number(cidade.polo_id) !== poloId,
            );

            if (cidadeEmOutroPolo) {
                await transaction.rollback();
                return res.status(409).json({
                    message: `O município ${cidadeEmOutroPolo.nome_municipio} já pertence a outro polo.`,
                });
            }

            let bairrosEncontrados = [];

            if (fortaleza) {
                bairrosEncontrados = await database.Bairro.findAll({
                    where: { id: bairrosIds },
                    transaction,
                });

                if (bairrosEncontrados.length !== bairrosIds.length) {
                    await transaction.rollback();
                    return res.status(400).json({ message: 'Um ou mais bairros informados não existem.' });
                }

                const bairroDeOutraCidade = bairrosEncontrados.find(
                    (bairro) => Number(bairro.cidade) !== Number(fortaleza.id),
                );

                if (bairroDeOutraCidade) {
                    await transaction.rollback();
                    return res.status(400).json({
                        message: `O bairro ${bairroDeOutraCidade.nome_bairro} não pertence a Fortaleza.`,
                    });
                }

                const bairroEmOutroPolo = bairrosEncontrados.find(
                    (bairro) => bairro.polo_id != null && Number(bairro.polo_id) !== poloId,
                );

                if (bairroEmOutroPolo) {
                    await transaction.rollback();
                    return res.status(409).json({
                        message: `O bairro ${bairroEmOutroPolo.nome_bairro} já pertence a outro polo.`,
                    });
                }
            }

            const cidadesVinculadas = await database.Cidades.findAll({
                where: { polo_id: poloId },
                attributes: ['id'],
                transaction,
            });
            const cidadesParaLiberar = cidadesVinculadas
                .map((cidade) => cidade.id)
                .filter((id) => !cidadesDoPolo.some((cidade) => cidade.id === id));

            if (cidadesParaLiberar.length > 0) {
                await database.Cidades.update(
                    { polo_id: null },
                    { where: { id: cidadesParaLiberar, polo_id: poloId }, transaction },
                );
            }

            if (cidadesDoPolo.length > 0) {
                const [cidadesAtualizadas] = await database.Cidades.update(
                    { polo_id: poloId },
                    {
                        where: {
                            id: cidadesDoPolo.map((cidade) => cidade.id),
                            [Op.or]: [{ polo_id: null }, { polo_id: poloId }],
                        },
                        transaction,
                    },
                );

                if (cidadesAtualizadas !== cidadesDoPolo.length) {
                    await transaction.rollback();
                    return res.status(409).json({
                        message: 'Um ou mais municípios já foram associados a outro polo.',
                    });
                }
            }

            const bairrosVinculados = await database.Bairro.findAll({
                where: { polo_id: poloId },
                attributes: ['id'],
                transaction,
            });
            const bairrosParaLiberar = bairrosVinculados
                .map((bairro) => bairro.id)
                .filter((id) => !bairrosIds.includes(id));

            if (bairrosParaLiberar.length > 0) {
                await database.Bairro.update(
                    { polo_id: null },
                    { where: { id: bairrosParaLiberar, polo_id: poloId }, transaction },
                );
            }

            if (bairrosIds.length > 0) {
                const [bairrosAtualizados] = await database.Bairro.update(
                    { polo_id: poloId },
                    {
                        where: {
                            id: bairrosIds,
                            [Op.or]: [{ polo_id: null }, { polo_id: poloId }],
                        },
                        transaction,
                    },
                );

                if (bairrosAtualizados !== bairrosIds.length) {
                    await transaction.rollback();
                    return res.status(409).json({
                        message: 'Um ou mais bairros já foram associados a outro polo.',
                    });
                }
            }

            await polo.update({ nome_polo: nome_polo.trim() }, { transaction });
            await transaction.commit();

            return res.status(200).json({ message: 'Polo atualizado com sucesso.' });
        } catch (error) {
            if (transaction && !transaction.finished) {
                await transaction.rollback();
            }

            console.error('Erro ao atualizar polo:', error);
            return res.status(500).json({ message: 'Erro ao atualizar polo.' });
        }
    }
}

module.exports = OperacionalControllers;