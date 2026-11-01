import Sequelize from "sequelize";
const dbName = process.env.DB_NAME;
const dbUser = process.env.DB_USER;
const dbHost = process.env.DB_HOST;
const dbPassword = process.env.DB_PASSWORD;
const dbPortReader1 = process.env.DB_PORT_READER1;
const dbPortReader2 = process.env.DB_PORT_READER2;
const dbPortWriter = process.env.DB_PORT_WRITER;

console.log(dbName)
const sequelize = new Sequelize(dbName, null, null, {
  dialect: 'mysql',
  replication: {
    read: [
      {
        port: dbPortReader1,
        username: dbUser,
        host: dbHost,
      },
      {
        port: dbPortReader2,
        username: dbUser,
        host: dbHost,
      }
    ],
    write: {
      port: dbPortWriter,
      username: dbUser,
      password: dbPassword,
      host: dbHost,
    }
  }
});

export default sequelize