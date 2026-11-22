import AlimentConsumed from "../models/AlimentConsumedModel.js";
import Aliment from "../models/AlimentModel.js";

const includeAlimentConsumed = async (req, res) => {
    const data = req.body;
    console.log(data)

    try {
        const newConsumedAliment = await AlimentConsumed.bulkCreate(data);
        res.json({ success: true, data: newConsumedAliment });
    } catch (error) {
        console.dir(error, { depth: 5 });
    }
}

const getAllConsumedAlimentsByUser = async (req, res) => {
    const { id, page, limit = 10 } = req.params;
    let offset = 0;
    let newLimit = 10

    if (limit > 0) newLimit = limit;
    if (page > 1) offset = page * limit;

    try {
        const aliments = await AlimentConsumed.findAll({ where: { user_id: id }, offset: offset, limit: newLimit, include: Aliment });
        res.json({ success: true, data: aliments });
    } catch (e) {
        console.log(e.message);
    }
}

export {
    includeAlimentConsumed,
    getAllConsumedAlimentsByUser
}