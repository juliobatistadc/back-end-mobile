import Measure from "../models/MeasureModel.js"

const getAllMeasures = async (req, res) => {
    const limit = req.query.limit || 10
    const offset = (req.query.page - 1 || 0) * limit || 0

    console.log("query: ", limit, offset)

    try {
        const measures = await Measure.findAll({ offset: Number(offset), limit: Number(limit) })
        res.json({ success: true, data: measures })
    } catch (e) {
        res.json({ success: false, data: null })
    }
}

const getAllMeasures2 = async (req, res, next) => {
    const limit = req.query.limit || 10
    const offset = (req.query.page - 1 || 0) * limit || 0
    
    try {
        const measures = await Measure.findAll({ offset: Number(offset), limit: Number(limit) })
        console.log(res.locals)
        res.locals.Allmeasures = measures;
        console.log(res.locals)
    } catch (e) {
        return res.json({ success: false, data: null })
    }

    next();
}

const getOneMeasure = async (req, res) => {
    const pk = req.params.id

    try {
        const measure = await Measure.findByPk(pk)
        res.json({ success: true, data: measure })
    } catch (e) {
        res.json({ success: false, data: null })
    }
}

const getAllMeasuresFromUser = async (req, res) => {
    const UserId = req.params.userId

    try {
        const measures = await Measure.findAll({ where: { UserId: UserId } })
        res.json({ success: true, data: measures })
    } catch (e) {
        res.json({ success: false, data: null })
    }
}

const createMeasure = async (req, res) => {
    try {
        const { alunoId } = req.params
        if (!alunoId) return res.json({ success: false, data: "Informe o id do aluno" });
        const newMeasure = req.body;
        newMeasure.UserId = alunoId;
        const created = await Measure.create(newMeasure)

        res.json({ success: true, data: created.id })
    } catch (e) {
        res.json({ success: false, data: null })
    }
}

export {
    getAllMeasures,
    getAllMeasures2,
    getOneMeasure,
    createMeasure,
    getAllMeasuresFromUser
}