import redis from "../redis/config/redis.js"

const getRedisData = async (req, res, next) => {
    const key = req.path.replace("/", "");
    console.log(key);
    
    try {
        const cachedData = await redis.get(key);
        if (cachedData) return res.json({ success: true, data: JSON.parse(cachedData) });
    } catch (error) {
        console.log(error.message);
    }

    next();
}

const setRedisData = async (req, res, next) => {
    const data = res.locals;
    const key = req.path.replace("/", "");

    try {
        await redis.set(key, JSON.stringify(data, 'EX', 600));
    } catch (error) {
        console.log(error.message);
    }

    res.json({ success: true, data });
}

const invalidatCache = async (req, res, next) => {
    const key = req.path.replace("/", "");

    try {
        await redis.del(key);
    } catch (error) {
        console.log(error.message);
    }

    next();
}

export {
    getRedisData,
    setRedisData,
    invalidatCache
}