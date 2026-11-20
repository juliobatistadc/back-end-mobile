import AlimentConsumed from "../models/AlimentConsumedModel.js";
import Aliment from "../models/AlimentModel.js";

const includeAlimentConsumed = async (req, res) => {
    const { userId, alimentId } = req.params;
    const {portion} = req.body;

    try {
        const newConsumedAliment = await AlimentConsumed.create({user_id: userId, aliment_id: alimentId, portion});
        res.json({ success: true, data: newConsumedAliment });
    } catch (e) {
        console.log(e.message);
    }
}

const getAllConsumedAlimentsByUser = async (req, res) => {
    const {id} = req.params;

    try {
        const aliments = await AlimentConsumed.findAll({where: {user_id : id}, include: Aliment});
        res.json({ success: true, data: aliments });
    } catch (e) {
        console.log(e.message);
    }
}

export {
    includeAlimentConsumed,
    getAllConsumedAlimentsByUser
}