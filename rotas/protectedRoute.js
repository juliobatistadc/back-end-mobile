import jwt from "jsonwebtoken";

const verifyToken = async (req, res, next) => {
    try {
        const cookies = req.headers.cookie.split("; ")
        const cookiesList = []

        for(const cookie of cookies){
            cookiesList.push(cookie.split("="))
        }

        const cookiesObject = Object.fromEntries(cookiesList)
        const valid = jwt.decode(cookiesObject.token, "secret")

        if (!valid) return res.json({ success: false, data: "usuário não autenticado ou token inválido" })

        req.body.userData = valid
        next()
    } catch (e) {
        res.json({ success: false, data: "usuário não autenticado ou token inválido" })
    }
}

const getUserId = async (req, res, next) => {
    try {
        const cookies = req.headers.cookie.split("; ")
        const cookiesList = []
        
        for(const cookie of cookies){
            cookiesList.push(cookie.split("="));
        }
        
        const cookiesObject = Object.fromEntries(cookiesList);
        const valid = jwt.decode(cookiesObject.token, "secret");

        if (!valid) return res.json({ success: false, data: "usuário não autenticado ou token inválido" });

        const newData = req.body.map(item => ({aliment_id: item.id, portion: item.portion, user_id: valid.data.id}));
        req.body = newData;

        next();
    } catch (e) {
        res.json({ success: false, message: e.message })
    }
}

const logged = (req, res) => {
    try {
        const cookies = req.headers.cookie.split("; ")
        const cookiesList = []
    
        for(const cookie of cookies){
            cookiesList.push(cookie.split("="))
        }
    
        const cookiesObject = Object.fromEntries(cookiesList)
        const valid = jwt.decode(cookiesObject.token, "secret")
    
        if (!valid) return res.json({ success: false, data: "usuário não autenticado ou token inválido" })
    
        res.json({success: true, data: valid});
    } catch (e) {
        res.json({ success: false, data: "usuário não autenticado ou token inválido" })
    }
}

export {
    verifyToken,
    logged,
    getUserId
}