import redis from "../redis/config/redis.js"

const getRedisData = async (req, res, next) => {
    const { key } = req.params;
    try {
        const cachedData = await redis.get(key);
        if (cachedData) return res.json({ success: true, data: {[key]: JSON.parse(cachedData)} });
    } catch (error) {
        console.log(error.message);
    }
    
    next();
}

const setRedisData = async (req, res, next) => {
    const data = res.locals;

    try {
        for(const chave in data){
            await redis.set(chave, JSON.stringify(data[chave]), 'EX', 60);
            console.log("salvo no redis")
        }
    } catch(error) {
        console.log(error);
    }

    return res.json({ success: true, data });
}

const invalidatCache = async (req, res, next) => {
    const { key } = res.locals;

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