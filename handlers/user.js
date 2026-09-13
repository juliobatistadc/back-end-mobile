import User from "../models/UserModel.js"
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll();
        res.json({ success: true, data: users });
    } catch (e) {
        res.json({ succes: false, data: null })
    }
}

const createNewUser = async (req, res) => {
    try {
        const user = await User.create({ ...req.body });
        res.json({ success: true, data: user.id });
    } catch (e) {
        res.json({ succes: false, data: null })
    }
}

const login = async (req, res) => {
    try {
        const user = await User.findOne({ where: { email: req.body.email } })
        if (!user) return res.json({ success: false, data: "Usuário inexistente" })

        const ok = await bcrypt.compare(req.body.password, user.password);
        if (!ok) return res.json({ success: false, data: "Senha incorreta!" })

        const token = jwt.sign({ data: { firstname: user.firstName, id: user.id }, expiresIn: '1d' }, "secret");
        res.cookie('token', token, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            path: '/',
        }).json({ success: true })

    } catch (e) {
        res.json({ success: false, data: null })
    }
}

export {
    getAllUsers,
    createNewUser,
    login
}