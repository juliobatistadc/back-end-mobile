import User from "../models/UserModel.js"

const verifyUniqueEmail = async (req, res, next) => {
    const { email } = req.body;
    const found = await User.findOne({where: {email: email}})

    if(found) return res.json({success: false, data: "Email já consta na base de dados"})

    next()
}

export {
    verifyUniqueEmail
}