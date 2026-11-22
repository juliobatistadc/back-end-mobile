import Aliment from "../models/AlimentModel.js";

const createAliment = async (req, res) => {
    const aliment = req.body;

    try {
        const newAliment = await Aliment.create(aliment);
        res.json({ success: true, data: newAliment });
    } catch (e) {
        console.log(e.message);
    }
}

const getAllAliments = async (req, res, next) => {
    const { page, limit } = req.params;
    let offset = 0;
    let newLimit = 10

    if (limit > 0) newLimit = limit;
    if (page > 1) offset = page * limit;

    try {
        const aliments = await Aliment.findAll({attributes: ['id', 'name'], offset: offset, limit: newLimit });
        res.locals = aliments;
    } catch (e) {
        console.log(e.message);
    }

    next();
}

export {
    createAliment,
    getAllAliments
}