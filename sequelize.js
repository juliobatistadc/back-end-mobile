import Sequelize from "sequelize";

const sequelize = new Sequelize('academia', 'root', '2116', {
  host: 'localhost',
  dialect: 'mysql'
});

export default sequelize