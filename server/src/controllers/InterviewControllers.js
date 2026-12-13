const database = require('../models');

const companyAttributes = [
    'id',
    'nome_responsavel',
    'nome_empreendimento',
    'cnpj',
    'telefone',
    'cidade',
    'rua',
    'bairro',
    'numero',
    'complemento',
    'linha_credito',
];

const virtualAttributes = Object.keys(database.Interview_virtual.rawAttributes)
    .filter((field) => !['id', 'cadastro_id', 'agente_id', 'createdAt', 'updatedAt'].includes(field));
const technicalAttributes = Object.keys(database.Interview_tecnical.rawAttributes)
    .filter((field) => !['id', 'cadastro_id', 'agente_id', 'interview_virtual_id', 'createdAt', 'updatedAt'].includes(field));

async function findActiveAssignment(cadastroId, transaction) {
    return database.Atribuicao.findOne({
        where: { cadastro_id: cadastroId, status: true },
        transaction,
        lock: transaction?.LOCK?.UPDATE,
    });
}

function pickFields(body, allowedFields, model) {
    return Object.fromEntries(
        allowedFields
            .filter((field) => Object.prototype.hasOwnProperty.call(body, field))
            .map((field) => {
                const value = body[field];
                const type = model.rawAttributes[field]?.type?.key;
                const isNullableScalar = ['INTEGER', 'DECIMAL', 'BOOLEAN'].includes(type);
                return [field, isNullableScalar && value === '' ? null : value];
            }),
    );
}

async function findCompany(cadastroId, user, transaction) {
    const isAgent = Number(user?._profile_id) === 5;
    return database.Cadastro.findOne({
        where: { id: cadastroId, linha_credito: 'CredImpacto' },
        attributes: companyAttributes,
        include: [
            {
                association: 'ass_cadastro_cidade',
                attributes: ['id', 'nome_municipio'],
                include: [{ association: 'ass_municipio_regiao', attributes: ['id', 'nome'] }],
            },
            {
                association: 'ass_cadastro_atribuicao',
                where: isAgent
                    ? { status: true, agente_id: Number(user._id) }
                    : { status: true },
                required: isAgent,
                attributes: ['id', 'agente_id', 'status'],
                include: [
                    {
                        association: 'ass_atribuicao_agente',
                        attributes: ['id', 'nome', 'cidade'],
                        include: [
                            {
                                association: 'ass_agente_cidade',
                                attributes: ['id', 'nome_municipio'],
                            },
                        ],
                    },
                ],
            },
            {
                association: 'ass_cadastro_entrevista',
                attributes: ['id', 'status_intvirtual', 'status_intvtec'],
            },
            {
                association: 'ass_cadastro_interview_virtual',
                attributes: ['id', 'lacunas_visita', 'status_elegibilidade'],
            },
            {
                association: 'ass_cadastro_interview_tecnical',
                attributes: ['id', 'status_parecer', 'faixa_risco', 'percentual_comprometimento'],
            },
        ],
        transaction,
    });
}

class InterviewControllers {
    static async listarEntrevistas(req, res) {
        try {
            const user = res.locals.user;
            const isAgent = Number(user?._profile_id) === 5;
            const empresas = await database.Cadastro.findAll({
                where: { linha_credito: 'CredImpacto' },
                attributes: companyAttributes,
                include: [
                    {
                        association: 'ass_cadastro_cidade',
                        attributes: ['id', 'nome_municipio'],
                        include: [{ association: 'ass_municipio_regiao', attributes: ['id', 'nome'] }],
                    },
                    {
                        association: 'ass_cadastro_atribuicao',
                        where: isAgent
                            ? { status: true, agente_id: Number(user._id) }
                            : { status: true },
                        required: isAgent,
                        attributes: ['id', 'agente_id', 'status'],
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
                    {
                        association: 'ass_cadastro_entrevista',
                        attributes: ['id', 'status_intvirtual', 'status_intvtec'],
                    },
                ],
                order: [['nome_empreendimento', 'ASC']],
            });

            return res.status(200).json(empresas);
        } catch (error) {
            console.error('Erro ao listar entrevistas:', error);
            return res.status(500).json({ message: 'Erro ao carregar empresas e entrevistas.' });
        }
    }

    static async obterEntrevista(req, res) {
        const cadastroId = Number(req.params.cadastroId);
        if (!Number.isSafeInteger(cadastroId) || cadastroId <= 0) {
            return res.status(400).json({ message: 'Empresa inválida.' });
        }

        try {
            const empresa = await findCompany(cadastroId, res.locals.user);
            if (!empresa) {
                return res.status(404).json({ message: 'Empresa não encontrada.' });
            }

            const [entrevistaVirtual, entrevistaTecnica] = await Promise.all([
                database.Interview_virtual.findOne({ where: { cadastro_id: cadastroId } }),
                database.Interview_tecnical.findOne({ where: { cadastro_id: cadastroId } }),
            ]);

            return res.status(200).json({
                empresa,
                atribuicao: empresa.ass_cadastro_atribuicao?.[0] ?? null,
                entrevista: empresa.ass_cadastro_entrevista,
                entrevistaVirtual,
                entrevistaTecnica,
            });
        } catch (error) {
            console.error('Erro ao obter entrevista:', error);
            return res.status(500).json({ message: 'Erro ao carregar os dados da entrevista.' });
        }
    }

    static async salvarEntrevistaVirtual(req, res) {
        const cadastroId = Number(req.params.cadastroId);
        if (!Number.isSafeInteger(cadastroId) || cadastroId <= 0) {
            return res.status(400).json({ message: 'Empresa inválida.' });
        }
        if (!req.body?.data_entrevista || !req.body?.responsavel_entrevistado?.trim()) {
            return res.status(400).json({ message: 'Informe a data e o responsável entrevistado.' });
        }

        const transaction = await database.sequelize.transaction();
        try {
            const empresa = await database.Cadastro.findOne({
                where: { id: cadastroId, linha_credito: 'CredImpacto' },
                transaction,
                lock: transaction.LOCK.UPDATE,
            });
            if (!empresa) {
                await transaction.rollback();
                return res.status(404).json({ message: 'Empresa não encontrada.' });
            }

            const atribuicao = await findActiveAssignment(cadastroId, transaction);
            if (!atribuicao) {
                await transaction.rollback();
                return res.status(409).json({ message: 'A empresa precisa ter um agente atribuído antes da entrevista.' });
            }
            if (Number(atribuicao.agente_id) !== Number(res.locals.user?._id)) {
                await transaction.rollback();
                return res.status(403).json({ message: 'Somente o agente vinculado pode responder a entrevista.' });
            }

            const values = {
                ...pickFields(req.body, virtualAttributes, database.Interview_virtual),
                cadastro_id: cadastroId,
                agente_id: atribuicao.agente_id,
            };
            let entrevistaVirtual = await database.Interview_virtual.findOne({
                where: { cadastro_id: cadastroId },
                transaction,
                lock: transaction.LOCK.UPDATE,
            });
            if (entrevistaVirtual) {
                await entrevistaVirtual.update(values, { transaction });
            } else {
                entrevistaVirtual = await database.Interview_virtual.create(values, { transaction });
            }

            const [entrevista, created] = await database.Entrevista.findOrCreate({
                where: { cadastro_id: cadastroId },
                defaults: {
                    cadastro_id: cadastroId,
                    interview_virtual_id: entrevistaVirtual.id,
                    status_intvirtual: true,
                    status_intvtec: false,
                },
                transaction,
            });
            if (!created) {
                await entrevista.update({
                    interview_virtual_id: entrevistaVirtual.id,
                    status_intvirtual: true,
                    status_intvtec: false,
                }, { transaction });
            }

            await transaction.commit();
            return res.status(200).json({
                message: 'Entrevista virtual salva com sucesso.',
                entrevistaVirtual,
            });
        } catch (error) {
            if (!transaction.finished) await transaction.rollback();
            console.error('Erro ao salvar entrevista virtual:', error);
            return res.status(500).json({ message: 'Erro ao salvar a entrevista virtual.' });
        }
    }

    static async salvarVisitaTecnica(req, res) {
        const cadastroId = Number(req.params.cadastroId);
        if (!Number.isSafeInteger(cadastroId) || cadastroId <= 0) {
            return res.status(400).json({ message: 'Empresa inválida.' });
        }
        if (!req.body?.data_visita || !req.body?.responsavel_entrevistado?.trim()) {
            return res.status(400).json({ message: 'Informe a data da visita e o responsável entrevistado.' });
        }

        const transaction = await database.sequelize.transaction();
        try {
            const empresa = await database.Cadastro.findOne({
                where: { id: cadastroId, linha_credito: 'CredImpacto' },
                transaction,
                lock: transaction.LOCK.UPDATE,
            });
            if (!empresa) {
                await transaction.rollback();
                return res.status(404).json({ message: 'Empresa não encontrada.' });
            }

            const atribuicao = await findActiveAssignment(cadastroId, transaction);
            if (!atribuicao) {
                await transaction.rollback();
                return res.status(409).json({ message: 'A empresa precisa ter um agente atribuído antes da visita.' });
            }
            if (Number(atribuicao.agente_id) !== Number(res.locals.user?._id)) {
                await transaction.rollback();
                return res.status(403).json({ message: 'Somente o agente vinculado pode responder a visita técnica.' });
            }

            const entrevista = await database.Entrevista.findOne({
                where: { cadastro_id: cadastroId, status_intvirtual: true },
                transaction,
                lock: transaction.LOCK.UPDATE,
            });
            const entrevistaVirtual = await database.Interview_virtual.findOne({
                where: { cadastro_id: cadastroId },
                transaction,
            });
            if (!entrevista || !entrevistaVirtual) {
                await transaction.rollback();
                return res.status(409).json({ message: 'Conclua a entrevista virtual antes da visita técnica.' });
            }

            const values = {
                ...pickFields(req.body, technicalAttributes, database.Interview_tecnical),
                cadastro_id: cadastroId,
                agente_id: atribuicao.agente_id,
                interview_virtual_id: entrevistaVirtual.id,
            };
            let entrevistaTecnica = await database.Interview_tecnical.findOne({
                where: { cadastro_id: cadastroId },
                transaction,
                lock: transaction.LOCK.UPDATE,
            });
            if (entrevistaTecnica) {
                await entrevistaTecnica.update(values, { transaction });
            } else {
                entrevistaTecnica = await database.Interview_tecnical.create(values, { transaction });
            }

            await entrevista.update({
                interview_tecnical_id: entrevistaTecnica.id,
                status_intvtec: true,
            }, { transaction });
            await transaction.commit();
            return res.status(200).json({
                message: 'Visita técnica salva com sucesso.',
                entrevistaTecnica,
            });
        } catch (error) {
            if (!transaction.finished) await transaction.rollback();
            console.error('Erro ao salvar visita técnica:', error);
            return res.status(500).json({ message: 'Erro ao salvar a visita técnica.' });
        }
    }
}

module.exports = InterviewControllers;