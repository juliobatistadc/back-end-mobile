import sequelize from "./sequelize.js";
import "./models/Relations.js"

async function connect(){
    try {
      await sequelize.sync({force: true});
      console.log('Connection has been established successfully.');
    } catch (error) {
      console.error('Unable to connect to the database:', error);
    }
}

export default connect