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

const getAllAliments = async (req, res) => {
    try {
        const aliments = await Aliment.findAll();
        res.json({ success: true, data: aliments });
    } catch (e) {
        console.log(e.message);
    }
}

export {
    createAliment,
    getAllAliments
}