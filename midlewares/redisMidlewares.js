import redis from "../redis/config/redis.js"

const getRedisData = async (req, res, next) => {
    const { key } = req.body;
    try {
        const cachedData = await redis.get(key);
        if (cachedData) return res.json({ success: true, data: cachedData });
        console.log("busca no redis")
    } catch (error) {
        console.log(error);
    }
    
    next();
}

const setRedisData = async (req, res, next) => {
    const { data } = req.locals;
    
    try {
        for(const chave in data){
            await redis.set(chave, JSON.stringfy(data[chave]), 'EX', 60);
            console.log("salvo no redis")
        }
    } catch(error) {
        console.log(error);
    }

    return res.json({ success: true, data: cachedData });
}

const invalidatCache = async (req, res, next) => {
    const { key } = req.locals;

    try {
        await redis.del(key);
    } catch (error) {
        console.log("Error: ", error);
    }

    next();
}

export {
    getRedisData,
    setRedisData,
    invalidatCache
}