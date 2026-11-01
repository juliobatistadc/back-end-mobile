import Redis from "ioredis";

const redis = new Redis({
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
    password: process.env.REDIS_PASSWORD,
    maxRetriesPerRequest: 3
});

const events = {
    connect: "Conectado ao Redis com sucesso!",
    error: "Erro na conexão com o Redis:"
}

for(const e in events){
    redis.on(e, (message) => {
        console.log(events[e], message);
    });
}

export default redis;